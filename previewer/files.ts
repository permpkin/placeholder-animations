import { parseAnimation } from "../src";
import { Clip } from "../src/view";
import { Collection } from "./collection";

/** All animations, each as a file of its own that loads when the page does. */
const FILES = import.meta.glob<unknown>(["../animations/*.json", "!../animations/animations.json"], { query: "?url", import: "default", eager: true }) as Record<string, string>;

export async function loadCollection(): Promise<Collection> {
  const clips = await Promise.all(Object.entries(FILES).map(async ([path, url]) => {
    const name = path.slice(path.lastIndexOf("/") + 1, -".json".length);
    const animation = parseAnimation(await (await fetch(url)).json());
    if (!animation) throw new Error(`${name} isn't right`);
    return [name, new Clip(name, animation)] as const;
  }));
  return new Collection(new Map(clips));
}
