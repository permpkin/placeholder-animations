// Small things that are thrown with one hand, without much force: under the arm, or flicked from the side. Both work while walking.
import { add, keys, make, track } from "./rig.mjs";
import { GUN } from "./signals.mjs";
import { LOOSE } from "./together.mjs";

/** `hand` is as for the left one, and so is `body`: it leans ahead, turns, leans over to the side, nods and looks. */
function toss(name, seconds, letsGo, hand, body) {
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    const across = (thing) => ({ ...thing, ...Object.fromEntries(["at", "fingers", "palm", "elbow"].map((key) => [key, [m * thing[key][0], thing[key][1], thing[key][2]]])) });
    const hangs = LOOSE[`${side}Hand`];
    const throws = track([0, hangs], ...hand.map(([time, thing]) => [time, across(thing)]), [seconds, hangs]);
    const moves = keys([0, [0, 0, 0, 0, 0]], ...body, [seconds, [0, 0, 0, 0, 0]]);
    const fist = keys([0, [25]], [0.25, [60]], [letsGo - 0.03, [60]], [letsGo + 0.05, [0]], [seconds - 0.3, [10]], [seconds, [25]]);
    // The right hand has to be empty for it.
    make(`${name}-${side}`, { part: "torso", seconds, blend: 0.2, gun: m > 0 ? [[0, "right"]] : [[0, "side"], [seconds - 0.2, "right"]] }, (time) => {
      const [lean, turn, over, nod, look] = moves(time);
      const pose = { spine: [lean, m * turn * 0.4, m * over * 0.5], chest: [lean, m * turn * 0.6, m * over * 0.5], neck: [nod * 0.4, m * look * 0.4, 0], head: [nod * 0.6, m * look * 0.6, 0] };
      return { ...pose, [`${side}Hand`]: { ...throws(time), fist: fist(time)[0] }, ...(m > 0 ? { gun: GUN } : { leftHand: LOOSE.leftHand }) };
    });
  }
}

{
  // Weighs it in the palm twice, swings back, and lets go at 1.35 seconds with the arm going on up.
  const palm = { at: [0.22, 1.14, 0.28], fingers: [-0.2, 0.1, 1], palm: [0, 1, -0.1], elbow: [0.6, -1, -0.5] };
  const up = { ...palm, at: add(palm.at, [0, 0.05, 0]) };
  const back = { at: [0.33, 1.05, -0.36], fingers: [0.1, -0.7, -0.7], palm: [0, -0.5, 0.8], elbow: [0.6, 0.3, -1] };
  const low = { at: [0.27, 0.94, 0.04], fingers: [0, -1, 0.15], palm: [0, 0.1, 1], elbow: [0.6, 0, -1] };
  const out = { at: [0.2, 1.24, 0.38], fingers: [-0.05, 0.25, 1], palm: [0, 1, -0.2], elbow: [0.6, -1, -0.2] };
  const past = { at: [0.17, 1.55, 0.36], fingers: [-0.1, 0.9, 0.5], palm: [0, 0.4, -0.9], elbow: [0.7, -1, 0.2] };
  toss("throw-underarm", 2.1, 1.35, [[0.3, palm], [0.42, up], [0.54, palm], [0.66, up], [0.78, palm], [1.12, back], [1.25, low], [1.35, out], [1.5, past], [1.7, past]], [[0.3, [2, 0, 0, 14, 4]], [0.7, [2, 0, 0, 12, 4]], [0.85, [2, 4, 0, -4, -4]], [1.12, [9, 20, -4, -10, -20]], [1.35, [5, -8, 0, -8, 8]], [1.5, [-2, -14, 0, -6, 14]], [1.75, [0, -8, 0, -4, 8]]]);
}
{
  // Cocks the wrist far out at the side, and whips it around at 0.6 seconds.
  const near = { at: [0.3, 1.14, 0.2], fingers: [-0.3, 0, 1], palm: [-0.6, 0.6, 0], elbow: [0.8, -0.8, -0.6] };
  const back = { at: [0.56, 1.16, -0.22], fingers: [0.6, 0.15, -0.8], palm: [0.5, 0.5, 0.7], elbow: [0.6, -0.4, -1] };
  const out = { at: [0.46, 1.16, 0.28], fingers: [0.35, 0, 1], palm: [-0.7, 0.6, 0.2], elbow: [0.8, -0.8, -0.6] };
  const past = { at: [-0.02, 1.2, 0.36], fingers: [-1, 0, 0.35], palm: [0, 0.7, -0.7], elbow: [0.9, -0.5, 0.3] };
  toss("toss-sidearm", 1.3, 0.6, [[0.2, near], [0.45, back], [0.52, back], [0.6, out], [0.7, past], [0.9, past]], [[0.2, [3, 4, 0, 0, -2]], [0.47, [5, 26, -12, -4, -24]], [0.6, [7, -4, -12, -4, 4]], [0.72, [7, -22, -7, -4, 20]], [0.95, [4, -14, -3, -6, 12]]]);
}
