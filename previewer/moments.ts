import { Quaternion, Vector3 } from "three";
import { BONES } from "../src";
import type { Clip } from "../src/view";

/** Degrees that count as much as the hips moving by a metre. */
const METRE = 300;
/** A moment is where everything is slower than before and after it, by this share of the fastest. */
const LULL = 0.05;
/** Seconds between two moments, at least. */
const APART = 0.15;

const from = new Quaternion();
const to = new Quaternion();
const numbers = new Float32Array(4);

/**
 * The seconds at which an animation gets from one movement to the next: where the body comes to rest or turns back, and the beginning and the end of one that happens once.
 * The files only have poses at an even rate, and `source/` goes slowly in and out of every moment that it names, so these are close to those.
 */
export function momentsOf(clip: Clip): readonly number[] {
  const { animation } = clip;
  const { seconds, repeats } = animation;
  const moved = BONES.map((_, bone) => bone).filter((bone) => clip.moves(bone));
  const count = Math.max(animation.hips.length, ...moved.map((bone) => animation.turns[BONES[bone]]!.length));
  const steps = repeats ? count : count - 1;
  if (steps < 2) return repeats ? [] : [0, seconds];
  const step = seconds / steps;
  // The end of one that doesn't repeat is a hair before the last pose.
  const turnAt = (i: number, bone: number, out: Quaternion): Quaternion => {
    clip.turnAt(i * step, bone, numbers, 0);
    return out.fromArray(numbers);
  };
  const [here, there] = [new Vector3(), new Vector3()];
  const speeds = Array.from({ length: steps }, (_, i) => {
    const turned = moved.reduce((sum, bone) => sum + turnAt(i, bone, from).angleTo(turnAt(i + 1, bone, to)) * (180 / Math.PI), 0);
    return turned + clip.hipsAt(i * step, here).distanceTo(clip.hipsAt((i + 1) * step, there)) * METRE;
  });
  const fastest = Math.max(...speeds);
  if (fastest === 0) return repeats ? [] : [0, seconds];
  const speedAt = (i: number): number => speeds[repeats ? (i + steps) % steps : Math.max(0, Math.min(steps - 1, i))];
  /** How fast everything is around a pose. */
  const around = Array.from({ length: steps + (repeats ? 0 : 1) }, (_, i) => (speedAt(i - 1) + speedAt(i)) / 2);
  const at = (i: number): number | undefined => (repeats ? around[(i + steps) % steps] : around[i]);
  /** How much faster it gets on one side before it is slower than here again. */
  const rise = (i: number, way: 1 | -1): number => {
    let most = around[i];
    for (let k = 1; k < around.length; k++) {
      const speed = at(i + way * k);
      if (speed === undefined || speed < around[i]) break;
      most = Math.max(most, speed);
    }
    return most - around[i];
  };
  const found: number[] = repeats ? [] : [0];
  for (let i = repeats ? 0 : 1; i < around.length; i++) {
    if (Math.min(rise(i, 1), rise(i, -1)) < LULL * fastest) continue;
    const time = i * step;
    if (found.length === 0 || time - found[found.length - 1] >= APART) found.push(time);
  }
  if (!repeats) found.push(seconds);
  return found;
}
