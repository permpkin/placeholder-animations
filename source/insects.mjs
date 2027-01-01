// A mosquito that has to be caught, and flies that only have to go away.
import { keys, make, track, wave } from "./rig.mjs";
import { acting, gunUntil, LOOSE, treads } from "./together.mjs";

/** The gun in one hand, out of the way. */
const LOWERED = { at: [-0.24, 1.08, 0.02], along: [0.1, -0.85, 0.5], elbow: [-0.7, -1, -0.8] };
const STANDS = [0, 1, 0, 0, 0];
{
  // Slaps its neck at 0.8 seconds, follows it with the eyes, snatches at it, claps it dead at 3.55, and has a look at what is on the hands.
  const seconds = 6.4;
  const neck = { at: [0.15, 1.47, 0.03], fingers: [-0.4, 0.45, -0.8], palm: [-0.9, 0, 0.45], elbow: [1, -0.4, 0.5], fist: 8 };
  const drawn = { at: [0.34, 1.42, 0.24], fingers: [0.1, 0.9, 0.3], palm: [-0.9, 0, 0.2], elbow: [1, -0.7, 0], fist: 0 };
  const out = { at: [-0.22, 1.62, 0.36], fingers: [-0.1, 0.6, 0.8], palm: [0.3, -0.6, 0.7], elbow: [-1, -0.6, 0], fist: 5 };
  const caught = { ...out, at: [-0.08, 1.58, 0.36], fist: 75 };
  const peeks = { at: [-0.12, 1.36, 0.27], fingers: [0.5, 0.3, 0.8], palm: [0.6, 0.6, -0.5], elbow: [-1, -0.8, 0], fist: 70 };
  const apart = (m) => ({ at: [m * 0.3 + 0.05, 1.58, 0.32], fingers: [0, 0.7, 0.7], palm: [-m, 0, 0], elbow: [m, -0.6, 0], fist: "flat" });
  const claps = (m) => ({ at: [m * 0.035 + 0.05, 1.6, 0.36], fingers: [0, 0.7, 0.7], palm: [-m, 0, 0], elbow: [m, -0.6, 0], fist: "flat" });
  const shows = (m) => ({ at: [m * 0.09, 1.3, 0.28], fingers: [-m * 0.2, 0.45, 0.85], palm: [-m * 0.35, 0.8, -0.5], elbow: [m, -1, -0.1], fist: "open" });
  const wipes = (m, low = 0) => ({ at: [m * 0.2, 1.0 - low, 0.12], fingers: [0, -0.9, 0.3], palm: [-m, 0, -0.4], elbow: [m, 0, -0.7], fist: 5 });
  const look = [[0, STANDS], [0.35, [0, 1, 2, 26, -4]], [0.65, [0, 1, 0, 14, 8]], [0.8, [1, 3, 6, -8, -9]], [1.2, [0, 0, -14, 26, 0]], [1.45, [0, 0, -20, 4, 0]], [1.7, [0, -1, -8, -26, 0]], [1.95, [0, -1, -18, -14, 0]], [2.15, [8, 5, -14, -10, 0]], [2.6, [2, 5, 16, -8, 0]], [2.8, [0, 1, -8, 12, 0]], [3.05, [0, -1, -20, -10, 0]], [3.3, [-2, -3, -18, 6, 0]], [3.55, [9, 6, -10, 0, 0]], [3.9, [5, 5, 0, 0, 0]], [4.4, [3, 6, 20, 0, 0]], [4.9, [3, 6, 18, 0, 6]], [5.4, [1, 3, 2, 14, 0]], [seconds, STANDS]];
  make("swat-mosquito", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, acting({
    place: [[0, [0, 0.84, 0]], [0.8, [-0.02, 0.82, 0]], [1.9, [0, 0.83, -0.03]], [2.15, [0, 0.8, 0.07]], [2.6, [0, 0.83, 0.02]], [3.25, [0, 0.84, -0.03]], [3.55, [0, 0.8, 0.07]], [4.4, [0.02, 0.83, 0.02]], [seconds, [0, 0.84, 0]]],
    moves: look,
    leftFoot: treads(1, [0.13, -0.05], [2.15, 0.15, 0.12], [5.6, 0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05]),
    leftHand: [[0, LOOSE.leftHand], [0.5, drawn], [0.68, drawn], [0.8, neck], [1.1, neck], [1.7, LOOSE.leftHand], [2.7, LOOSE.leftHand], [3.2, apart(1)], [3.42, apart(1)], [3.55, claps(1)], [3.95, claps(1)], [4.35, shows(1)], [4.95, shows(1)], [5.35, wipes(1)], [5.6, wipes(1, 0.1)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [1.5, LOOSE.rightHand], [2, out], [2.15, caught], [2.35, caught], [2.6, peeks], [2.8, { ...peeks, fist: 5 }], [3.2, apart(-1)], [3.42, apart(-1)], [3.55, claps(-1)], [3.95, claps(-1)], [4.35, shows(-1)], [4.95, shows(-1)], [5.35, wipes(-1)], [5.6, wipes(-1, 0.1)], [seconds, LOOSE.rightHand]],
  }));
}
{
  // The left hand waves in front of the face, to and fro, once past the ear, and once more because they are back. The gun stays where it is.
  const seconds = 3.6;
  const wag = (x, y = 1.5, z = 0.27) => ({ at: [x, y, z], fingers: [-0.3, 0.9, 0.2], palm: [-0.5, -0.1, 0.9], elbow: [0.9, -0.8, 0.1], fist: 2 });
  const hand = track([0, LOOSE.leftHand], [0.4, wag(0.26)], [0.58, wag(-0.02)], [0.76, wag(0.28)], [0.94, wag(0)], [1.12, wag(0.3)], [1.4, { ...wag(0.33, 1.56, 0.06), palm: [-0.9, 0, 0.3] }], [1.58, { ...wag(0.4, 1.56, 0.2), palm: [-0.7, 0, 0.6] }], [2, { ...wag(0.3, 1.2, 0.25) }], [2.35, wag(0.26, 1.54)], [2.5, wag(-0.03, 1.5)], [2.7, wag(0.34, 1.46, 0.3)], [seconds, LOOSE.leftHand]);
  const head = keys([0, [0, 0, 0]], [0.3, [-4, -8, 0]], [0.58, [4, -14, -6]], [0.76, [2, -4, 0]], [0.94, [4, -14, -6]], [1.4, [6, -18, -10]], [1.8, [-6, 20, 0]], [2.15, [-8, 6, 0]], [2.5, [6, -14, -8]], [2.9, [-3, 10, 0]], [seconds, [0, 0, 0]]);
  make("swat-flies", { part: "torso", seconds, blend: 0.2 }, (time) => {
    const [nod, look, side] = head(time);
    return { spine: [0, 0, side * 0.2], chest: [nod * 0.2, wave(time / seconds) * 2, side * 0.3], neck: [nod * 0.4, look * 0.4, side * 0.4], head: [nod * 0.6, look * 0.6, side * 0.6], leftHand: hand(time), gun: LOWERED };
  });
}
