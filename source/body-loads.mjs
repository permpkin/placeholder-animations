// A body from the shoulder into the boot of a car, and over the open tailgate of a truck. Both stand as far from the edge as those in car-boot.mjs do.
import { above, add, make, pointOn, rotated, smooth, track, world } from "./rig.mjs";
import { acting, blended, gunUntil, handOver, inWorld, leading, LOOSE, moved, ON_BACK, treads } from "./together.mjs";
import { FACING, flip, holds, limp, LOADED, over, WIDE, withBody } from "./shoulder.mjs";

const SIDES = [["left", 1], ["right", -1]];
const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
/** On its back with the knees drawn up and fallen to one side, because a boot is no longer than that. */
const CURLED = {
  ...ON_BACK, hips: [-84, 0, 12], spine: [10, 0, 4], chest: [12, 0, 4], neck: [14, 18, 0], head: [12, 26, 0],
  leftFoot: { at: [0.02, 0.1, 0.46], turn: [-20, -30], knee: [-0.9, 0.7, 0.2], toes: 0 }, rightFoot: { at: [-0.2, 0.09, 0.4], turn: [-20, -40], knee: [-1, 0.5, 0.2], toes: 0 },
};
make("lying-in-boot", { part: "whole", seconds: 1, repeats: true }, () => CURLED);

/**
 * `floor` is how high the edge is, `edge` how far ahead, and `ends` where the body lies then, to the left and ahead, and how far it has turned.
 * It sits down on the edge at `sits` seconds, is on its back at `lands`, and the legs are in at `isIn`.
 */
function loads(name, { seconds, floor, edge, ends: [aside, ahead], turn, lies, next, low, sits, lands, grabs, isIn }) {
  // Everything about the body is in its own axes, around the place of the soldier.
  const sitting = limp({
    place: above([0.12, floor + 0.13, -edge - 0.12]), hips: [-8, 0, 0], spine: [16, 0, 0], chest: [18, 0, 4], neck: [20, 0, 8], head: [22, 0, 8],
    ...Object.fromEntries(SIDES.map(([side, m]) => [`${side}Foot`, { at: [0.12 + m * 0.11, floor - 0.32, -edge + 0.28], turn: [28, m * 10], knee: [m * 0.1, 0.5, 1], toes: 0 }])),
  }, [0, 0.12]);
  const back = moved({ ...ON_BACK, hips: [-80, 0, 0], leftFoot: sitting.leftFoot, rightFoot: sitting.rightFoot }, [0.12, floor, -edge - 0.3]);
  for (const [side] of SIDES) back[`${side}Foot`] = sitting[`${side}Foot`];
  /** The legs are held up, with the knees bent. */
  const lifted = { ...back };
  for (const [side, m] of SIDES) lifted[`${side}Foot`] = { at: [0.12 + m * 0.09, floor + 0.3, -edge + 0.12], turn: [-20, m * 6], knee: [m * 0.1, 1, 0.3], toes: 0 };
  const there = moved(rotated(lies, turn), [-aside, floor, -ahead]);
  const soldier = acting({
    place: [[0, add(LOADED.place, UP)], [0.5, [0, 0.79, 0.02]], [sits - 0.45, [0, 0.8, 0.02]], [sits, [0, low, 0.02]], [lands, [0, low + 0.03, -0.02]], [grabs, [0, low - 0.08, -0.06]], [grabs + 0.4, [0, low, -0.06]], [isIn - 0.2, [0, low, 0.06]], [isIn + 0.15, [0, low + 0.02, 0.08]], [isIn + 0.6, [0, 0.83, 0.02]], [seconds, UP]],
    moves: [[0, [LOADED.hips[0], 8, -18, 0, 0]], [0.5, [10, 6, -14, 8, 0]], [sits - 0.45, [6, 4, -10, 0, 0]], [sits, [30, 12, -4, 0, 0]], [lands, [34, 12, -4, 8, 0]], [grabs, [40, 14, -4, 0, 0]], [grabs + 0.4, [20, 9, 6, 0, 0]], [isIn - 0.2, [36, 13, -8, 0, 0]], [isIn + 0.15, [40, 14, -12, -6, 0]], [isIn + 0.6, [6, 3, 16, 8, 0]], [seconds, STANDS]],
    leftFoot: treads(1, [0.17, 0.02, 12], [0.5, 0.17, 0.12, 10], [grabs + 0.3, 0.17, 0.12, 10], [isIn, 0.17, 0.18, 10], [seconds - 0.15, 0.13, -0.05]),
    rightFoot: treads(-1, [-0.17, -0.1, -14], [0.85, -0.18, -0.06, -14], [seconds - 0.45, -0.13, -0.05]),
  });
  const [folds, legsCome, sinks, lifts, goes] = [smooth(sits - 0.4, sits + 0.08), smooth(sits - 0.3, sits + 0.15), smooth(sits + 0.1, lands), smooth(grabs + 0.05, grabs + 0.45), smooth(grabs + 0.5, isIn)];
  const onShoulder = (time) => over(soldier(time));
  const body = (time) => {
    if (time < sits + 0.15) {
      const from = onShoulder(time);
      const pose = blended(from, sitting, folds(time));
      const [a, b, t] = [from, sitting, legsCome(time)];
      for (const [side] of SIDES) pose[`${side}Foot`] = { ...blended(a, b, t)[`${side}Foot`], toes: 0 };
      return pose;
    }
    const down = blended(sitting, back, sinks(time));
    return blended(blended(down, lifted, lifts(time)), there, goes(time));
  };
  const [way, poseAt] = leading(seconds, [-aside, -ahead, floor], turn, body);
  make(`${name}-carried`, { part: "whole", seconds, next, blend: 0.2, ...way }, poseAt);

  /** The left hand has its right leg. */
  const onLeg = (it, m) => world({ at: add(flip(pointOn(it, m > 0 ? "rightLowerLeg" : "leftLowerLeg", [-m * 0.09, 0.2, -0.06])), [m * 0.05, 0, 0]), fingers: [-m * 0.5, 0.2, 0.9], palm: [-m * 0.6, 0.5, 0.5], elbow: [m, -0.5, -0.5], fist: 40 });
  /** Both hold the chest while it sinks back. */
  const onChest = (it, m) => world({ at: flip(pointOn(it, "chest", [-m * 0.13, 1.28, 0.14])), fingers: [-m * 0.2, 0.3, 1], palm: [0, -0.4, 1], elbow: [m, -0.4, -0.4], fist: 20 });
  const [helps, supports, frees, takes, lets] = [smooth(0.3, 0.8), smooth(sits - 0.2, sits + 0.15), smooth(lands - 0.3, lands), smooth(lands, grabs), smooth(isIn + 0.05, isIn + 0.6)];
  const wipes = track([isIn + 0.45, LOOSE.rightHand], [isIn + 0.85, { at: [-0.08, 1.62, 0.15], fingers: [0.95, 0.2, 0], palm: [0, 0, -1], elbow: [-1, -0.3, 0.2], fist: 15 }], [isIn + 1.1, { at: [0.05, 1.63, 0.14], fingers: [0.95, 0.2, 0], palm: [0, 0, -1], elbow: [-1, -0.3, 0.2], fist: 15 }], [seconds, LOOSE.rightHand]);
  make(name, { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds), partners: withBody(name) }, (time) => {
    const pose = soldier(time);
    const it = body(time);
    const loaded = holds(pose, onShoulder(time), helps(time));
    for (const [side, m] of SIDES) {
      const hand = `${side}Hand`;
      const free = inWorld(pose, m > 0 ? LOOSE.leftHand : wipes(time));
      const ready = inWorld(pose, { at: [m * 0.22, 1.12, 0.36], fingers: [0, 0.1, 1], palm: [-m, -0.3, 0], elbow: [m, -0.6, -0.3], fist: 15 });
      const held = handOver(handOver(loaded[hand], onChest(it, m), supports(time)), ready, frees(time));
      pose[hand] = handOver(handOver(held, onLeg(it, m), takes(time)), free, lets(time));
    }
    return pose;
  });
}
/** The body lies across, with the head to the right of the soldier. */
loads("put-body-in-boot", { seconds: 5.2, floor: 0.6, edge: 0.5, ends: [0.1, 0.92], turn: 90, lies: CURLED, next: "lying-in-boot", low: 0.68, sits: 1.35, lands: 2, grabs: 2.45, isIn: 3.5 });
/** The feet come last, and lie on the tailgate. */
loads("load-body-in-truck", { seconds: 5.2, floor: 1.12, edge: 0.45, ends: [0, 1.5], turn: 0, lies: ON_BACK, next: "lying-on-back", low: 0.8, sits: 1.25, lands: 1.9, grabs: 2.35, isIn: 3.5 });
