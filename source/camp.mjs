// What soldiers do in a camp: plans at the table with the map, and tents.
import { above, add, keys, make, step, track, travelling, wave, world } from "./rig.mjs";
import { inWorld, LOOSE } from "./together.mjs";

/** The table begins this far ahead, and is this high. */
const TABLE = { near: 0.26, top: 0.78 };
{
  // Leans on the table, points at one place after the other, stands back to think with a hand at the chin, and shows the way to the last one.
  const seconds = 16;
  const leans = (m) => ({ at: [m * 0.32, TABLE.top + 0.07, TABLE.near + 0.12], fingers: [-m * 0.25, -0.15, 1], palm: [0, -1, 0], elbow: [m, 0.1, -0.5], fist: 18 });
  /** The tip of the finger is ahead of the wrist and below it. */
  const points = (x, z, up = 0) => ({ at: [x + 0.02, TABLE.top + 0.16 + up, z - 0.12], fingers: [-0.05, -0.62, 0.78], palm: [0.2, -0.8, -0.5], elbow: [-0.9, 0.3, -0.5], fist: "point" });
  const [FIRST, SECOND, LAST] = [[-0.3, 0.72], [0.06, 0.8], [0.1, 0.66]];
  const lean = keys([0, [1, 0]], [1.6, [1, 0]], [2.2, [1.15, 0]], [5.6, [1.2, 0]], [6.3, [0.5, 0]], [6.9, [0, 1]], [10.2, [0, 1]], [10.9, [0.9, 0]], [14.2, [1.15, 0]], [15.2, [1, 0]], [seconds, [1, 0]]);
  const eyes = keys([0, [8, 0]], [0.9, [-14, 4]], [1.7, [-12, 0]], [2.6, [-14, 0]], [3.9, [0, 0]], [4.6, [4, -26]], [5.2, [4, -24]], [5.7, [2, 0]], [7.4, [10, -8]], [8.2, [16, -18]], [9, [-6, -4]], [9.6, [-4, 4]], [10.8, [14, 0]], [12, [2, 0]], [13.2, [-12, 0]], [13.7, [10, -24]], [14.4, [12, -22]], [15.2, [8, 0]], [seconds, [8, 0]]);
  const tap = (place, at) => [[at, points(...place)], [at + 0.16, points(...place, 0.05)], [at + 0.32, points(...place)]];
  const think = { at: [-0.03, 1.4, 0.24], fingers: [0.35, 0.85, -0.2], palm: [0.2, 0.1, -1], elbow: [-0.5, -1, 0.35], fist: 45 };
  const rub = { ...think, at: [-0.045, 1.375, 0.25] };
  // From the shoulder, but still beside the table.
  const other = { at: [0.02, 1.13, 0.22], fingers: [-1, 0.1, 0.1], palm: [0, 0.3, -1], elbow: [1, -0.6, -0.1], fist: 40 };
  const table = (time) => {
    const [t, back] = lean(time);
    const [yaw, up] = eyes(time);
    const breath = wave(time / 4);
    return {
      place: above([wave(time / 8) * 0.025, 0.84 - 0.025 * t, -0.04 - 0.09 * t]), hips: [24 * t - back, 0, wave(time / 8) * 1.5], spine: [9 * t, yaw * 0.08, 0], chest: [8 * t - breath, yaw * 0.12, 0],
      neck: [2 * t + 4 * back + up * 0.35, yaw * 0.35, 0], head: [2 * t + 6 * back + up * 0.65, yaw * 0.6, back * 4], leftFoot: step(0.17, 0.02, 0, 0, 10), rightFoot: step(-0.17, -0.1, 0, 0, -10),
    };
  };
  const at = (hand, time) => { const { in: _, ...rest } = inWorld(table(time), hand); return rest; };
  const left = track([0, leans(1)], [6.1, leans(1)], [6.9, at(other, 6.9)], [10, at(other, 10)], [10.8, leans(1)]);
  const right = track(
    [0, leans(-1)], [1.6, leans(-1)], [2.2, points(...FIRST, 0.06)], ...tap(FIRST, 2.4), [3.5, points(...FIRST)], [4.2, points(...SECOND, 0.02)], ...tap(SECOND, 4.4), [5.6, points(...SECOND)],
    [6.8, at(think, 6.8)], [7.4, at(rub, 7.4)], [8, at(think, 8)], [8.6, at(rub, 8.6)], [9.8, at(think, 9.8)], [10.9, points(...FIRST, 0.06)], [11.2, points(...FIRST)], [12, points(-0.05, 0.86)], [12.9, points(...LAST)], ...tap(LAST, 13.1), [14.2, points(...LAST)], [15, leans(-1)],
  );
  make("plan-at-table", { part: "whole", seconds, repeats: true, blend: 0.35, gun: [[0, "side"]] }, (time) => ({ ...table(time), leftHand: world(left(time)), rightHand: world(right(time)) }));
}
{
  // Walks up to the way in, holds the cloth up with the left hand, and gets under it with the head down. Straightens up inside and looks around.
  const [seconds, travel, ENTRANCE] = [3.1, [0, 3], 1.5];
  const hips = keys([0, [0, 0.84, 0]], [0.5, [0.02, 0.81, 0.42]], [0.85, [-0.02, 0.76, 0.85]], [1.2, [0.02, 0.66, 1.24]], [1.55, [-0.02, 0.63, 1.62]], [1.95, [0.02, 0.7, 2.1]], [2.35, [-0.01, 0.82, 2.6]], [2.7, [0, 0.84, 2.9]], [seconds, [0, 0.84, travel[1]]]);
  const body = keys([0, [0, 1, 0]], [0.5, [5, 3, -4]], [0.85, [14, 9, -2]], [1.2, [26, 14, 2]], [1.6, [30, 15, -8]], [1.95, [20, 10, -12]], [2.35, [5, 3, 0]], [seconds, [0, 1, 0]]);
  const looks = keys([1.7, [0]], [2.2, [30]], [2.45, [28]], [2.85, [-14]], [seconds, [0]]);
  const goes = (m, ...steps) => track(...steps.flatMap(([from, to, z], i) => {
    const on = (at, lift = 0, pitch = 0) => ({ ...step(m * 0.11, at, lift, pitch, m * 6), knee: [m * 0.1, 0, 1] });
    if (i === 0) return [[0, on(z)], [from, on(z)]];
    const before = steps[i - 1][2];
    return [[from + (to - from) * 0.3, on(before + (z - before) * 0.25, 0.09, 30)], [from + (to - from) * 0.75, on(before + (z - before) * 0.85, 0.05, -14)], [to, on(z)], ...(steps[i + 1] ? [[steps[i + 1][0], on(z)]] : [])];
  }));
  const right = goes(-1, [0.1, 0, -0.05], [0.1, 0.5, 0.55], [0.92, 1.28, 1.5], [1.75, 2.12, 2.45], [2.6, 2.9, travel[1] - 0.05]);
  const left = goes(1, [0.5, 0, -0.05], [0.5, 0.9, 1.05], [1.32, 1.7, 1.98], [2.15, 2.5, travel[1] - 0.05]);
  const { leftHand: hangs, rightHand: follows } = LOOSE;
  const swings = (thing, by, z) => ({ ...thing, at: add(thing.at, [0, 0, by + z]) });
  const cloth = (y, z) => ({ at: [0.2, y, z], fingers: [-0.3, 0.75, 0.55], palm: [-0.1, 0.25, 0.9], elbow: [0.9, -0.5, 0], fist: 30 });
  const leftHand = track([0, hangs], [0.5, swings(hangs, 0.12, 0.42)], [0.95, cloth(1.5, ENTRANCE - 0.15)], [1.2, cloth(1.68, ENTRANCE)], [1.6, cloth(1.7, ENTRANCE + 0.1)], [1.8, cloth(1.6, ENTRANCE + 0.25)], [2.3, swings(hangs, -0.02, 2.5)], [seconds, swings(hangs, 0, travel[1])]);
  const rightHand = track([0, follows], [0.5, swings(follows, -0.1, 0.42)], [0.9, swings(follows, 0.12, 0.88)], [1.3, { ...follows, at: [-0.22, 0.98, 1.62], fingers: [0.2, 0.2, 1], palm: [0.6, -0.8, 0] }], [1.7, { ...follows, at: [-0.24, 0.95, 2.0], fingers: [0.1, -0.2, 1], palm: [0.6, -0.8, 0] }], [2.3, swings(follows, 0.04, 2.5)], [seconds, swings(follows, 0, travel[1])]);
  make("duck-into-tent", { part: "whole", seconds, travel, next: "idle", gun: [[0, "side"], [seconds - 0.25, "right"]] }, travelling(seconds, travel, (time) => {
    const [pitch, bend, head] = body(time);
    const [yaw] = looks(time);
    return { place: above(hips(time)), hips: [pitch, 0, 0], spine: [bend, 0, 0], chest: [bend, yaw * 0.15, 0], neck: [head * 0.5, yaw * 0.35, 0], head: [head, yaw * 0.6, 0], leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) };
  }));
}
