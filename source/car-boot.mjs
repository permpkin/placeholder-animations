// Behind a car: the lid of its boot, and what goes in. The page with the animations has the same boot, and its lid turns as PATHS says.
import { PATHS } from "../src/things.ts";
import { add, animations, make, world } from "./rig.mjs";
import { acting, gunUntil, handOn, LOOSE, treads } from "./together.mjs";
import "./civilians.mjs";
import "./items.mjs";

const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
const [FOOT_LEFT, FOOT_RIGHT] = [[0.13, -0.05], [-0.13, -0.05]];
const once = (seconds, gun = gunUntil(seconds)) => ({ part: "whole", seconds, next: "idle", blend: 0.3, gun });
/** Fingers under the free edge of the lid, and on top of it, in the axes of the lid. */
const under = (m, x, fist = 35) => ({ at: [m * x, -0.05, -0.87], fingers: [-m * 0.1, 0.15, 1], palm: [0, 1, -0.15], elbow: [m, -0.6, -0.4], fist });
{
  // Feels for the catch, lifts at 0.8 seconds, and lets the lid go up the last bit by itself.
  const seconds = 2.8;
  const lid = PATHS["open-boot"].boot;
  make("open-boot", once(seconds), acting({
    place: [[0, UP], [0.55, [0, 0.72, -0.12]], [0.75, [0, 0.71, -0.12]], [1.3, [0, 0.82, -0.08]], [1.8, [0, 0.84, 0]], [2.3, [0, 0.83, 0.02]], [seconds, UP]],
    moves: [[0, STANDS], [0.55, [26, 12, 0, 0, 0]], [0.75, [26, 12, 2, 0, 0]], [1.3, [6, 2, -8, 0, 0]], [1.8, [2, -4, -20, 0, 0]], [2.3, [12, 7, 14, 10, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [1.2, 0.14, -0.16], [2.5, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.9, LOOSE.leftHand], [1.35, handOn(lid, under(1, 0.2, 8))], [1.65, handOn(lid, under(1, 0.2, 5))], [2.3, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, handOn(lid, under(-1, 0.02, 10))], [0.6, handOn(lid, { ...under(-1, 0.1), at: [-0.1, -0.05, -0.87] })], [0.75, handOn(lid, under(-1, 0.05))], [1.65, handOn(lid, under(-1, 0.05))], [1.8, handOn(lid, under(-1, 0.05, 5))], [2.4, LOOSE.rightHand]],
  }));
}
{
  // Reaches up for the edge, pulls it down, and both hands push it into its lock at 1.45 seconds. Pats it once.
  const seconds = 2.7;
  const lid = PATHS["close-boot"].boot;
  /** Hangs on the edge, and then lies on top of it. */
  const pulls = (m, x) => ({ at: [m * x, -0.02, -0.86], fingers: [0, 0.6, 0.8], palm: [0, -0.8, 0.6], elbow: [m, -0.6, 0], fist: 40 });
  const on = (m, x, up = 0) => ({ at: [m * x, 0.09 + up, -0.76], fingers: [-m * 0.1, 0.05, 1], palm: [0, -1, 0.05], elbow: [m, 0.2, -0.6], fist: -5 });
  make("close-boot", once(seconds), acting({
    place: [[0, UP], [0.55, [0, 0.85, 0.05]], [0.7, [0, 0.85, 0.05]], [1.1, [0, 0.76, -0.08]], [1.45, [0, 0.72, -0.1]], [1.7, [0, 0.73, -0.1]], [seconds, UP]],
    moves: [[0, STANDS], [0.55, [4, -3, -26, 0, 0]], [0.7, [4, -2, -24, 0, 0]], [1.1, [12, 6, 4, 0, 0]], [1.45, [27, 12, -2, 0, 0]], [1.75, [25, 11, -2, 0, 0]], [2.2, [6, 3, -4, 16, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [1.05, 0.15, -0.17], [2.5, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.85, LOOSE.leftHand], [1.25, handOn(lid, on(1, 0.2, 0.05))], [1.4, handOn(lid, on(1, 0.2))], [1.65, handOn(lid, on(1, 0.2))], [2.3, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.55, handOn(lid, pulls(-1, 0.12))], [0.95, handOn(lid, pulls(-1, 0.12))], [1.2, handOn(lid, on(-1, 0.16))], [1.65, handOn(lid, on(-1, 0.16))], [1.78, handOn(lid, on(-1, 0.16, 0.09))], [1.9, handOn(lid, on(-1, 0.16))], [2.02, handOn(lid, on(-1, 0.16))], [seconds, LOOSE.rightHand]],
  }));
}

/** The floor of the boot, and where the middle of what is put there stands. */
const FLOOR = 0.6;
const DEEP = 0.8;
/** Bends in over the edge, sets it down, pushes it farther in, and looks whether it stands. It is let go at `LETS_GO`. */
const LETS_GO = 1.35;
function loads(name, holds, sets) {
  const seconds = 3;
  const carries = animations[holds].poseAt(0);
  const hand = (m) => {
    const side = m > 0 ? "leftHand" : "rightHand";
    return [[0, carries[side]], [0.35, carries[side]], [1.2, sets(m, 0)], [LETS_GO, sets(m, 0)], [1.5, sets(m, 0.05)], [2, { ...sets(m, 0.03), at: add(sets(m, 0.03).at, [0, 0.18, -0.16]) }], [2.6, LOOSE[side]]];
  };
  const begins = [carries.spine[0], carries.spine[0], carries.head[0] + carries.neck[0], 0, 0];
  make(name, once(seconds), acting({
    place: [[0, UP], [0.4, [0, 0.83, -0.02]], [1.2, [0, 0.72, 0.02]], [LETS_GO, [0, 0.71, 0.03]], [1.6, [0, 0.72, 0.03]], [2.3, [0, 0.82, 0]], [seconds, UP]],
    moves: [[0, [0, begins[1], begins[2], 0, 0]], [0.4, [4, 0, 16, 0, 0]], [1.2, [50, 14, -14, 0, 0]], [LETS_GO, [51, 14, -14, 0, 0]], [1.6, [50, 14, -10, 0, 0]], [2.2, [12, 6, 12, -6, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [0.7, 0.16, 0.16], [2.6, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT, [1, -0.17, 0], [2.9, ...FOOT_RIGHT]),
    leftHand: hand(1), rightHand: hand(-1),
  }));
}
loads("put-box-in-boot", "carry-item", (m, out) => world({ at: [m * (0.19 + out), FLOOR + 0.07, DEEP - 0.09], fingers: [-m * 0.12, -0.35, 0.95], palm: [-m, 0.1, 0], elbow: [m, 0, -0.5], fist: 14 - out * 200 }));
loads("put-groceries-in-boot", "carry-groceries", (m, out) => world({ at: [m * (0.16 + out), FLOOR + 0.15, DEEP - 0.07], fingers: [-m * 0.15, -0.35, 0.95], palm: [-m, 0.1, 0], elbow: [m, 0, -0.5], fist: 14 - out * 200 }));
