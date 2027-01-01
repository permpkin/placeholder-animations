// Out of a tin with a spoon, for those without a table. The tin is in the left hand and the spoon in the right one.
import { CROUCHED } from "./basics.mjs";
import { add, keys, make, wave } from "./rig.mjs";
import { acting, gripped, gunUntil, LOOSE, treads, trunk } from "./together.mjs";

/** The tin before the chest, tilted towards the spoon, and lifted to get the last bit out. */
const tin = (up = 0) => ({ at: [0.13, 1.17 + up, 0.27], fingers: [-0.65, 0.05, 0.75], palm: [-0.75, 0.1, -0.65], elbow: [1, -0.9, -0.2], fist: 48 });
const spoon = (at, along, fingers) => gripped(-1, at, along, fingers, [-1, -0.7, -0.1], 62);
const dips = (x = 0, y = 0) => spoon([-0.08 + x, 1.31 + y, 0.29], [0.6, -0.75, 0.1], [0.3, 0.2, 0.9]);
const BITES = spoon([-0.14, 1.41, 0.21], [0.55, 0.45, -0.7], [0.7, 0.5, 0.45]);
/** Where the right hand gets the gun back on one knee, because the barrel would be in the ground farther down. */
const TAKES = { at: [-0.24, 1.12, 0.2], fingers: [0.2, -0.1, 1], palm: [1, 0, 0], elbow: [-0.7, -1, -0.5], fist: 40 };
/** Two spoonfuls, a look around while it chews, and a third one from the bottom of the tin. */
const SECONDS = 7;
const stirs = (time) => [[time, dips(0, 0.03)], [time + 0.2, dips(0.02, -0.02)], [time + 0.42, dips(-0.02, -0.02)], [time + 0.6, dips(0, 0.04)]];
const bites = (time) => [[time, BITES], [time + 0.25, BITES]];
const RIGHT = [[0.35, LOOSE.rightHand], ...stirs(0.8), ...bites(1.9), ...stirs(2.5), ...bites(3.45), ...stirs(5), ...bites(5.95), [6.6, LOOSE.rightHand]];
const LEFT = [[0, LOOSE.leftHand], [0.6, tin()], [4.7, tin()], [5.1, tin(0.06)], [5.6, tin(0.06)], [6.2, tin()], [SECONDS, LOOSE.leftHand]];
const NODS = [[0, [0, 1, 0, 0, 0]], [0.7, [3, 4, 16, 6, 0]], [1.45, [3, 4, 14, 6, 0]], [1.9, [5, 6, 6, 0, 0]], [2.15, [1, 2, -4, 0, 0]], [2.6, [3, 4, 14, 6, 0]], [3.2, [3, 4, 14, 6, 0]], [3.45, [5, 6, 6, 0, 0]], [3.75, [0, 1, -2, -22, 0]], [4.5, [0, 1, 0, 32, 0]], [5.05, [2, 4, 16, 8, 3]], [5.6, [2, 4, 16, 8, 3]], [5.95, [5, 5, 4, 0, 0]], [6.3, [0, 0, -6, 0, 0]], [SECONDS, [0, 1, 0, 0, 0]]];
const chews = (time) => ((time > 2.15 && time < 3.3) || (time > 3.7 && time < 5.7) || time > 6.2 ? wave(time / 0.42) * 1.5 * Math.min(1, (SECONDS - time) * 2) : 0);

make("eat-standing", { part: "whole", seconds: SECONDS, next: "idle", blend: 0.3, gun: gunUntil(SECONDS) }, acting({
  // The weight goes over to the other leg while it looks around.
  place: [[0, [0, 0.84, 0]], [1, [0.03, 0.83, 0]], [3.4, [0.03, 0.83, 0]], [4.3, [-0.035, 0.83, 0]], [6.2, [-0.035, 0.83, 0]], [SECONDS, [0, 0.84, 0]]],
  moves: NODS,
  more: (time, pose) => ({ head: add(pose.head, [chews(time), 0, 0]) }),
  leftFoot: treads(1, [0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05]),
  leftHand: LEFT, rightHand: RIGHT,
}));
{
  // On one knee, bent over the tin, with fewer and shorter looks.
  const { leftFoot, rightFoot } = CROUCHED;
  const nods = keys(...NODS);
  const crouches = (time) => {
    const bent = trunk(nods(time).map((v) => v * 0.7));
    const pose = Object.fromEntries(Object.entries(bent).map(([name, turn]) => [name, add(CROUCHED[name], turn)]));
    return { ...pose, head: add(pose.head, [chews(time), 0, 0]), place: add(CROUCHED.place, [0, wave(time / SECONDS) * 0.004, 0]) };
  };
  // `more` has the last word about the trunk.
  const eats = acting({ place: [[0, [0, 0, 0]]], moves: [[0, [0, 0, 0, 0, 0]]], more: crouches, leftFoot: [[0, leftFoot]], rightFoot: [[0, rightFoot]], leftHand: LEFT, rightHand: [...RIGHT.slice(0, -1), [6.6, TAKES]] });
  make("eat-crouching", { part: "whole", seconds: SECONDS, next: "crouch-idle", blend: 0.35, gun: gunUntil(SECONDS) }, eats);
}
