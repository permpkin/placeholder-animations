// A fridge that somebody stands in front of, and a microwave on a bench. The page with the animations has the same ones, and their doors turn as PATHS says.
import { PATHS } from "../src/things.ts";
import { add, keys, make, wave, world } from "./rig.mjs";
import { acting, again, gunUntil, handOn, LOOSE, treads } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
const [FOOT_LEFT, FOOT_RIGHT] = [[0.13, -0.05], [-0.13, -0.05]];

// -- The fridge ------------------------------------------------------------------

/** Around the handle of the door, and against its outer side, in the axes of the door from its hinge on. */
const handle = (fist = 60) => ({ at: [0.55, 1.05, -0.17], fingers: [0.35, 0, 0.95], palm: [0.95, 0, -0.35], elbow: [-1, -0.7, -0.3], fist });
const pushes = (along) => ({ at: [along, 1.05, -0.13], fingers: [0.3, 0.55, 0.8], palm: [0.1, 0, 1], elbow: [-0.5, -1, -0.4], fist: "flat" });
/** Lies on the upper edge of the open door, or holds on to its free end. */
const ONTO_DOOR = world({ at: [-0.5, 1.29, 0.12], fingers: [-0.3, 0.15, 0.95], palm: [-0.9, 0, -0.2], elbow: [-0.6, -1, -0.4], fist: 40 });
/** Bent a little to look in. */
const LOOKS = [[0, 0.82, 0.02], [10, 6, 8, 0, 0]];
{
  // Takes the handle, tugs at 0.75 seconds until the seal gives, and steps back out of the way of the door.
  const seconds = 2.6;
  const door = PATHS["open-fridge"].fridge;
  make("open-fridge", { part: "whole", seconds, next: "look-in-fridge", blend: 0.3, gun: NO_GUN }, acting({
    place: [[0, UP], [0.55, [0.02, 0.82, 0.05]], [0.7, [0.02, 0.82, 0.06]], [0.9, [0.03, 0.81, -0.03]], [1.6, [0.04, 0.82, -0.08]], [seconds, LOOKS[0]]],
    moves: [[0, STANDS], [0.55, [10, 5, 4, 0, 0]], [0.72, [11, 5, 4, 0, 0]], [0.9, [1, 1, 4, 0, 0]], [1.6, [3, 3, 8, -10, 0]], [2.1, [5, 4, -2, 6, 0]], [seconds, LOOKS[1]]],
    leftFoot: treads(1, FOOT_LEFT, [1, 0.15, -0.14], [2.4, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT, [1.35, -0.12, -0.18], [2.1, ...FOOT_RIGHT]),
    leftHand: [[0, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, handOn(door, handle(15))], [0.6, handOn(door, handle())], [1.3, handOn(door, handle())], [2, ONTO_DOOR]],
  }));
}
{
  // Along the top, down to the bottom, to both sides, and to the top again as if something had come there. Scratches its head over it.
  const seconds = 10;
  const chin = { at: [0.08, 1.36, 0.18], fingers: [-0.35, 0.9, 0], palm: [-0.4, 0.3, -0.9], elbow: [0.7, -1, 0.3], fist: 55 };
  const scratch = (x) => ({ at: [0.14 + x, 1.66, 0], fingers: [-0.6, 0.6, 0.1], palm: [-0.7, -0.6, 0], elbow: [1, 0, -0.1], fist: "claw" });
  make("look-in-fridge", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place: again(seconds, [[0, LOOKS[0]], [1.4, [0.02, 0.83, 0.02]], [2.8, [0, 0.72, -0.03]], [4.4, [0.03, 0.7, -0.03]], [5.4, [0.04, 0.82, 0]], [7.4, [-0.03, 0.82, 0]], [9, [-0.02, 0.82, 0.02]]]),
    moves: again(seconds, [[0, LOOKS[1]], [0.7, [6, 2, -16, 16, 0]], [1.5, [6, 2, -16, -18, 0]], [2.8, [30, 14, -2, -14, 0]], [3.6, [31, 15, 2, 16, 4]], [4.4, [31, 15, -4, -4, -4]], [5.4, [8, 5, 10, 20, 0]], [6.2, [8, 5, 14, -18, 0]], [7, [4, 1, -12, 0, 6]], [8.2, [4, 1, -10, 14, 6]], [9.1, [8, 6, 16, 0, 0]]]),
    leftFoot: treads(1, FOOT_LEFT), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: again(seconds, [[0, LOOSE.leftHand], [2, LOOSE.leftHand], [2.8, { at: [0.2, 0.98, 0.2], fingers: [-0.3, -0.6, 0.6], palm: [-0.3, -0.5, -0.8], elbow: [1, 0, -0.5], fist: 5 }], [4.4, { at: [0.2, 0.98, 0.2], fingers: [-0.3, -0.6, 0.6], palm: [-0.3, -0.5, -0.8], elbow: [1, 0, -0.5], fist: 5 }], [5.3, chin], [6.5, chin], ...[7, 7.18, 7.36, 7.54, 7.72, 7.9].map((time, i) => [time, scratch(i % 2 ? 0.03 : 0)]), [8.8, LOOSE.leftHand]]),
    rightHand: [[0, ONTO_DOOR]],
  }));
}
{
  // Gives up on it, pushes the door from outside, and it falls shut at 1.45 seconds.
  const seconds = 2.4;
  const door = PATHS["close-fridge"].fridge;
  make("close-fridge", { part: "whole", seconds, next: "idle", blend: 0.35, gun: gunUntil(seconds) }, acting({
    place: [[0, LOOKS[0]], [0.55, [0.04, 0.82, -0.08]], [1, [0.02, 0.82, -0.04]], [1.35, [0, 0.82, 0.05]], [seconds, UP]],
    moves: [[0, LOOKS[1]], [0.3, [2, 2, -4, 0, 0]], [0.6, [5, 4, 6, -26, 0]], [1, [6, 4, 4, -14, 0]], [1.35, [10, 5, 0, 0, 0]], [1.8, [1, 2, 0, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [0.45, 0.15, -0.14], [1.35, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT, [0.65, -0.12, -0.16], [1.9, ...FOOT_RIGHT]),
    leftHand: [[0, LOOSE.leftHand]],
    rightHand: [[0, ONTO_DOOR], [0.55, handOn(door, pushes(0.52))], [1.4, handOn(door, pushes(0.46))], [1.55, handOn(door, pushes(0.46))], [2.15, LOOSE.rightHand]],
  }));
}

// -- The microwave ----------------------------------------------------------------

/** The bench is 0.9 m high and begins 0.35 m ahead. The microwave stands on it with its front at 0.44. */
const BENCH = 0.9;
/** The handle of the door in its own axes, and the outer side of the door. */
const grip = (fist = 55) => ({ at: [-0.3, 0.13, -0.14], fingers: [-0.3, 0, 0.95], palm: [-0.95, 0, -0.3], elbow: [1, -0.6, -0.4], fist });
const shoves = { at: [-0.24, 0.11, -0.12], fingers: [-0.25, 0.5, 0.85], palm: [0, 0, 1], elbow: [0.8, -1, -0.3], fist: 0 };
const onBench = (m, x) => world({ at: [m * x, BENCH + 0.045, 0.4], fingers: [-m * 0.3, -0.05, 0.95], palm: [0, -1, -0.1], elbow: [m, 0, -0.7], fist: -12 });
const BENDS = [[0, 0.83, 0], [8, 5, 14, 0, 0]];
{
  const seconds = 2.2;
  const door = PATHS["open-microwave"].microwave;
  // It gives way with a jerk at 0.65 seconds, and then there is a look inside.
  make("open-microwave", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, acting({
    place: [[0, UP], [0.5, BENDS[0]], [0.72, [0, 0.82, -0.04]], [1.4, [-0.04, 0.8, -0.02]], [seconds, UP]],
    moves: [[0, STANDS], [0.5, [9, 5, 12, 6, 0]], [0.72, [3, 3, 12, 8, 0]], [1.2, [8, 6, 14, 14, 0]], [1.6, [14, 8, 8, -2, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.42, handOn(door, grip(12))], [0.55, handOn(door, grip())], [1.35, handOn(door, grip())], [1.5, handOn(door, grip(8))], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [1.1, LOOSE.rightHand], [1.45, onBench(-1, 0.3)], [1.7, onBench(-1, 0.3)], [seconds, LOOSE.rightHand]],
  }));
}
{
  const seconds = 1.9;
  const door = PATHS["close-microwave"].microwave;
  // Sweeps it shut with the left hand. It clicks at 1.18 seconds, and the hand stays on it for a moment.
  make("close-microwave", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, acting({
    place: [[0, UP], [0.5, [-0.02, 0.83, -0.05]], [1.18, [0, 0.82, 0.03]], [seconds, UP]],
    moves: [[0, STANDS], [0.45, [5, 5, 12, 20, 0]], [0.9, [8, 5, 12, 8, 0]], [1.18, [12, 6, 6, 0, 0]], [1.45, [8, 5, 6, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.5, handOn(door, shoves)], [1.35, handOn(door, shoves)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand]],
  }));
}
{
  // Reads what the buttons say, pushes three of them, thinks, pushes the lowest one at 3.2 seconds, and nods.
  const seconds = 4.2;
  const push = (x, y, back = 0) => world({ at: [-0.19 + x, BENCH + y, 0.265 - back], fingers: [0.06, 0.12, 1], palm: [0.4, -0.9, 0.1], elbow: [-1, -0.7, -0.3], fist: "point" });
  const taps = [[0.9, 0.02, 0.24], [1.3, -0.02, 0.2], [1.62, -0.02, 0.2], [3.2, 0, 0.07]].flatMap(([time, x, y]) => [[time - 0.14, push(x, y, 0.045)], [time, push(x, y)], [time + 0.12, push(x, y, 0.045)]]);
  make("push-microwave-buttons", { part: "whole", seconds, next: "watch-microwave", blend: 0.3, gun: NO_GUN }, acting({
    place: [[0, UP], [0.6, [-0.02, 0.81, 0.02]], [3.4, [-0.02, 0.81, 0.02]], [seconds, BENDS[0]]],
    moves: [[0, STANDS], [0.6, [12, 8, 14, -12, 0]], [1.7, [12, 8, 12, -12, 0]], [2.2, [9, 6, 8, -8, -6]], [2.8, [12, 8, 16, -12, 0]], [3.3, [13, 9, 18, -12, 0]], [3.6, [8, 5, 6, 0, 0]], [seconds, BENDS[1]]],
    leftFoot: treads(1, FOOT_LEFT), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.6, onBench(1, 0.31)]],
    rightHand: [[0, LOOSE.rightHand], ...taps.slice(0, 9), [2.2, push(0, 0.17, 0.09)], [2.7, push(0.01, 0.12, 0.09)], ...taps.slice(9), [seconds, onBench(-1, 0.31)]],
  }));
}
{
  // Leans on the bench and stares at the plate that goes around. The fingers drum, the weight goes over, it bends down for a closer look, and sighs.
  const seconds = 10;
  const drums = keys([0, [0]], [1.4, [0]], [1.6, [1]], [3.4, [1]], [3.6, [0]], [seconds, [0]]);
  const right = (time) => {
    const lift = drums(time)[0] * Math.max(0, wave(time * 3.2));
    const hand = onBench(-1, 0.31);
    return { ...hand, at: add(hand.at, [0, lift * 0.012, 0]), fingers: [0.3, -0.05 + lift * 0.18, 0.95], fist: -12 + lift * 26 };
  };
  make("watch-microwave", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place: again(seconds, [[0, BENDS[0]], [1.8, [0.045, 0.82, 0]], [3.8, [0.045, 0.82, 0]], [4.8, [0, 0.72, -0.08]], [6.2, [0, 0.72, -0.08]], [7.2, [-0.04, 0.82, 0]], [8.8, [-0.04, 0.82, 0]]]),
    moves: again(seconds, [[0, BENDS[1]], [1.8, [9, 6, 16, -4, 3]], [3.6, [9, 6, 14, 4, 5]], [4.8, [20, 10, 6, 0, 0]], [5.6, [21, 10, 4, 0, 7]], [6.2, [20, 10, 4, 0, -5]], [7.2, [6, 1, -8, 0, 0]], [7.7, [8, 7, 14, 0, -3]], [8.8, [8, 6, 16, 5, -3]]]),
    leftFoot: treads(1, FOOT_LEFT), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, onBench(1, 0.31)]], rightHand: [[0, right]],
  }));
}
