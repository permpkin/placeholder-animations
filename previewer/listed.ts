import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { Animation } from "../src/animation.ts";

const NAME = "virtual:animations";
const FOLDER = new URL("../animations/", import.meta.url);

/** What has to be known of an animation before its file is loaded. */
export interface Listed extends Pick<Animation, "part" | "repeats" | "partners"> {
  /** What plays along with it or after it. */
  readonly uses: readonly string[];
}

/** Makes the list of all animations for the page, so that it can offer them without loading them, and puts their files beside it. */
export function listed(): Plugin {
  let isBuild = false;
  return {
    name: "animations-listed",
    configResolved({ command }) {
      isBuild = command === "build";
    },
    configureServer(server) {
      server.middlewares.use("/animations/", (req, res, next) => {
        const file = /^\/([a-z0-9-]+\.json)$/.exec(req.url ?? "")?.[1];
        if (!file) return next();
        readFile(new URL(file, FOLDER)).then((text) => res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-cache" }).end(text), () => res.writeHead(404).end());
      });
    },
    resolveId: (id) => (id === NAME ? `\0${NAME}` : undefined),
    async load(id) {
      if (id !== `\0${NAME}`) return;
      const files = (await readdir(FOLDER)).filter((file) => file.endsWith(".json"));
      for (const file of files) this.addWatchFile(fileURLToPath(new URL(file, FOLDER)));
      const list = await Promise.all(files.filter((file) => file !== "animations.json").map(async (file) => {
        const source = await readFile(new URL(file, FOLDER), "utf8");
        if (isBuild) this.emitFile({ type: "asset", fileName: `animations/${file}`, source });
        const { part, repeats, partners, next, torso } = JSON.parse(source) as Animation;
        // "aim" is for whatever weapon there is, not the name of an animation.
        const uses = [next, torso === "aim" ? null : torso, ...partners.map(({ animation }) => animation)].filter((name) => name !== null);
        return [file.slice(0, -".json".length), { part, repeats, partners, uses } satisfies Listed];
      }));
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(list))});`;
    },
  };
}
