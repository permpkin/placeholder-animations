// Baseball and basketball, and what one says when it goes wrong. Where the balls fly is in src/things.ts.
import { LOOPS, PATHS } from "../src/things.ts";
import { add, make, step, track, wave, world } from "./rig.mjs";
import { acting, again, gripped, handOn, LOOSE, treads, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const SIDES = [["left", 1], ["right", -1]];
const STANDS = [0, 1, 0, 0, 0];

// -- Baseball ----------------------------------------------------------------

/** The bat: from which second on, where the right hand has it, where it points, and where the fingers of both go. The left hand is below the right one. */
const batting = (all) => {
  const at = track(...all.map(([time, place, along, fingers]) => [time, { at: place, along, fingers }]));
  return Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, [[0, (time) => {
    const it = at(time);
    const long = Math.hypot(...it.along);
    const low = m > 0 ? it.along.map((v) => (v / long) * -0.1) : [0, 0, 0];
    return world(gripped(m, add(it.at, low), it.along, it.fingers, [m * 0.7, -0.8, -0.3], 68));
  }]]]));
};
/** Side on, with the left shoulder towards whoever throws. */
const SIDE = -78;
const [FRONT, BACK] = [[0.02, 0.3, -70], [-0.02, -0.32, -88]];
const READY = [[-0.12, 1.36, -0.24], [0.25, 0.9, -0.3], [-0.9, 0, -0.35]];
{
  // The bat goes around in small circles, the weight from one foot to the other, and the eyes stay ahead.
  const seconds = 4;
  make("baseball-idle", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place: again(seconds, [[0, [0, 0.77, -0.05]], [1, [0, 0.75, 0.03]], [2, [0, 0.77, -0.05]], [3, [0, 0.74, -0.08]]]),
    moves: again(seconds, [[0, [14, 6, -8, 72, 0]], [1, [14, 6, -6, 74, 0]], [2, [14, 7, -8, 70, 0]], [3, [16, 7, -10, 74, 0]]]),
    facing: [[0, [SIDE]]],
    leftFoot: again(seconds, treads(1, FRONT, [2.7, ...FRONT, 0.05]).map(([time, foot]) => [time, foot])),
    rightFoot: treads(-1, BACK),
    ...batting(again(seconds, Array.from({ length: 8 }, (_, i) => [i * 0.5, i])).map(([time, i]) => [time, READY[0], add(READY[1], [Math.cos((i * Math.PI) / 2) * 0.22, 0, Math.sin((i * Math.PI) / 2) * 0.22]), READY[2]])),
  }));
}
const swing = {
  loaded: [[-0.1, 1.42, -0.32], [0.45, 0.8, -0.1], [-0.9, 0, -0.4]],
  drops: [[-0.27, 1.22, 0], [-0.5, 0.1, -0.85], [-0.7, 0, 0.7]],
  meets: [[-0.24, 1.1, 0.4], [-0.8, -0.05, 0.58], [0.5, 0, 0.85]],
  past: [[0.12, 1.2, 0.42], [0.55, 0.05, 0.8], [0.9, 0.1, -0.2]],
  over: [[0.24, 1.5, 0.12], [0.3, 0.25, -0.9], [0.5, 0.2, -0.8]],
};
{
  // Steps into it, meets the ball at 1 second, and stays there with a hand over the eyes to see where it goes.
  const seconds = 3.6;
  make("baseball-hit", { part: "whole", seconds, next: "baseball-idle", blend: 0.25, gun: NO_GUN }, acting({
    place: [[0, [0, 0.77, -0.05]], [0.55, [0, 0.76, -0.14]], [0.85, [-0.02, 0.74, 0]], [1, [-0.02, 0.75, 0.08]], [1.3, [0, 0.77, 0.14]], [2.6, [0, 0.81, 0.12]], [seconds, [0, 0.77, -0.05]]],
    moves: [[0, [14, 6, -8, 72, 0]], [0.55, [14, 6, -8, 78, 0]], [0.85, [12, 6, 2, 60, 0]], [1, [8, 5, 10, 14, 0]], [1.3, [-2, -4, -6, -20, 0]], [1.6, [-4, -5, -20, -26, 0]], [2.6, [-4, -5, -18, -30, 0]], [seconds, [14, 6, -8, 72, 0]]],
    facing: [[0, [SIDE]], [0.55, [SIDE - 14]], [0.85, [-52]], [1, [-20]], [1.3, [26]], [2.6, [24]], [seconds, [SIDE]]],
    leftFoot: treads(1, FRONT, [0.82, 0.04, 0.46, -40, 0.12], [2.9, 0.12, 0.3, 0], [3.5, ...FRONT]),
    rightFoot: [[0, treads(-1, BACK)[0][1]], [0.8, { ...step(-0.02, -0.32, 0, 0, -80), knee: [-0.8, 0, 0.6] }], [1.05, { ...step(-0.04, -0.3, 0.07, 42, -20), knee: [-0.2, 0, 1] }], [1.3, { ...step(-0.06, -0.28, 0.09, 48, 10), knee: [0, 0, 1] }], [2.6, { ...step(-0.06, -0.28, 0.09, 48, 10), knee: [0, 0, 1] }], [3, { ...step(-0.04, -0.3, 0.05, 20, -40), knee: [-0.5, 0, 0.8] }], [3.3, treads(-1, BACK)[0][1]]],
    ...batting([[0, ...READY], [0.55, ...swing.loaded], [0.85, ...swing.drops], [1, ...swing.meets], [1.14, ...swing.past], [1.35, ...swing.over], [2.6, ...swing.over], [3.1, ...swing.loaded], [seconds, ...READY]]),
  }));
}
{
  // Too late and too hard: it spins around after the bat, catches itself, looks back at the ball, and hits the ground with the bat at 3 seconds.
  const seconds = 4.4;
  const low = [[-0.06, 0.88, 0.5], [-0.25, -0.75, 0.6], [0.6, -0.3, 0.7]];
  const lifted = [[-0.1, 1.45, 0.3], [-0.1, 0.9, 0.35], [0.4, -0.2, 0.9]];
  make("baseball-miss", { part: "whole", seconds, next: "baseball-idle", blend: 0.25, gun: NO_GUN }, acting({
    place: [[0, [0, 0.77, -0.05]], [0.6, [0, 0.76, -0.15]], [0.95, [-0.02, 0.72, 0.04]], [1.15, [0.02, 0.72, 0.16]], [1.4, [0.1, 0.71, 0.16]], [1.75, [0.06, 0.78, 0.1]], [2.7, [0, 0.82, 0.05]], [3, [0, 0.74, 0.04]], [3.5, [0, 0.81, 0.02]], [seconds, [0, 0.77, -0.05]]],
    moves: [[0, [14, 6, -8, 72, 0]], [0.6, [14, 6, -8, 78, 0]], [0.95, [18, 8, 0, 30, 0]], [1.15, [16, 8, 8, 0, 10]], [1.4, [14, 10, 4, -10, 16]], [1.75, [4, 4, 4, 30, 0]], [2.3, [0, 1, 0, 60, 0]], [2.7, [-6, -4, -20, 0, 0]], [3, [30, 14, 14, 0, 0]], [3.5, [8, 10, 26, 0, 0]], [seconds, [14, 6, -8, 72, 0]]],
    facing: [[0, [SIDE]], [0.6, [SIDE - 16]], [0.9, [-50]], [1.1, [20]], [1.4, [86]], [1.8, [96]], [2.35, [92]], [2.7, [0]], [3.5, [0]], [seconds, [SIDE]]],
    leftFoot: treads(1, FRONT, [0.88, 0.04, 0.46, -40, 0.12], [1.7, 0, 0.34, 80], [2.7, 0.16, 0.1, 0], [4.2, ...FRONT]),
    rightFoot: treads(-1, BACK, [1.35, 0.26, 0.3, 60, 0.12], [2.05, 0.2, -0.1, 90], [2.5, -0.16, 0, -8], [3.9, ...BACK]),
    ...batting([[0, ...READY], [0.6, ...swing.loaded], [0.9, ...swing.drops], [1.04, ...swing.meets], [1.16, ...swing.past], [1.4, [0.3, 1.25, -0.02], [0.35, 0.15, -0.95], [-0.4, 0, -0.9]], [1.8, [0.3, 1.02, 0.08], [0.7, -0.4, -0.4], [0.3, -0.3, -0.9]], [2.35, [0.28, 1, 0.12], [0.6, -0.55, 0.3], [0.5, -0.3, -0.7]], [2.7, ...lifted], [2.98, ...low], [3.15, [-0.06, 0.95, 0.48], [-0.25, -0.6, 0.7], [0.6, -0.3, 0.7]], [3.3, ...low], [3.5, ...low], [3.95, [-0.2, 1.2, 0.1], [-0.2, 0.9, 0.2], [-0.6, 0, 0.7]], [seconds, ...READY]]),
  }));
}

// -- Basketball --------------------------------------------------------------

/** The palm on top of the ball. */
const onBall = { at: [-0.01, 0.15, -0.08], fingers: [0.1, -0.12, 1], palm: [0, -1, 0], elbow: [-0.9, -0.5, -0.8], fist: 12 };
{
  // The knees go along with the hand. It meets the ball on its way up, and pushes it down again.
  const seconds = LOOPS.bounce;
  const path = PATHS["basketball-bounce"].basketball;
  const pushes = handOn(path, onBall)(0.11);
  make("basketball-bounce", { part: "whole", seconds, repeats: true, blend: 0.25, gun: NO_GUN }, acting({
    place: again(seconds, [[0, [0, 0.76, 0]], [0.14, [0, 0.73, 0.01]], [0.36, [0, 0.74, 0.01]], [0.6, [0, 0.765, 0]]]),
    moves: again(seconds, [[0, [16, 8, -10, 0, 0]], [0.14, [19, 9, -10, 0, -2]], [0.36, [18, 9, -14, 6, -2]], [0.6, [16, 8, -12, 4, 0]]]),
    leftFoot: [[0, { ...step(0.17, 0.12, 0, 0, 10), knee: [0.2, 0, 1] }]], rightFoot: [[0, { ...step(-0.18, -0.14, 0, 0, -12), knee: [-0.2, 0, 1] }]],
    leftHand: [[0, (time) => ({ at: [0.32, 1.14 + wave(time / seconds) * 0.015, 0.26], fingers: [-0.3, 0.2, 0.9], palm: [-0.3, -0.9, 0.2], elbow: [1, -0.6, -0.4], fist: 12 })]],
    rightHand: again(seconds, [[0, handOn(path, onBall)(0)], [0.11, pushes], [0.2, { ...pushes, at: add(pushes.at, [0, -0.05, 0.01]), fingers: [0.1, -0.35, 0.9] }], [0.44, { ...pushes, at: add(pushes.at, [0, -0.06, 0]) }], [0.58, handOn(path, onBall)(0.58)]]),
  }));
}
{
  // Down into the knees with the ball, up on the toes, and over the forehead: it is gone at 1.05 seconds. The hand stays up there until it knows.
  const seconds = 3.4;
  const low = (m) => ({ at: [m * 0.15, 1.12, 0.24], fingers: [-m * 0.15, 0.25, 1], palm: [-m, 0.1, 0.1], elbow: [m * 0.8, -1, -0.3], fist: 10 });
  const high = { at: [-0.12, 1.7, 0.22], fingers: [0.1, 0.8, -0.35], palm: [0.1, 0.5, 0.9], elbow: [-0.4, -0.3, 1], fist: 8 };
  const aside = { at: [0.07, 1.7, 0.26], fingers: [-0.2, 0.95, 0.2], palm: [-1, 0, 0], elbow: [0.9, -0.5, 0.5], fist: 8 };
  const let_ = { at: [-0.14, 1.84, 0.24], fingers: [0, 0.4, 1], palm: [0, -1, 0.4], elbow: [-0.5, -0.4, 0.8], fist: 10 };
  const both = (m, y) => ({ at: [m * 0.42, y, 0.12], fingers: [m * 0.2, 1, 0], palm: [-m, 0, 0.2], elbow: [m, -0.4, 0], fist: 78 });
  const tips = (m) => ({ ...step(m * 0.13, m * 0.04, 0.2, 48, m * 6), knee: [m * 0.1, 0, 1] });
  const on = (m) => ({ ...step(m * 0.13, m * 0.04, 0, 0, m * 6), knee: [m * 0.1, 0, 1], toes: 0 });
  const foot = (m) => [[0, on(m)], [0.78, on(m)], [1.02, tips(m)], [1.22, tips(m)], [1.36, on(m)], [seconds, on(m)]];
  make("basketball-shoot", { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] }, acting({
    place: [[0, [0, 0.82, 0]], [0.55, [0, 0.68, -0.02]], [0.8, [0, 0.82, 0.02]], [1.03, [0, 1, 0.04]], [1.2, [0, 0.98, 0.05]], [1.4, [0, 0.76, 0.04]], [1.7, [0, 0.83, 0.03]], [2.1, [0, 0.83, 0.03]], [2.4, [0, 0.79, 0.02]], [2.6, [0, 0.84, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, [3, 4, -8, 0, 0]], [0.55, [18, 8, -26, 0, 0]], [0.8, [4, 0, -22, 0, 0]], [1.03, [0, -4, -18, 0, 0]], [1.4, [6, 2, -22, 0, 0]], [2.05, [2, 1, -20, 0, 0]], [2.4, [8, 8, 0, 0, 0]], [2.65, [-4, -4, -16, 0, 0]], [seconds, STANDS]],
    leftFoot: foot(1), rightFoot: foot(-1),
    leftHand: [[0, low(1)], [0.55, { ...low(1), at: [0.15, 1.08, 0.26] }], [0.88, aside], [1.05, { ...aside, at: [0.14, 1.72, 0.24] }], [1.5, { ...aside, at: [0.24, 1.4, 0.26] }], [2.1, { ...aside, at: [0.24, 1.35, 0.26] }], [2.4, both(1, 1.3)], [2.65, both(1, 1.55)], [2.85, both(1, 1.5)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, low(-1)], [0.55, { ...low(-1), at: [-0.15, 1.08, 0.26] }], [0.88, high], [1.06, let_], [1.9, let_], [2.4, both(-1, 1.3)], [2.65, both(-1, 1.55)], [2.85, both(-1, 1.5)], [seconds, LOOSE.rightHand]],
  }));
}

// -- Damn it -------------------------------------------------------------------

{
  // The fist goes up and comes down across the body at 0.62 seconds, and the head turns away from it all.
  const seconds = 2.2;
  const up = { at: [-0.27, 1.5, 0.2], fingers: [0.2, 0.9, 0.3], palm: [0.9, 0, 0.2], elbow: [-1, -0.7, 0], fist: 78 };
  const down = { at: [0.06, 1.06, 0.33], fingers: [0.8, -0.35, 0.5], palm: [0.1, 0.1, -1], elbow: [-1, -0.2, -0.2], fist: 78 };
  const hand = track([0, LOOSE.rightHand], [0.4, up], [0.48, up], [0.62, down], [0.8, { ...down, at: add(down.at, [0, 0.03, 0]) }], [1.5, down], [seconds, LOOSE.rightHand]);
  const fist = track([0, { fist: [25] }], [0.3, { fist: [78] }], [1.6, { fist: [78] }], [seconds, { fist: [25] }]);
  const moves = track([0, { v: STANDS }], [0.4, { v: [0, -3, -10, -8, 0] }], [0.62, { v: [0, 11, 18, 8, 0] }], [0.95, { v: [0, 8, 14, 34, 4] }], [1.5, { v: [0, 6, 16, 30, 4] }], [seconds, { v: STANDS }]);
  make("damn-it", { part: "torso", seconds, blend: 0.2, gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => {
    const { hips, ...rest } = trunk(moves(time).v);
    return { ...rest, leftHand: LOOSE.leftHand, rightHand: { ...hand(time), fist: fist(time).fist } };
  });
}
