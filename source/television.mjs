// Watching TV on a chair or a couch, whose seat is that of "sit". The remote is in the right hand, and the screen is ahead.
import { add, make, keys, wave, world } from "./rig.mjs";
import { acting, again, LOOSE, treads } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const SEAT = [0, 0.555, -0.46];
/** Leans back with the knees apart. All of these begin and end like that. */
const LAZY = [-15, 5, 8, 0, 0];
const FEET = { leftFoot: [0.2, 0.1, 14], rightFoot: [-0.19, 0.03, -14] };
const KNEE = [0.35, 0.7, 1];
const planted = (m, [x, z, yaw]) => ({ at: [x, 0.095, z], turn: [0, yaw], knee: [m * KNEE[0], KNEE[1], KNEE[2]], toes: 0 });
const [LEFT, RIGHT] = [planted(1, FEET.leftFoot), planted(-1, FEET.rightFoot)];
const lap = (m, up = 0) => world({ at: [m * 0.2, 0.67 + up, -0.12], fingers: [-m * 0.35, -0.12, 0.95], palm: [0, -1, -0.12], elbow: [m, 0, -0.6], fist: m > 0 ? 12 : 48 });
const REMOTE = lap(-1);
const REST = lap(1);
const points = (up = 0) => ({ at: [-0.17, 1.24 + up, 0.4], fingers: [0.1, 0.02 - up, 1], palm: [0.5, -0.85, 0], elbow: [-0.8, -1, -0.2], fist: 46 });
const tv = (name, seconds, { moves, left = [], right = [], place = [], more = null }) => make(name, { part: "whole", seconds, next: "watch-tv", blend: 0.35, gun: NO_GUN }, acting({
  place: [[0, SEAT], ...place, [seconds, SEAT]], moves: [[0, LAZY], ...moves, [seconds, LAZY]], more,
  leftFoot: [[0, LEFT]], rightFoot: [[0, RIGHT]],
  leftHand: [[0, REST], ...left, [seconds, REST]], rightHand: [[0, REMOTE], ...right, [seconds, REMOTE]],
}));

{
  // Sinks into it, a foot taps, the head goes over to a hand for a while, and it scratches its belly.
  const seconds = 11;
  const cheek = { at: [0.155, 1.43, 0.1], fingers: [-0.25, 0.95, -0.1], palm: [-0.9, 0, -0.3], elbow: [0.8, -1, 0.3], fist: 55 };
  const belly = (x) => ({ at: [0.1 + x, 1.1, 0.19], fingers: [-0.9, -0.2, 0.15], palm: [0, -0.1, -1], elbow: [1, -0.5, 0], fist: 25 });
  const taps = keys([0, [0]], [6.6, [0]], [6.8, [1]], [9.4, [1]], [9.6, [0]], [seconds, [0]]);
  make("watch-tv", { part: "whole", seconds, repeats: true, blend: 0.5, gun: NO_GUN }, acting({
    place: again(seconds, [[0, SEAT], [2.6, add(SEAT, [0.02, 0, 0.02])], [6, add(SEAT, [0.02, 0, 0.02])], [7, SEAT]]),
    moves: again(seconds, [[0, LAZY], [1.6, [-15, 6, 9, 4, 0]], [2.6, [-14, 7, 12, 4, -9]], [4.4, [-14, 7, 10, 2, -10]], [5.6, [-14, 8, 13, 5, -9]], [6.5, [-16, 4, 4, 0, 0]], [7.8, [-16, 5, 8, -3, 3]], [9.4, [-15, 6, 10, 2, 3]]]),
    more: (time, pose) => ({ chest: add(pose.chest, [wave((time * 3) / seconds) * -0.9, 0, 0]) }),
    leftFoot: [[0, LEFT]],
    rightFoot: [[0, (time) => ({ ...RIGHT, turn: [-14 * taps(time)[0] * Math.max(0, wave(time * 2)), RIGHT.turn[1]], toes: 0 })]],
    leftHand: again(seconds, [[0, REST], [1.6, REST], [2.6, cheek], [5.7, cheek], [6.6, belly(0)], [6.9, belly(0.05)], [7.2, belly(0)], [7.5, belly(0.05)], [7.8, belly(0)], [8.8, REST]]),
    rightHand: [[0, REMOTE]],
  }));
}
{
  // Sits down, fetches the remote from beside it at 1.9 seconds, needs a second push at 3.4, and leans back.
  const seconds = 4.8;
  const beside = world({ at: [-0.36, 0.52, -0.32], fingers: [-0.1, -0.55, 0.8], palm: [0.1, -0.8, -0.5], elbow: [-1, 0.2, -0.4], fist: 20 });
  const down = world({ at: [0.24, 0.62, -0.28], fingers: [0.1, -0.4, 0.9], palm: [0, -1, -0.3], elbow: [1, 0, -0.5], fist: 5 });
  make("turn-on-tv", { part: "whole", seconds, next: "watch-tv", blend: 0.25, gun: NO_GUN }, acting({
    place: [[0, [0, 0.84, 0]], [0.45, [0, 0.74, -0.14]], [1, [0, 0.57, -0.41]], [1.15, [0, 0.545, -0.43]], [1.4, [0, 0.555, -0.43]], [4, [0, 0.555, -0.43]], [seconds, SEAT]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.55, [26, 10, -16, 0, 0]], [1, [18, 8, -12, 0, 0]], [1.4, [2, 6, 4, -20, 0]], [1.85, [6, 8, 10, -44, 7]], [2.3, [3, 6, 0, 0, 0]], [2.6, [5, 6, -4, 0, 0]], [3, [4, 6, 14, -14, 0]], [3.3, [9, 7, -6, 0, 0]], [3.6, [5, 6, -4, 0, 0]], [seconds, LAZY]],
    leftFoot: [...treads(1, [0.13, -0.05], [0.3, ...FEET.leftFoot]).slice(0, -1), [0.3, LEFT]], rightFoot: [...treads(-1, [-0.13, -0.05], [0.5, ...FEET.rightFoot]).slice(0, -1), [0.5, RIGHT]],
    leftHand: [[0, LOOSE.leftHand], [0.4, LOOSE.leftHand], [1, down], [1.6, down], [2.4, REST]],
    rightHand: [[0, LOOSE.rightHand], [0.6, LOOSE.rightHand], [1.3, { ...beside, at: add(beside.at, [0, 0.08, 0]) }], [1.8, beside], [1.95, { ...beside, fist: 48 }], [2.4, points()], [2.55, points(-0.03)], [2.7, points()], [3, { ...points(-0.08), at: [-0.12, 1.18, 0.28] }], [3.3, points(0.02)], [3.42, points(-0.03)], [3.55, points()], [3.9, points()], [seconds, REMOTE]],
  }));
}
{
  // Points at the screen, pushes at 0.9 seconds, waits for it to go dark, and lays the remote down beside it.
  const beside = world({ at: [-0.36, 0.53, -0.3], fingers: [-0.1, -0.5, 0.85], palm: [0.1, -0.8, -0.5], elbow: [-1, 0.2, -0.4], fist: 45 });
  const seconds = 3.4;
  make("turn-off-tv", { part: "whole", seconds, next: "sit", blend: 0.35, gun: NO_GUN }, acting({
    place: [[0, SEAT], [0.7, add(SEAT, [0, 0, 0.03])], [seconds, [0, 0.56, -0.42]]],
    moves: [[0, LAZY], [0.7, [-4, 6, -2, 0, 0]], [0.9, [-2, 6, 0, 0, 0]], [1.5, [-6, 6, 4, 0, 0]], [2.1, [2, 8, 12, -40, 6]], [2.6, [-2, 5, -8, 0, 0]], [seconds, [-6, 5, 0, 0, 0]]],
    leftFoot: [[0, LEFT]], rightFoot: [[0, RIGHT]], leftHand: [[0, REST]],
    rightHand: [[0, REMOTE], [0.7, points(0.02)], [0.9, points(-0.03)], [1.02, points()], [1.4, points()], [2.05, beside], [2.2, { ...beside, fist: 5 }], [seconds, { ...lap(-1), fist: 12 }]],
  }));
}
{
  // Bursts out, rocks forward with a slap on the knee at 1.3 seconds, points at the screen, and wipes an eye.
  const seconds = 5.4;
  const strong = keys([0.15, [0]], [0.45, [1]], [3.6, [0.9]], [4.8, [0]]);
  const slap = world({ at: [0.2, 0.69, -0.02], fingers: [-0.2, -0.3, 0.95], palm: [0, -1, -0.2], elbow: [1, 0, -0.5], fist: 3 });
  const high = { ...slap, at: [0.3, 0.98, 0.04] };
  const at = { at: [0.2, 1.4, 0.4], fingers: [0, 0, 1], palm: [-0.6, -0.8, 0], elbow: [0.8, -1, 0], fist: "point" };
  const eye = { at: [0.12, 1.5, 0.19], fingers: [-0.75, 0.65, -0.05], palm: [-0.2, -0.2, -1], elbow: [0.9, -0.6, 0.1], fist: 45 };
  tv("laugh-at-tv", seconds, {
    moves: [[0.2, [-12, 8, 12, 0, 0]], [0.5, [-24, -2, -14, 0, 0]], [1, [-23, -2, -12, 6, 0]], [1.35, [14, 13, 4, 0, 0]], [2, [16, 13, 8, 0, 0]], [2.5, [-8, 4, -6, 16, 0]], [3.2, [-10, 4, -8, -10, 0]], [3.8, [-13, 6, 12, 0, 0]], [4.5, [-14, 5, 6, 0, 0]]],
    more: (time, pose) => {
      const ha = strong(time)[0] * wave(time * 4.5);
      return { spine: add(pose.spine, [ha * 1.8, 0, 0]), head: add(pose.head, [ha * 2, 0, 0]), leftShoulder: [0, 0, ha * 3], rightShoulder: [0, 0, -ha * 3] };
    },
    left: [[0.8, REST], [1.12, high], [1.3, slap], [1.5, high], [1.68, slap], [1.95, slap], [2.4, at], [3.1, at], [3.6, eye], [4.1, eye]],
  });
}
{
  // Sits up as it happens, both arms fly out at the screen at 0.8 seconds, they stay there for a disbelieving look around, and slap down on the thighs.
  const seconds = 4.4;
  const out = (m, up = 0) => ({ at: [m * 0.36, 1.3 + up, 0.34], fingers: [m * 0.45, 0.25, 0.85], palm: [-m * 0.15, 1, -0.1], elbow: [m * 0.5, -1, -0.2], fist: m > 0 ? 4 : 40 });
  const near = (m) => ({ at: [m * 0.2, 1.14, 0.26], fingers: [-m * 0.1, 0.1, 1], palm: [-m * 0.6, -0.6, 0], elbow: [m, -0.8, -0.3], fist: m > 0 ? 20 : 48 });
  tv("oh-come-on-tv", seconds, {
    place: [[0.5, add(SEAT, [0, 0, 0.04])], [3, add(SEAT, [0, 0, 0.04])]],
    moves: [[0.5, [10, 9, -12, 0, 0]], [0.8, [2, 2, -20, 0, 0]], [1.4, [3, 3, -16, 0, 6]], [1.8, [3, 3, -8, 34, 0]], [2.3, [3, 3, -8, 36, 0]], [2.7, [5, 5, -10, 0, 0]], [3.05, [-10, 6, -26, 0, 0]], [3.6, [-16, 6, 14, 10, 0]], [3.9, [-16, 6, 14, -10, 0]]],
    left: [[0.45, near(1)], [0.8, out(1)], [1.1, out(1, -0.02)], [1.3, out(1, 0.03)], [2.6, out(1)], [2.95, lap(1)]],
    right: [[0.45, near(-1)], [0.8, out(-1)], [1.1, out(-1, -0.02)], [1.3, out(-1, 0.03)], [2.6, out(-1)], [2.95, lap(-1)]],
  });
}
{
  // Forward to the edge, shakes a fist, jabs the remote at the screen, slams the armrest at 2.9 seconds, and falls back with crossed arms.
  const seconds = 6;
  const fist = (up) => ({ at: [0.24, 1.4 + up, 0.32], fingers: [-0.3, 0.8, 0.3], palm: [-0.7, -0.1, -0.5], elbow: [0.9, -0.9, 0], fist: 78 });
  const arm = (up, by = 78) => world({ at: [0.4, 0.66 + up, -0.2], fingers: [0, -0.1, 1], palm: [-1, 0, 0], elbow: [1, 0.2, -0.6], fist: by });
  const folds = (m) => ({ at: [-m * 0.07, 1.17 + m * 0.025, 0.21 + m * 0.02], fingers: [-m, 0.1, -0.1], palm: [0, 0, -1], elbow: [m, -0.8, 0.2], fist: 35 });
  tv("angry-at-tv", seconds, {
    place: [[0.5, add(SEAT, [0, 0.01, 0.1])], [3.2, add(SEAT, [0, 0.01, 0.1])], [3.7, add(SEAT, [0, 0, 0.01])]],
    moves: [[0.5, [20, 8, -20, 0, 0]], [1.3, [22, 9, -24, 0, 3]], [1.7, [24, 10, -22, 6, 0]], [2.4, [24, 10, -24, -4, 0]], [2.65, [16, 6, -20, 0, 0]], [2.9, [26, 12, -18, 10, 0]], [3.2, [22, 10, -18, 0, 0]], [3.7, [-17, 4, 4, 0, 0]], [4.3, [-15, 7, 14, -26, 0]], [4.8, [-15, 7, 14, -28, 0]], [5.3, [-15, 6, 4, 0, 0]]],
    left: [[0.45, fist(0)], ...[0.6, 0.75, 0.9, 1.05, 1.2, 1.35].map((time, i) => [time, fist(i % 2 ? 0 : 0.07)]), [1.7, arm(0.12)], [2.3, arm(0.12)], [2.65, arm(0.42)], [2.9, arm(0)], [3.15, arm(0)], [3.8, folds(1)], [5.2, folds(1)]],
    right: [[1.1, REMOTE], [1.55, points(0.02)], [1.72, { ...points(0.06), at: [-0.15, 1.3, 0.28] }], [1.85, points(0.02)], [2.05, { ...points(0.06), at: [-0.15, 1.3, 0.28] }], [2.18, points(0.02)], [2.6, points(0)], [3.1, REMOTE], [3.35, REMOTE], [3.8, folds(-1)], [5.2, folds(-1)]],
  });
}
