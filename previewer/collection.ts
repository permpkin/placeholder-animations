import { type AnimationPart, isForInjury, parseAnimation } from "../src";
import type { Library } from "../src/preview";
import { Clip } from "../src/view";

/** All animations, each as a file of its own that loads when the page does. */
const FILES = import.meta.glob<unknown>(["../animations/*.json", "!../animations/animations.json"], { query: "?url", import: "default", eager: true }) as Record<string, string>;

/** Every animation of the pack, ready to be played. */
export class Collection implements Library {
  private constructor(readonly clips: ReadonlyMap<string, Clip>) {}

  static async load(): Promise<Collection> {
    const clips = await Promise.all(Object.entries(FILES).map(async ([path, url]) => {
      const name = path.slice(path.lastIndexOf("/") + 1, -".json".length);
      const animation = parseAnimation(await (await fetch(url)).json());
      if (!animation) throw new Error(`${name} isn't right`);
      return [name, new Clip(name, animation)] as const;
    }));
    return new Collection(new Map(clips));
  }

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
