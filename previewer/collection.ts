import { type AnimationPart, isForInjury } from "../src";
import type { Library } from "../src/preview";
import type { Clip } from "../src/view";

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
