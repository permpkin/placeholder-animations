import list from "virtual:animations";
import { type AnimationPart, type ArmInjury, hurtName, isForInjury, type LegInjury, parseAnimation } from "../src";
import type { Library } from "../src/preview";
import { Clip } from "../src/view";

const LISTED = new Map(list);

async function clipOf(name: string): Promise<Clip> {
  const answer = await fetch(`./animations/${name}.json`);
  const animation = answer.ok ? parseAnimation(await answer.json()) : null;
  if (!animation) throw new Error(`${name} is missing or isn't right`);
  return new Clip(name, animation);
}

/** Every animation of the pack by name, and those that were loaded. */
export class Files implements Library {
  private readonly loaded = new Map<string, Clip>();

  get clips(): ReadonlyMap<string, Clip> {
    return this.loaded;
  }
  animationsOf(part: AnimationPart): string[] {
    return list.filter(([name, animation]) => animation.part === part && !isForInjury(name)).map(([name]) => name);
  }
  partnersOf(name: string): ReturnType<Library["partnersOf"]> {
    return LISTED.get(name)?.partners ?? [];
  }
  repeats(name: string): boolean {
    return LISTED.get(name)?.repeats ?? false;
  }

  /** What has to be loaded for these, with everything that plays along or after them, and the variations for injuries. */
  missing(names: Iterable<string>, hurt: readonly (ArmInjury | LegInjury | null)[] = []): string[] {
    // A set goes on with what is added to it meanwhile.
    const needed = new Set(names);
    for (const name of needed) {
      const animation = LISTED.get(name);
      if (!animation) throw new Error(`There is no animation called ${name}`);
      for (const other of animation.uses) needed.add(other);
      for (const injury of hurt) if (injury && LISTED.has(hurtName(name, injury))) needed.add(hurtName(name, injury));
    }
    return [...needed].filter((name) => !this.loaded.has(name));
  }
  async load(names: readonly string[], tell: () => void): Promise<void> {
    await Promise.all(names.map(async (name) => {
      this.loaded.set(name, await clipOf(name));
      tell();
    }));
  }
}
