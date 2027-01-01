import type { IncomingMessage, ServerResponse } from "node:http";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import type { McpHttpHandler } from "@modelcontextprotocol/server";
import type { Plugin, ViteDevServer } from "vite";
import { ANSWER, type Answer, ASK, type Ask, type PageState, type Wish } from "../previewer/assistant.ts";

const PATH = "/mcp";
const SERVER = fileURLToPath(new URL("server.ts", import.meta.url));
/** Milliseconds that open pages have to answer. */
const PATIENCE = 400;
const MOST_BYTES = 1_000_000;

/** Asks the pages that are open. */
export type AskPage = (wish: Wish) => Promise<PageState>;

function pages(server: ViteDevServer): AskPage {
  const waiting = new Map<number, (answer: Answer) => void>();
  let asked = 0;
  server.ws.on(ANSWER, (answer: Answer) => waiting.get(answer.id)?.(answer));
  return async (wish) => {
    const id = ++asked;
    const answers: Answer[] = [];
    await new Promise<void>((done) => {
      waiting.set(id, (answer) => answers.push(answer));
      server.ws.send(ASK, { id, wish } satisfies Ask);
      setTimeout(done, PATIENCE);
    });
    waiting.delete(id);
    const best = answers.find(({ isSeen }) => isSeen) ?? answers[0];
    if (!best) throw new Error("No page is open, or it is still loading. Ask for the address of the dev server to be opened in a browser, or use the other tools, which don't need it");
    return best.state;
  };
}

async function bodyOf(req: IncomingMessage): Promise<Buffer | null> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of req as AsyncIterable<Buffer>) {
    size += part.length;
    if (size > MOST_BYTES) return null;
    parts.push(part);
  }
  return Buffer.concat(parts);
}

async function answer(handler: McpHttpHandler, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = await bodyOf(req);
  if (!body) {
    res.writeHead(413).end();
    return;
  }
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(name, String(value));
  const hasBody = req.method !== "GET" && req.method !== "HEAD" && body.length > 0;
  const gone = new AbortController();
  res.on("close", () => gone.abort());
  const response = await handler.fetch(new Request(`http://${req.headers.host ?? "localhost"}${PATH}`, { method: req.method, headers, body: hasBody ? new Uint8Array(body) : undefined, signal: gone.signal }));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (response.body) Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0]).on("error", () => res.destroy()).pipe(res);
  else res.end();
}

/** An MCP server at /mcp of the dev server, for assistants that look at animations. Nothing of it is in a build. */
export function assistants(): Plugin {
  return {
    name: "animations-mcp",
    apply: "serve",
    configureServer(server) {
      const ask = pages(server);
      server.middlewares.use(PATH, (req, res, next) => {
        // Loaded by Vite for every request, so that it always has the code as it is now.
        void server.ssrLoadModule(SERVER).then((module) => answer((module as typeof import("./server.ts")).handlerFor(ask), req, res)).catch(next);
      });
      server.httpServer?.once("listening", () => server.config.logger.info("  MCP server for assistants at /mcp"));
    },
  };
}
