// Having to go, and what comes of it with and without a toilet. The toilet is that of seats.mjs, and the feet begin where "sit-down" does.
import { add, animations, keys, make, step, wave, world } from "./rig.mjs";
import { acting, again, gunUntil, landing, LOOSE, treads } from "./together.mjs";
import "./seats.mjs";

const NO_GUN = [[0, "side"]];
const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
const HOME = { leftFoot: [0.13, -0.05], rightFoot: [-0.13, -0.05] };
/** Hands pressed together in front of the hips, one over the other. */
const presses = (m, up = 0) => ({ at: [m * 0.07, 0.93 + up, 0.17 + (m > 0 ? 0.025 : 0)], fingers: [-m * 0.6, -0.75, 0.05], palm: [0, 0, -1], elbow: [m, -0.2, -0.3], fist: 20 });
/** Feet close together, with the knees against each other. */
const pigeon = (m, z = -0.02, lift = 0) => ({ ...step(m * 0.07, z, lift, lift * 90, -m * 14), knee: [-m * 0.35, 0, 1], toes: lift * -60 });

{
  // Steps from one foot to the other, bends over it, crosses the legs, and looks for a way out of this.
  const seconds = 6;
  const beats = 10;
  const beat = seconds / beats;
  /** Trots on the spot except while the legs are crossed. */
  const trots = keys([0, [1]], [2.9, [1]], [3.2, [0]], [4.7, [0]], [5, [1]], [seconds, [1]]);
  const foot = (m) => (time) => {
    const [by] = trots(time);
    const lift = Math.max(0, wave(time / beat / 2, m > 0 ? 0 : 0.5)) * 0.11 * by;
    const crossed = 1 - by;
    const at = pigeon(m, -0.02, lift);
    return { ...at, at: add(at.at, m > 0 ? [-0.12 * crossed, 0, 0.11 * crossed] : [0, 0, -0.03 * crossed]), knee: [-m * (0.35 - 0.2 * crossed), 0, 1] };
  };
  const moves = keys(...again(seconds, [[0, [14, 9, 4, 0, 0]], [0.9, [16, 10, -6, 34, 0]], [1.7, [14, 9, -6, -36, 0]], [2.5, [18, 11, 8, 0, 0]], [3.3, [27, 16, 6, 0, 0]], [4, [30, 17, -14, 10, 4]], [4.6, [27, 16, 8, 0, -4]], [5.2, [8, 4, -18, 0, 0]]]));
  make("need-to-pee", { part: "whole", seconds, repeats: true, blend: 0.3, gun: NO_GUN }, acting({
    place: (time) => {
      const [by] = trots(time);
      const sway = wave(time / beat / 2) * 0.035 * by;
      return [sway * -1, 0.79 + Math.abs(wave(time / beat / 2)) * 0.02 * by - 0.03 * (1 - by), -0.05];
    },
    moves: (time) => add(moves(time), [0, 0, 0, 0, wave(time / beat / 2) * 5 * trots(time)[0]]),
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]],
    leftHand: [[0, presses(1)]], rightHand: [[0, presses(-1)]],
  }));
}
{
  // Feet apart, a look over each shoulder, a long breath out with the head back, a look down, a shake, and a hop to put everything in order.
  const seconds = 8;
  const low = (m, up = 0) => ({ at: [m * 0.06, 0.95 + up, 0.19 + (m > 0 ? 0.02 : 0)], fingers: [-m * 0.65, -0.6, 0.35], palm: [-m * 0.2, 0.1, -1], elbow: [m, -0.3, -0.4], fist: 48 });
  const hand = (m) => [[0, m > 0 ? LOOSE.leftHand : LOOSE.rightHand], [0.7, low(m)], [0.95, low(m, 0.03)], [1.2, low(m)], [5.6, low(m)], ...[5.75, 5.9, 6.05, 6.2].map((time, i) => [time, low(m, i % 2 ? 0 : 0.025)]), [6.6, low(m)], [6.85, low(m, 0.06)], [7.2, low(m, 0.04)], [seconds, m > 0 ? LOOSE.leftHand : LOOSE.rightHand]];
  make("pee-standing", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, acting({
    place: [[0, UP], [0.8, [0, 0.81, 0.02]], [1.6, [0, 0.81, 0.05]], [5.5, [0.015, 0.81, 0.05]], [6.4, [0, 0.8, 0.02]], [6.7, [0, 0.77, 0]], [6.87, [0, 0.84, 0]], [7.05, [0, 0.8, 0]], [seconds, UP]],
    moves: [[0, STANDS], [0.4, [2, 4, 4, 40, 0]], [0.9, [2, 5, 18, -10, 0]], [1.3, [-3, 1, 4, -44, 0]], [1.7, [-6, -2, 6, 0, 0]], [2.4, [-9, -5, -30, 0, 3]], [3.8, [-9, -4, -26, 8, -3]], [4.3, [-6, -1, 20, 0, 0]], [5, [-7, -2, -4, 28, 0]], [5.6, [-3, 3, 22, 0, 0]], [6.3, [-1, 4, 20, 0, 0]], [6.7, [8, 6, 14, 0, 0]], [6.9, [-2, 0, 4, 0, 0]], [7.3, [1, 2, -4, -14, 0]], [seconds, STANDS]],
    leftFoot: treads(1, HOME.leftFoot, [0.45, 0.21, 0, 16], [7.8, ...HOME.leftFoot]), rightFoot: treads(-1, HOME.rightFoot, [0.75, -0.21, 0, -16], [7.5, ...HOME.rightFoot]),
    leftHand: hand(1), rightHand: hand(-1),
  }));
}
{
  // Knees together, fumbles at the waist while it hops backwards, jumps, lands on the seat at 1.45 seconds and bounces, and then the head goes back.
  const seconds = 4.6;
  const waist = (m, up = 0) => ({ at: [m * 0.15, 0.98 + up, 0.13], fingers: [-m * 0.7, -0.35, 0.3], palm: [-m * 0.3, 0, -1], elbow: [m, -0.2, -0.5], fist: 45 });
  const thigh = (m) => world({ at: [m * 0.16, 0.64, -0.1], fingers: [-m * 0.2, -0.25, 1], palm: [0, -1, -0.2], elbow: [m, 0.1, -0.5], fist: 8 });
  const flung = (m) => ({ at: [m * 0.42, 1.3, 0.14], fingers: [m * 0.7, 0.4, 0.5], palm: [0, -1, 0.2], elbow: [m * 0.6, -0.9, -0.4], fist: 8 });
  const hand = (m) => [[0, m > 0 ? LOOSE.leftHand : LOOSE.rightHand], [0.2, presses(m)], [0.45, waist(m)], ...[0.6, 0.75, 0.9].map((time, i) => [time, waist(m, i % 2 ? 0 : 0.035)]), [1.2, flung(m)], [1.45, flung(m)], [1.75, thigh(m)], [3.4, thigh(m)]];
  const lands = (m) => ({ ...step(m * 0.15, 0.02, 0, 0, -m * 10), knee: [-m * 0.05, 0.6, 1] });
  const air = (m) => ({ ...step(m * 0.11, 0.05, 0.2, 18, -m * 8), knee: [-m * 0.1, 0.3, 1] });
  const foot = (m) => {
    const [near, on] = [pigeon(m), (lift) => pigeon(m, -0.02, lift)];
    const trots = m > 0 ? [[0.3, near], [0.42, on(0.1)], [0.54, near], [0.8, near]] : [[0.12, on(0.08)], [0.26, near], [0.54, near], [0.66, on(0.1)], [0.8, near]];
    return [[0, { ...step(m * 0.13, -0.05, 0, 0, m * 6), knee: [0, 0, 1] }], ...trots, [1.1, near], [1.3, air(m)], [1.5, lands(m)], [1.62, { ...lands(m), at: add(lands(m).at, [0, 0.05, 0.03]) }], [1.75, lands(m)], [seconds, lands(m)]];
  };
  const rush = acting({
    place: [[0, UP], [0.2, [0.02, 0.8, -0.04]], [0.5, [-0.03, 0.79, -0.05]], [0.8, [0.02, 0.8, -0.07]], [1.05, [0, 0.72, -0.1]], [1.27, [0, 0.88, -0.27]], [1.45, [0, 0.555, -0.41]], [1.6, [0, 0.6, -0.42]], [1.75, [0, 0.555, -0.42]], [seconds, [0, 0.56, -0.42]]],
    moves: [[0, STANDS], [0.2, [16, 10, -8, 0, 0]], [0.45, [20, 12, 10, 40, 4]], [0.75, [22, 13, 14, -20, -4]], [1.05, [34, 16, 0, 30, 0]], [1.27, [8, 6, -10, 0, 0]], [1.45, [18, 14, 14, 0, 0]], [1.6, [6, 6, -8, 0, 0]], [2, [16, 12, 10, 0, 0]], [2.5, [-4, -3, -30, 0, 0]], [3.4, [-3, -1, -24, 0, 3]], [4, [12, 10, 4, 0, 0]], [seconds, [16, 13, -12, 0, 0]]],
    leftFoot: foot(1), rightFoot: foot(-1), leftHand: hand(1), rightHand: hand(-1),
  });
  make("rush-onto-toilet", { part: "whole", seconds, next: "toilet-sit", blend: 0.25, gun: NO_GUN }, landing(rush, 3.4, seconds, animations["toilet-sit"].poseAt(0)));
}
{
  // Too late: it goes stiff at 1 second, looks down, covers it with both hands, looks whether anybody saw it, and shuffles there with its face in one hand.
  const seconds = 8.4;
  const stiff = (m) => ({ at: [m * 0.33, 1.02, 0.06], fingers: [m * 0.5, -0.75, 0.3], palm: [0, -0.4, -1], elbow: [m * 0.7, 0, -1], fist: -15 });
  const face = { at: [-0.075, 1.48, 0.185], fingers: [0.25, 0.95, -0.05], palm: [0.2, 0, -1], elbow: [-0.7, -1, 0.3], fist: 6 };
  const near = (m, wide = 0.1) => ({ ...step(m * wide, -0.03, 0, 0, -m * 12), knee: [-m * 0.35, 0, 1] });
  const shoulders = keys([0, [0]], [0.8, [4]], [1.05, [14]], [2.2, [12]], [4, [10]], [7.4, [8]], [seconds, [0]]);
  const quakes = (time) => (time > 0.75 && time < 2.2 ? wave(time * 6) * 1.2 : 0);
  make("wet-self", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, acting({
    place: [[0, UP], [0.4, [0, 0.8, -0.04]], [0.9, [0, 0.78, -0.05]], [1.05, [0, 0.81, -0.02]], [2.2, [0, 0.8, -0.02]], [2.8, [0, 0.77, -0.05]], [5, [0.02, 0.77, -0.05]], [7.4, [-0.01, 0.78, -0.04]], [seconds, UP]],
    moves: [[0, STANDS], [0.4, [18, 11, 4, 0, 0]], [0.9, [22, 13, 6, 10, 0]], [1.05, [-2, -2, -16, 0, 0]], [1.9, [-1, -1, -14, 0, 0]], [2.4, [3, 6, 30, 0, 0]], [3.2, [6, 8, 32, 0, 0]], [3.6, [12, 9, 2, 48, 0]], [4.3, [12, 9, 2, 50, 0]], [4.65, [12, 9, 2, -48, 0]], [5.3, [12, 9, 2, -50, 0]], [5.9, [10, 12, 32, -6, 0]], [6.3, [10, 12, 32, 14, 0]], [6.6, [10, 12, 32, -14, 0]], [6.9, [10, 12, 32, 8, 0]], [7.4, [8, 9, 24, 0, 0]], [seconds, STANDS]],
    more: (time, pose) => ({ leftShoulder: [0, 0, shoulders(time)[0]], rightShoulder: [0, 0, -shoulders(time)[0]], hips: add(pose.hips, [0, 0, quakes(time) * 0.5]) }),
    leftFoot: [[0, { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1] }], [0.2, { ...near(1), at: add(near(1).at, [0.01, 0.04, 0]) }], [0.4, near(1)], [7.6, near(1)], [7.8, { ...near(1), at: add(near(1).at, [0.02, 0.04, 0]) }], [8, { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1] }]],
    rightFoot: [[0, { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1] }], [0.35, { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1] }], [0.5, { ...near(-1), at: add(near(-1).at, [-0.01, 0.04, 0]) }], [0.65, near(-1)], [7.95, near(-1)], [8.15, { ...near(-1), at: add(near(-1).at, [-0.02, 0.04, 0]) }], [8.35, { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1] }]],
    leftHand: [[0, LOOSE.leftHand], [0.35, presses(1)], [0.9, presses(1)], [1.1, stiff(1)], [2.3, stiff(1)], [2.9, presses(1)], [7.5, presses(1)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.35, presses(-1)], [0.9, presses(-1)], [1.1, stiff(-1)], [2.3, stiff(-1)], [2.9, presses(-1)], [5.3, presses(-1)], [5.8, face], [7.3, face], [seconds, LOOSE.rightHand]],
  }));
}
