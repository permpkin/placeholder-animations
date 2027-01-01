import { readdir, readFile, stat } from "node:fs/promises";
import { type AnimationPart, isForInjury, parseAnimation } from "../src";
import { type Branch, grouped, type Library } from "../src/preview";
import { Clip } from "../src/view";

/** Every animation of the pack, ready to be played. */
export class Collection implements Library {
  constructor(readonly clips: ReadonlyMap<string, Clip>) {}

  animationsOf(part: AnimationPart): string[] {
    return [...this.clips].filter(([name, { animation }]) => animation.part === part && !isForInjury(name)).map(([name]) => name);
  }
  partnersOf(name: string): ReturnType<Library["partnersOf"]> {
    return this.clips.get(name)?.animation.partners ?? [];
  }
  repeats(name: string): boolean {
    return this.clips.get(name)?.animation.repeats ?? false;
  }
}

const ROOT = new URL("../", import.meta.url);
const known = new Map<string, { readonly changed: number; readonly clip: Clip }>();

/** All animations as they are on the disk now. Only what has changed is read again. */
export async function library(): Promise<Collection> {
  const folder = new URL("animations/", ROOT);
  const names = (await readdir(folder)).filter((file) => file.endsWith(".json") && file !== "animations.json").map((file) => file.slice(0, -".json".length));
  const clips = await Promise.all(names.map(async (name) => {
    const file = new URL(`${name}.json`, folder);
    const { mtimeMs: changed } = await stat(file);
    const before = known.get(name);
    if (before?.changed === changed) return [name, before.clip] as const;
    const animation = parseAnimation(JSON.parse(await readFile(file, "utf8")));
    if (!animation) throw new Error(`animations/${name}.json isn't right. Maybe it is being written: try again`);
    const clip = new Clip(name, animation);
    known.set(name, { changed, clip });
    return [name, clip] as const;
  }));
  return new Collection(new Map(clips));
}

/** The headings above each animation in the menus of the page. What only partners do isn't there. */
export function headings(all: Collection): ReadonlyMap<string, string> {
  const found = new Map<string, string>();
  const walk = ({ title, choices = [], branches = [] }: Branch, above: string): void => {
    const path = above ? `${above} > ${title}` : title;
    for (const [name] of choices) found.set(name, path);
    for (const branch of branches) walk(branch, path);
  };
  const { actions, hits } = grouped(all, (name) => [name, () => undefined]);
  for (const branch of actions) walk(branch, "");
  for (const branch of hits) walk(branch, "Hits");
  return found;
}

/** Lines of `source/` that have the name in them. Some names are put together there, so then it is a shorter part of the name. */
export async function sourceOf(name: string): Promise<{ readonly looksFor: string; readonly lines: readonly string[] }> {
  const folder = new URL("source/", ROOT);
  const files = await Promise.all((await readdir(folder)).filter((file) => file.endsWith(".mjs")).map(async (file) => [file, (await readFile(new URL(file, folder), "utf8")).split("\n")] as const));
  const words = name.split("-");
  for (let count = words.length; count > 0; count--) {
    const part = words.slice(0, count).join("-");
    const lines = files.flatMap(([file, text]) => text.flatMap((line, i) => (new RegExp(`["'\`]${part}(["'\`]|-?\\$\\{)`).test(line) ? [`source/${file}:${i + 1}`] : [])));
    if (lines.length > 0) return { looksFor: part, lines: lines.slice(0, 12) };
  }
  return { looksFor: name, lines: [] };
}
