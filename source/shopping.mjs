// A shopping trolley that somebody pushes ahead, and what gets into it from shelves beside it, from a chest freezer and out of a fridge with a door.
import { PATHS } from "../src/things.ts";
import { add, make, mirrored, wave, world } from "./rig.mjs";
import { acting, handOn, LOOSE, treads } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const TORSO = { part: "torso", gun: NO_GUN };
const UP = [0, 0.84, 0];
const STANDS = [3, 1, 2, 0, 0];
const FEET = { leftFoot: [0.13, -0.05], rightFoot: [-0.13, -0.05] };

/** The bar is 1.02 m up and 0.415 m ahead, and the basket goes on from 0.55 to 1.3 m. Its rim is 0.95 m up. */
const bar = (m) => ({ at: [m * 0.2, 1.055, 0.39], fingers: [0, -0.45, 1], palm: [0, -1, -0.4], elbow: [m, -0.9, -0.5], fist: 62 });
const held = (m) => world(bar(m));
make("push-trolley", { ...TORSO, seconds: 3, repeats: true }, (time) => {
  // The arms stay where the bar is, and the shoulders give a little.
  const sway = wave(time / 3);
  return { spine: [4, 0, 0], chest: [3, sway * 1.5, 0], neck: [-3, 0, 0], head: [-2, 0, 0], leftHand: bar(1), rightHand: bar(-1) };
});

/** Above the basket, and down in it. Right-handed. */
const OVER = world({ at: [-0.07, 1.16, 0.64], fingers: [0.15, -0.35, 1], palm: [1, -0.25, -0.1], elbow: [-1, -0.5, -0.4], fist: 42 });
const INTO = world({ at: [-0.05, 0.9, 0.72], fingers: [0.1, -0.7, 0.8], palm: [1, -0.1, 0], elbow: [-1, 0.1, -0.5], fist: 42 });
const LEFT_IT = { ...INTO, fist: "open" };
const AT_CHEST = world({ at: [-0.2, 1.2, 0.3], fingers: [0.25, 0.1, 1], palm: [1, 0, -0.2], elbow: [-0.8, -1, -0.4], fist: 42 });

/** One hand stays on the bar, and the other takes something at 1.35 seconds and lets go of it in the basket at 3. The shelf begins 0.55 m to the right. */
function takes(name, { from, fist, trunk, hips, turn }) {
  const seconds = 3.8;
  const there = world({ at: from, fingers: [-1, from[1] < 1 ? -0.9 : 0.08, 0.15], palm: [0.1, 0, 1], elbow: [0.1, -0.5, -1], fist: "open" });
  const pose = acting({
    place: [[0, UP], [0.6, add(UP, [-0.03, -0.01, 0])], [1.2, hips], [1.45, hips], [2.1, UP], [2.9, [0, 0.82, 0.05]], [seconds, UP]],
    moves: [[0, STANDS], [0.55, [4, 2, 4, -24, 0]], [1.2, trunk], [1.45, trunk], [2, [4, 2, 8, 0, 0]], [2.9, [14, 9, 14, 0, 0]], [3.2, [9, 5, 10, 0, 0]], [seconds, STANDS]],
    facing: [[0, [0]], [0.75, [turn]], [1.5, [turn]], [2.25, [0]]],
    leftFoot: treads(1, FEET.leftFoot, [0.85, 0.09, 0.08, turn * 0.7], [2.3, ...FEET.leftFoot]), rightFoot: treads(-1, FEET.rightFoot, [0.5, -0.15, -0.11, turn * 1.15], [2, ...FEET.rightFoot]),
    leftHand: [[0, held(1)]],
    rightHand: [[0, held(-1)], [0.3, held(-1)], [1.15, there], [1.35, { ...there, fist }], [1.5, { ...there, at: add(from, [0.06, 0.07, 0.03]), fist }], [2, AT_CHEST], [2.5, OVER], [2.9, INTO], [3.02, LEFT_IT], [3.3, { ...OVER, fist: "open" }], [seconds, held(-1)]],
  });
  make(`${name}-right`, { part: "whole", seconds, next: "idle", blend: 0.25, gun: NO_GUN }, pose);
  make(`${name}-left`, { part: "whole", seconds, next: "idle", blend: 0.25, gun: NO_GUN }, (time) => mirrored(pose(time)));
}
takes("take-to-trolley", { from: [-0.64, 1.24, 0.06], fist: 42, trunk: [3, 3, 2, -14, 6], hips: [-0.07, 0.83, 0.01], turn: -52 });
/** Over the rim of a freezer that is 0.84 m high. */
takes("take-low-to-trolley", { from: [-0.72, 0.72, 0.04], fist: 42, trunk: [30, 14, 8, 0, 4], hips: [-0.02, 0.78, -0.02], turn: -74 });

{
  // Stands at the open door of a fridge, with the right hand on it, and takes something at 0.95 seconds.
  const seconds = 1.9;
  const door = PATHS["look-in-fridge"].fridge;
  const ontoDoor = { at: [0.56, 1.19, -0.1], fingers: [0.3, 0.15, 0.95], palm: [0.9, 0, -0.2], elbow: [-0.6, -1, -0.4], fist: 40 };
  const shelf = { at: [-0.02, 1.12, 0.62], fingers: [-0.2, 0.05, 1], palm: [-1, 0, -0.1], elbow: [0.9, -0.8, -0.3] };
  const chest = { at: [0.2, 1.16, 0.26], fingers: [-0.35, 0.1, 1], palm: [-1, 0, -0.2], elbow: [0.8, -1, -0.4], fist: 42 };
  make("take-from-fridge", { part: "whole", seconds, next: "look-in-fridge", blend: 0.3, gun: NO_GUN }, acting({
    place: [[0, [0, 0.82, 0.02]], [0.85, [-0.01, 0.8, 0.08]], [1.1, [-0.01, 0.8, 0.08]], [seconds, [0, 0.83, 0]]],
    moves: [[0, [10, 6, 8, 0, 0]], [0.85, [16, 9, 2, 0, 0]], [1.1, [16, 9, 2, 0, 0]], [seconds, [5, 3, 14, 6, 0]]],
    leftFoot: treads(1, FEET.leftFoot), rightFoot: treads(-1, FEET.rightFoot),
    leftHand: [[0, LOOSE.leftHand], [0.8, world({ ...shelf, fist: "open" })], [0.95, world({ ...shelf, fist: 42 })], [1.15, world({ ...shelf, at: [0.02, 1.18, 0.5], fist: 42 })], [1.7, chest]],
    rightHand: [[0, handOn(door, ontoDoor)]],
  }));
}
{
  // Comes with something in the left hand, puts it into the basket at 1 second and takes the bar.
  const seconds = 1.9;
  const [over, into, left] = [OVER, INTO, LEFT_IT].map((it) => mirrored({ rightHand: it }).leftHand);
  make("put-in-trolley", { part: "whole", seconds, next: "idle", blend: 0.25, gun: NO_GUN }, acting({
    place: [[0, UP], [0.9, [0, 0.82, 0.05]], [1.05, [0, 0.82, 0.05]], [seconds, UP]],
    moves: [[0, STANDS], [0.45, [5, 4, 12, 0, 0]], [0.9, [14, 9, 14, 0, 0]], [1.1, [13, 8, 14, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FEET.leftFoot), rightFoot: treads(-1, FEET.rightFoot),
    leftHand: [[0, LOOSE.leftHand], [0.5, over], [0.9, into], [1.02, left], [1.3, { ...over, fist: "open" }], [seconds, held(1)]],
    rightHand: [[0, LOOSE.rightHand], [0.45, held(-1)]],
  }));
}
