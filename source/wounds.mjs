// Somebody without a gun who gets shot while running, lies there curled up, and gets up again.
// All of it is for somebody who ends on the right side, and mirrored for the left one. Lying down, the head is where the run went, and the face to the left.
import { above, add, animations, keys, make, mirrored, mix, rotated, track, travelling, turning, wave } from "./rig.mjs";
import { carried, handOver, LOOSE, moved, onGround } from "./together.mjs";

const NO_GUN = [[0, "side"]];
/** Feet and hands go along with the hips and the chest, because nobody stands on them. */
const inHips = (at, pitch, knee) => ({ in: "hips", at, turn: [pitch, 0], knee, toes: 0 });
/** Curled up on the right side, as if it had fallen over while it looked ahead. */
const CURLED = {
  place: above([0.2, 0.17, -0.1]), facing: 0, hips: [0, 0, 90], spine: [26, 0, 0], chest: [28, 0, 0], neck: [16, 0, -13], head: [18, 0, -11], leftShoulder: [0, -10, 6], rightShoulder: [0, 10, -6],
  leftFoot: inHips([0.08, 0.52, 0.1], 40, [0.1, 0.5, 1]), rightFoot: inHips([-0.08, 0.6, 0.2], 34, [0, 0.5, 1]),
};
const HOLDS = {
  back: { left: { at: [0.02, 1.1, 0.2], fingers: [-1, -0.1, 0.05], palm: [0, 0, -1], elbow: [1, -0.4, 0.2], fist: 25 }, right: { at: [-0.13, 1.03, -0.2], fingers: [0.7, 0.1, 0], palm: [0, 0, 1], elbow: [-1, 0, -0.6], fist: 15 } },
  stomach: { left: { at: [0.04, 1.06, 0.2], fingers: [-1, -0.1, 0.05], palm: [0, 0, -1], elbow: [1, -0.4, 0.2], fist: 25 }, right: { at: [-0.02, 1.13, 0.21], fingers: [1, -0.1, 0.05], palm: [0, 0, -1], elbow: [-1, -0.4, 0.2], fist: 25 } },
  /** The hand of the other side on the shoulder that was hit. */
  shoulder: { left: { at: [-0.08, 1.4, 0.13], fingers: [-0.9, 0.2, -0.2], palm: [-0.1, -0.1, -1], elbow: [0.7, -0.8, 0.5], fist: 25 }, right: { at: [-0.12, 1.08, 0.2], fingers: [0.8, -0.3, 0.2], palm: [0.2, 0, -1], elbow: [-1, -0.5, 0], fist: 30 } },
};
/** On the belly, with the elbow of the arm below ahead of the body instead of in the ground. */
const LYING = { left: HOLDS.stomach.left, right: { ...HOLDS.stomach.right, elbow: [-0.1, -0.6, 1] } };
const both = ({ left, right }) => ({ leftHand: left, rightHand: right });
const tremble = (time) => wave(time * 5) * 0.6 + wave(time * 3, 0.3) * 0.4;
/** How far it pulls itself together, from 0 to 1. */
const curled = (time, ache) => {
  const breath = wave(time / 2);
  const shakes = tremble(time) * (0.4 + ache);
  return {
    ...CURLED, spine: add(CURLED.spine, [breath * 1.2 + ache * 5, 0, 0]), chest: add(CURLED.chest, [breath * 1.5 + ache * 7, shakes * 0.8, 0]), neck: add(CURLED.neck, [ache * -12, 0, 0]), head: add(CURLED.head, [ache * -22, 0, shakes * 1.5]),
    leftFoot: { ...CURLED.leftFoot, at: add(CURLED.leftFoot.at, [0, ache * 0.1, ache * 0.05]) }, rightFoot: { ...CURLED.rightFoot, at: add(CURLED.rightFoot.at, [0, ache * -0.08, ache * 0.04]) }, ...both(LYING),
  };
};
/** Turned so that the head is ahead. */
const LIES = 90;
const other = { left: "right", right: "left" };
/** Makes it for the right side, and the same mirrored for the left one. `name` and `next` are told the side. */
function forBoth(name, { next = () => null, travel = [0, 0], turn = 0, ...facts }, poseAt) {
  for (const side of ["right", "left"]) {
    const m = side === "right" ? 1 : -1;
    make(name(side), { part: "whole", gun: NO_GUN, ...facts, next: next(side), travel: [m * travel[0], travel[1]], turn: m * turn }, m > 0 ? poseAt : (time) => mirrored(poseAt(time)));
  }
}

forBoth((side) => `fetal-${side}`, { seconds: 4, repeats: true, blend: 0.35 }, (time) => rotated(curled(time, 0), LIES));
{
  const seconds = 1.8;
  const aches = keys([0, [0]], [0.18, [1]], [0.6, [0.8]], [0.85, [1.1]], [1.2, [0.5]], [seconds, [0]]);
  forBoth((side) => `fetal-wince-${side}`, { seconds, next: (side) => `fetal-${side}`, blend: 0.1 }, (time) => rotated(curled(time, aches(time)[0]), LIES));
}

/**
 * Three ways to go down out of a run, all alike from the moment at which the knees give way at 0.75 seconds. `reels` are what the hit does
 * to the hips, back and head until then, in degrees ahead, to the left and over to the left.
 */
function shot(names, { reels, grabs, where, next }) {
  const [seconds, travel] = [2.6, [0, 2.7]];
  const [knees, lands] = [0.75, 1.15];
  const lies = moved(rotated(curled(0, 0), LIES), [0, 0, travel[1]]);
  const place = keys([0, [0, 0.76, 0]], [0.1, [0, 0.76, 0.42]], [0.4, [0.03, 0.7, 1.4]], [knees, [0, 0.44, 2.1]], [lands, [-0.06, 0.2, 2.44]], [lands + 0.1, [-0.07, 0.21, 2.47]], [1.5, add(lies.place, [0, above([0, 0, 0])[1] * -1, 0])]);
  const turns = keys([0.35, [0, 10, 0]], [knees, [30, 16, 14]], [1, [72, 8, 62]], [lands, [88, 0, 88]], [lands + 0.12, [90, 0, 82]], [1.5, [LIES, 0, 90]]);
  const trunk = keys(...reels.map(([time, values]) => [time, values]), [knees, [18, 0, 0, 16]], [lands, [22, 0, -8, 4]], [lands + 0.12, [10, 0, 6, 18]], [1.6, [62, 0, 0, 40]], [seconds, [54, 0, 0, 34]]);
  const left = track([0, { at: [0.09, 0.11, 0.3], turn: [0, 4], knee: [0, 0, 1], toes: 0 }], [0.14, { at: [0.09, 0.12, 0.3], turn: [35, 4], knee: [0, 0, 1], toes: -20 }], [0.38, { at: [0.12, 0.3, 1.2], turn: [35, 6], knee: [0, 0, 1], toes: 0 }], [0.5, { at: [0.14, 0.1, 1.62], turn: [0, 10], knee: [0.2, 0, 1], toes: 0 }], [knees, { at: [0.17, 0.16, 1.68], turn: [75, 14], knee: [0.4, -0.6, 1], toes: -30 }], [1, { at: [0.2, 0.2, 1.85], turn: [95, 40], knee: [0.8, -0.2, 0.8], toes: 0 }]);
  const right = track([0, { at: [-0.09, 0.45, -0.2], turn: [65, -4], knee: [0, 0, 1], toes: 0 }], [0.2, { at: [-0.09, 0.12, 0.95], turn: [-6, -4], knee: [0, 0, 1], toes: 0 }], [0.42, { at: [-0.1, 0.12, 0.98], turn: [40, -6], knee: [0, 0, 1], toes: -20 }], [0.62, { at: [-0.13, 0.2, 1.4], turn: [70, -8], knee: [-0.2, -0.2, 1], toes: 0 }], [knees, { at: [-0.15, 0.16, 1.62], turn: [98, -4], knee: [-0.2, -0.8, 0.8], toes: -30 }], [1, { at: [-0.1, 0.13, 1.8], turn: [95, 30], knee: [0.3, -0.4, 0.8], toes: 0 }]);
  const lifts = keys([0.85, [0]], [1.55, [1]]);
  const [reaches, tucks, settles] = [keys([grabs, [0]], [grabs + 0.2, [1]]), keys([knees, [0]], [lands, [1]]), keys([1.4, [0]], [2.1, [1]])];
  const runs = { left: { ...LOOSE.leftHand, at: [0.27, 1.12, 0.2], fingers: [-0.1, 0.2, 1], palm: [-1, 0, 0] }, right: { ...LOOSE.rightHand, at: [-0.3, 1.08, -0.1], fingers: [0, -0.8, 0.5], palm: [1, 0, 0] } };
  const flung = { left: { ...runs.left, at: [0.5, 1.45, 0.05], fingers: [0.8, 0.5, 0.2], palm: [0, -0.3, 1] }, right: { ...runs.right, at: [-0.48, 1.4, 0], fingers: [-0.8, 0.5, 0.2], palm: [0, -0.3, 1] } };
  const flings = keys([0.05, [0]], [0.22, [1]]);
  const poseAt = travelling(seconds, travel, (time) => {
    const [facing, pitch, roll] = time < 0.35 ? [0, 10, 0] : turns(time);
    const [bend, twist, side, nod] = trunk(time);
    const [ends] = settles(time);
    const [t] = lifts(time);
    const hand = (which) => handOver(handOver(handOver(runs[which], flung[which], flings(time)[0]), HOLDS[where][which], reaches(time)[0]), LYING[which], tucks(time)[0]);
    const pose = {
      place: above(place(time)), facing, hips: [pitch, 0, roll], spine: [bend * 0.48, twist * 0.4, side * 0.5], chest: [bend * 0.52, twist * 0.6, side * 0.5], neck: [nod * 0.47, 0, -13 * ends], head: [nod * 0.53, 0, -11 * ends], leftShoulder: [0, -10 * ends, 6], rightShoulder: [0, 10 * ends, -6],
      leftFoot: { ...left(time), to: [CURLED.leftFoot, t] }, rightFoot: { ...right(time), to: [CURLED.rightFoot, t] }, leftHand: hand("left"), rightHand: hand("right"),
    };
    // It curls up around where it lies, trembling already.
    const shakes = tremble(time) * 0.4 * ends;
    return onGround({ ...pose, chest: add(pose.chest, [0, shakes * 0.8, 0]), head: add(pose.head, [0, 0, shakes * 1.5]) });
  });
  names.forEach((name, i) => make(name, { part: "whole", seconds, travel, next: next[i], blend: 0.1, gun: NO_GUN }, i === 0 ? poseAt : (time) => mirrored(poseAt(time))));
}
/** Leaning ahead as in "scared-sprint". */
const RUNS = [0, [16, 0, 0, -8]];
// The small of the back is pushed ahead, and the chest and head stay behind.
shot(["shot-back-fall"], { reels: [RUNS, [0.1, [-26, 0, 0, -30]], [0.35, [-20, -8, 0, -26]]], grabs: 0.12, where: "back", next: ["fetal-right"] });
// Folds up around it.
shot(["shot-stomach-fall"], { reels: [RUNS, [0.1, [46, 0, 0, 10]], [0.35, [54, 6, 0, 24]]], grabs: 0.02, where: "stomach", next: ["fetal-right"] });
// The shoulder is thrown ahead and turns the body with it.
shot(["shot-shoulder-right-fall", "shot-shoulder-left-fall"], { reels: [RUNS, [0.1, [18, 46, -10, -16]], [0.35, [24, 30, -8, 6]]], grabs: 0.16, where: "shoulder", next: ["fetal-right", "fetal-left"] });

{
  // Rolls onto the knees with a hand on the ground, stays there to breathe, and gets up bent over, with a hand on the belly all the time.
  const seconds = 4.6;
  // As if the face were ahead. The turn to there is what the animation leads to.
  const place = keys([0, CURLED.place.map((v, i) => v + (i === 1 ? above([0, 0, 0])[1] * -1 : 0))], [0.5, [0.18, 0.19, -0.1]], [1.3, [0.04, 0.4, -0.16]], [2.2, [0.02, 0.42, -0.16]], [2.9, [0, 0.5, -0.1]], [3.6, [0, 0.74, 0]], [seconds, [0, 0.83, 0]]);
  const turns = keys([0, [0, 90]], [0.5, [8, 78]], [1.3, [58, 8]], [2.2, [62, 0]], [2.9, [36, 0]], [3.6, [22, 0]], [seconds, [4, 0]]);
  const trunk = keys([0, [54, 34]], [0.5, [46, 20]], [1.3, [22, 20]], [1.7, [26, 34]], [2.2, [20, 8]], [2.9, [28, -10]], [3.6, [30, 6]], [seconds, [14, 4]]);
  const kneeling = (m) => ({ at: [m * 0.14, 0.16, -0.6], turn: [100, m * 6], knee: [m * 0.1, -1, 0.5], toes: -40 });
  const planted = (m) => ({ at: [m * 0.13, 0.095, -0.05], turn: [0, m * 6], knee: [m * 0.1, 0, 1], toes: 0 });
  const left = track([1.1, kneeling(1)], [2.3, kneeling(1)], [2.55, { at: [0.15, 0.2, -0.25], turn: [30, 6], knee: [0.3, 0.3, 1], toes: 0 }], [2.8, { ...planted(1), at: [0.14, 0.095, 0.1], knee: [0.3, 0.2, 1] }], [3.7, { ...planted(1), at: [0.14, 0.095, 0.1] }], [3.9, { ...planted(1), at: [0.13, 0.14, 0.02] }], [4.1, planted(1)]);
  const right = track([1.1, kneeling(-1)], [3, kneeling(-1)], [3.3, { at: [-0.14, 0.2, -0.3], turn: [40, -6], knee: [-0.1, 0, 1], toes: 0 }], [3.6, planted(-1)]);
  const plants = keys([0.35, [0]], [1.2, [1]]);
  const [reaches, leaves] = [keys([0.3, [0]], [0.8, [1]]), keys([2.5, [0]], [3, [1]])];
  const ground = { at: [-0.24, 0.09, 0.42], fingers: [-0.2, 0, 1], palm: [0, -1, 0], elbow: [-1, 0.2, -0.4], fist: 5 };
  const { stomach } = HOLDS;
  forBoth((side) => `fetal-get-up-${side}`, { seconds, turn: LIES, next: () => "idle", blend: 0.2 }, turning(seconds, LIES, (time) => {
    const [pitch, roll] = turns(time);
    const [bend, nod] = trunk(time);
    const [t] = plants(time);
    const foot = (which, on) => ({ ...CURLED[which], to: [on(time), t] });
    const pose = { ...CURLED, place: above(place(time)), hips: [pitch, 0, roll], spine: [bend * 0.48, 0, 0], chest: [bend * 0.52, 0, 0], neck: [nod * 0.47, 0, -13 * (1 - t)], head: [nod * 0.53, 0, -11 * (1 - t)], leftFoot: foot("leftFoot", left), rightFoot: foot("rightFoot", right), leftHand: stomach.left };
    const [down, up] = [reaches(time)[0], leaves(time)[0]];
    const holds = carried(pose, LYING.right);
    pose.rightHand = handOver(handOver(holds, ground, down), carried(pose, stomach.right), up);
    return rotated(onGround(pose), LIES);
  }));
}
