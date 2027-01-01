// Work at a table: paper and a pen, and a laptop. The chair and the table are those of seats.mjs, and the previewer has the same laptop.
import { PATHS } from "../src/things.ts";
import { SITS } from "./items.mjs";
import { add, keys, make, wave, world } from "./rig.mjs";
import { acting, again, gripped, handOn, pointAlong } from "./together.mjs";

const NO_GUN = [[0, "side"]];
/** The top of the table. */
const TOP = 0.75;
const SEAT = [0, 0.56, -0.4];
const FEET = { leftFoot: [[0, SITS.leftFoot]], rightFoot: [[0, SITS.rightFoot]] };
const LEANS = [15, 8, 6, 0, 0];
const flat = (m, x, z, up = 0.05) => world({ at: [m * x, TOP + up, z], fingers: [-m * 0.35, 0.02, 0.9], palm: [0, -1, -0.2], elbow: [m, 0, -0.5], fist: -20 });

// -- Paper ---------------------------------------------------------------------

{
  // Three lines, a sheet is turned over to the left, the end of the pen goes to the chin, and it signs with a flourish.
  const seconds = 10;
  const pen = (x, z, up = 0) => world(gripped(-1, [x, TOP + 0.11 + up, z], [0.25, 0.85, -0.35], [0.7, -0.35, 0.6], [-1, 0, -0.5], 60));
  /** Goes along a line from left to right, with letters. As seen from the seat, left is +x. */
  const line = (from, until, z) => (time) => {
    const share = Math.max(0, Math.min(1, (time - from) / (until - from)));
    return pen(0.02 - share * 0.16 + wave(time * 3.1) * 0.006, z + wave(time * 4.3) * 0.009, Math.max(0, wave(time * 1.4)) * 0.005);
  };
  const writes = (from, until, z) => [[from, line(from, until, z)], [until, line(from, until, z)]];
  const chin = gripped(-1, [-0.13, 1.39, 0.24], [0.45, 0.6, -0.55], [0.5, 0.5, 0.6], [-0.9, -1, 0], 60);
  make("table-paperwork", { part: "whole", seconds, repeats: true, blend: 0.5, gun: NO_GUN }, acting({
    place: [[0, SEAT]], ...FEET,
    moves: again(seconds, [[0, [21, 12, 14, -8, 3]], [1.4, [21, 12, 14, -14, 3]], [1.7, [21, 12, 14, -6, 3]], [3.1, [21, 12, 14, -14, 3]], [3.6, [17, 9, 12, 8, 0]], [4.2, [14, 8, 10, 22, -3]], [4.7, [16, 9, 14, 4, 0]], [5.4, [8, 4, 4, 0, -4]], [6.2, [7, 3, -8, 16, -4]], [6.9, [8, 4, 6, 6, -2]], [7.5, [23, 13, 14, -8, 3]], [9, [23, 13, 14, -14, 3]], [9.4, [18, 10, 4, 0, 0]]]),
    // Holds the sheet, and turns it over.
    leftHand: again(seconds, [[0, flat(1, 0.14, 0.03)], [3.3, flat(1, 0.14, 0.03)], [3.6, { ...flat(1, -0.02, 0.08), fingers: [-0.7, -0.1, 0.7] }], [3.95, world({ at: [0.17, TOP + 0.17, 0.06], fingers: [-0.5, 0.5, 0.7], palm: [0.5, -0.6, 0.5], elbow: [1, 0, -0.4], fist: 30 })], [4.25, flat(1, 0.3, 0.08)], [4.6, flat(1, 0.14, 0.03)]]),
    rightHand: again(seconds, [...writes(0.1, 1.4, 0.07), ...writes(1.7, 3.1, 0.03), [3.6, pen(-0.24, 0, 0.02)], [4.6, pen(-0.24, 0, 0.02)], [5.3, chin], [6.7, chin], [7.4, pen(0.02, -0.02, 0.03)], [7.6, pen(0.02, -0.02)], [7.85, pen(-0.04, 0.03)], [8.05, pen(-0.05, -0.04)], [8.3, pen(-0.1, 0.03)], [8.5, pen(-0.08, -0.03)], [8.85, pen(-0.2, 0)], [9.15, pen(-0.24, 0.03, 0.09)]]),
  }));
}

// -- Laptop --------------------------------------------------------------------

/** The laptop is 0.24 m deep, with its hinge at the far end. This is how somebody sits who types on it. */
const TYPES = [16, 9, 8, 0, 0];
const keysAt = (m, x = 0, up = 0) => world({ at: [m * 0.09 + x, TOP + 0.075 + up, -0.02], fingers: [-m * 0.2, -0.22, 0.95], palm: [0, -1, -0.25], elbow: [m, -0.1, -0.5], fist: 22 });
{
  // Types in bursts, uses the pad with one finger, leans in to read, and goes on.
  const seconds = 9;
  const bursts = keys([0, [1]], [2.4, [1]], [2.6, [0]], [3.1, [0]], [3.2, [1]], [4.4, [1]], [4.6, [0]], [7.7, [0]], [7.9, [1]], [seconds, [1]]);
  const taps = (m) => (time) => {
    const [by] = bursts(time);
    const beat = Math.max(0, wave(time * 3 + (m > 0 ? 0 : 0.4))) * 0.7 + Math.max(0, wave(time * 5, m > 0 ? 0.2 : 0.75)) * 0.3;
    const hand = keysAt(m, wave(time * 0.7 + m * 0.2) * 0.022 * by, beat * 0.024 * by);
    return { ...hand, fist: 22 + beat * 12 * by };
  };
  const pad = (x, z) => world({ at: [-0.05 + x, TOP + 0.075, -0.09 + z], fingers: [0.35, -0.25, 0.9], palm: [0, -1, -0.25], elbow: [-1, 0, -0.5], fist: "point" });
  const chin = { at: [0.08, 1.35, 0.18], fingers: [-0.35, 0.9, 0], palm: [-0.4, 0.3, -0.9], elbow: [0.7, -1, 0.4], fist: 55 };
  make("table-type-laptop", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place: [[0, SEAT]], ...FEET,
    moves: again(seconds, [[0, TYPES], [1.2, add(TYPES, [0, 0, 3, 5, 0])], [2.6, add(TYPES, [-1, 0, -6, 0, 0])], [3.2, TYPES], [4.4, add(TYPES, [0, 0, 2, -5, 0])], [5.1, add(TYPES, [8, 4, -8, 4, 2])], [6.8, add(TYPES, [10, 5, -10, -5, 2])], [7.6, add(TYPES, [-2, -1, -2, 0, 0])], [8.2, TYPES]]),
    leftHand: again(seconds, [[0, taps(1)], [2, taps(1)], [4.5, taps(1)], [5.1, chin], [7, chin], [7.7, taps(1)], [8.5, taps(1)]]),
    rightHand: again(seconds, [[0, taps(-1)], [2, taps(-1)], [4.5, taps(-1)], [4.9, pad(0, 0)], [5.3, pad(0.03, 0.03)], [5.7, pad(-0.03, 0.02)], [6, pad(0.02, -0.02)], [6.5, pad(0, 0.03)], [7, pad(0, 0)], [7.5, taps(-1)], [8.5, taps(-1)]]),
  }));
}
/** The free edge of the lid, from below in the axes of the lid, and over it from above. */
const edge = (m, x, fist = 30) => ({ at: [x, -0.02, -0.33], fingers: [-m * 0.1, 0.25, 0.95], palm: [0, 0.95, -0.3], elbow: [m, -0.3, -0.5], fist });
const over = (lid, m) => (time) => world({ at: add(pointAlong(lid, time, [m * 0.1, 0, -0.24]), [0, 0.055, -0.07]), fingers: [-m * 0.1, -0.12, 0.98], palm: [0, -1, -0.12], elbow: [m, -0.3, -0.4], fist: 6 });
{
  // Lifts the lid with one hand while the other one holds the laptop down, and presses a key at 2.3 seconds.
  const seconds = 3.2;
  const lid = PATHS["table-open-laptop"].laptop;
  make("table-open-laptop", { part: "whole", seconds, next: "table-type-laptop", blend: 0.35, gun: NO_GUN }, acting({
    place: [[0, SEAT]], ...FEET,
    moves: [[0, LEANS], [0.6, [20, 11, 12, 0, 0]], [1.4, [16, 9, 6, 0, 0]], [1.9, [13, 7, 2, 0, 0]], [2.3, [18, 10, 14, -8, 0]], [2.8, [14, 8, 2, 0, 0]], [seconds, TYPES]],
    leftHand: [[0, flat(1, 0.24, -0.02)], [0.5, flat(1, 0.21, 0.02)], [1.6, flat(1, 0.21, 0.02)], [2.3, keysAt(1, 0.03, 0.03)], [seconds, keysAt(1)]],
    rightHand: [[0, flat(-1, 0.24, -0.02)], [0.55, handOn(lid, edge(-1, 0))], [1.1, handOn(lid, edge(-1, 0))], [1.5, keysAt(-1, 0, 0.22)], [1.8, keysAt(-1, 0, 0.12)], [2.15, keysAt(-1, -0.03, 0.06)], [2.3, keysAt(-1, -0.03, -0.01)], [2.45, keysAt(-1, -0.03, 0.04)], [seconds, keysAt(-1)]],
  }));
}
{
  // Reads one more line, sighs, brings the lid down with both hands, and leaves them on it for a moment. It is shut at 1.75 seconds.
  const seconds = 3;
  const lid = PATHS["table-close-laptop"].laptop;
  const hand = (m) => [[0, keysAt(m)], [0.35, keysAt(m)], [0.6, { ...keysAt(m, 0, 0.16) }], [0.9, over(lid, m)], [1.75, over(lid, m)], [2.35, over(lid, m)], [seconds, flat(m, 0.24, -0.02)]];
  make("table-close-laptop", { part: "whole", seconds, next: "table-bored", blend: 0.35, gun: NO_GUN }, acting({
    place: [[0, SEAT]], ...FEET,
    moves: [[0, TYPES], [0.4, [15, 7, -4, 0, 0]], [0.85, [18, 9, -2, 0, 0]], [1.75, [17, 10, 12, 0, 0]], [2.2, [12, 6, -10, 0, 0]], [2.55, [14, 9, 4, 10, 0]], [seconds, LEANS]],
    leftHand: hand(1), rightHand: hand(-1),
  }));
}
