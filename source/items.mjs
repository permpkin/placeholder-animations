// A small box, a chair, and small animals.
import "./basics.mjs";
import { above, add, animations, keys, make, mix, smooth, step, track, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed } from "./together.mjs";

const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const SIDES = [["left", 1], ["right", -1]];

/** The box is 0.32 m wide, 0.22 m high and 0.24 m deep. The page with the animations has the same one, and a table. */
const HALF = 0.16;
const HIGH = 0.22;
/** Hands on both sides of the box, a little below its middle. `at` is its middle. */
const onBox = (m, [x, y, z]) => ({ at: [x + m * (HALF + 0.03), y - 0.05, z - 0.09], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -1, -0.5], fist: 14 });
/** In front of the belly, as if the body stood in its T-pose. */
const CARRIED = [0, 1.1, 0.31];
const LEANS_BACK = { spine: [-3, 0, 0], chest: [-3, 0, 0], neck: [2, 0, 0], head: [2, 0, 0] };
make("carry-item", { part: "torso", seconds: 4, repeats: true, blend: 0.25, gun: [[0, "side"]] }, (time) => {
  const at = add(CARRIED, [0, wave(time / 4) * 0.004, 0]);
  return { ...LEANS_BACK, leftHand: onBox(1, at), rightHand: onBox(-1, at) };
});
const CARRIES = { ...STAND, ...LEANS_BACK };
const holdsBox = (pose) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, inWorld(pose, onBox(m, CARRIED))]));

/** On the ground, and on a table that is 0.75 m high. Places are of the middle of the box. */
const DOWN = [0, HIGH / 2, 0.5];
const ON_TABLE = [0, 0.75 + HIGH / 2, 0.62];
const SQUATS = { place: above([0, 0.44, -0.1]), hips: [48, 0, 0], spine: [22, 0, 0], chest: [20, 0, 0], neck: [-14, 0, 0], head: [-12, 0, 0] };
const REACHES = { place: above([0, 0.79, 0.06]), hips: [22, 0, 0], spine: [11, 0, 0], chest: [10, 0, 0], neck: [0, 0, 0], head: [4, 0, 0] };
const SQUAT_LEFT = { ...step(0.17, 0.1, 0, 0, 12), knee: [0.4, 0, 1] };
const SQUAT_RIGHT = { ...step(-0.17, -0.2, 0.06, 34, -10), knee: [-0.4, 0, 1] };
/** Down to the box and up again with it. Putting it down is the same backwards. */
function lifting(low, at, squats, seconds) {
  const down = smooth(0.05, seconds * 0.42);
  const up = smooth(seconds * 0.52, seconds * 0.95);
  const reaches = smooth(0.1, seconds * 0.42);
  const feet = squats
    ? [track([0, { knee: [0, 0, 1], ...LEFT }], [0.1, { knee: [0, 0, 1], ...LEFT }], [0.28, { ...step(0.16, 0.04, 0.05, 6, 10), knee: [0.2, 0, 1] }], [0.42, SQUAT_LEFT], [seconds * 0.74, SQUAT_LEFT], [seconds * 0.84, { ...step(0.15, 0.02, 0.05, 6, 8), knee: [0.1, 0, 1] }], [seconds * 0.95, { knee: [0, 0, 1], ...LEFT }]), track([0, { knee: [0, 0, 1], ...RIGHT }], [0.25, { ...step(-0.15, -0.14, 0.03, 20, -8), knee: [-0.2, 0, 1] }], [0.45, SQUAT_RIGHT], [seconds * 0.6, SQUAT_RIGHT], [seconds * 0.76, { ...step(-0.15, -0.14, 0.03, 20, -8), knee: [-0.2, 0, 1] }], [seconds * 0.9, { knee: [0, 0, 1], ...RIGHT }])]
    : [() => LEFT, () => RIGHT];
  return (time) => {
    const pose = { ...mixed(mixed(STAND, low, down(time)), CARRIES, up(time)), leftFoot: feet[0](time), rightFoot: feet[1](time) };
    const carried = holdsBox(pose);
    for (const [side, m] of SIDES) {
      const name = `${side}Hand`;
      pose[name] = handOver(handOver(inWorld(pose, LOOSE[name]), world(onBox(m, at)), reaches(time)), carried[name], up(time));
    }
    return pose;
  };
}
{
  const seconds = 1.8;
  const lifts = lifting(SQUATS, DOWN, true, seconds);
  make("pick-up-item", { part: "whole", seconds, next: "idle", gun: [[0, "side"]] }, lifts);
  make("place-item-ground", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => lifts(seconds - time));
}
{
  const seconds = 1.4;
  const lifts = lifting(REACHES, ON_TABLE, false, seconds);
  make("place-item-table", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => lifts(seconds - time));
}

// -- Chair -------------------------------------------------------------------

/** The soldier stands in front of the chair, whose seat is 0.45 m high, and sits down without looking. The feet stay where they are. */
const ARMS = { leftUpperArm: [-26, 0, -70], rightUpperArm: [-26, 0, 70], leftLowerArm: [0, -46, 0], rightLowerArm: [0, 46, 0] };
export const SITS = {
  place: above([0, 0.56, -0.42]), hips: [-6, 0, 0], spine: [4, 0, 0], chest: [6, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ...ARMS,
  leftFoot: { ...step(0.16, 0.02, 0, 0, 8), knee: [0.2, 0.6, 1] }, rightFoot: { ...step(-0.16, -0.04, 0, 0, -8), knee: [-0.2, 0.6, 1] },
};
make("sit", { part: "legs", seconds: 6, repeats: true, blend: 0.3 }, (time) => {
  const breath = wave(time / 3);
  const look = wave(time / 6);
  return { ...SITS, spine: add(SITS.spine, [breath * 0.5, 0, 0]), chest: add(SITS.chest, [-breath * 1.2, look * 2, 0]), neck: [breath * 0.4, look * 5, 0], head: [0, look * 9, 0] };
});
{
  const seconds = 1.4;
  const hips = keys([0, above([0, 0.84, 0])], [0.4, above([0, 0.74, -0.14])], [0.95, above([0, 0.57, -0.4])], [1.1, above([0, 0.555, -0.42])], [seconds, SITS.place]);
  const lean = keys([0, [0, 1, 0]], [0.5, [26, 10, -8]], [0.95, [20, 8, -8]], [seconds, [-6, 5, 0]]);
  const arms = keys([0, [0]], [0.6, [1]]);
  const stands = { leftUpperArm: [-3, 0, -73], rightUpperArm: [-3, 0, 73], leftLowerArm: [0, -22, 0], rightLowerArm: [0, 22, 0] };
  const left = track([0, { ...LEFT, knee: [0, 0, 1] }], [0.12, { ...step(0.15, -0.01, 0.03, 0, 8), knee: [0.1, 0, 1] }], [0.24, SITS.leftFoot]);
  const right = track([0, { ...RIGHT, knee: [0, 0, 1] }], [0.3, SITS.rightFoot]);
  const sits = (time) => {
    const [pitch, up, head] = lean(time);
    return { place: hips(time), hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head, 0, 0], head: [head, 0, 0], leftFoot: left(time), rightFoot: right(time), ...Object.fromEntries(Object.keys(ARMS).map((name) => [name, mix(stands[name], ARMS[name], arms(time)[0])])) };
  };
  make("sit-down", { part: "legs", seconds, next: "sit" }, sits);
  make("stand-up", { part: "legs", seconds: 1.2, next: "idle" }, (time) => sits(seconds - (time / 1.2) * seconds));
}

// -- Small animals -----------------------------------------------------------

/** The gun in the right hand, out of the way. */
const GUN = { at: [-0.24, 1.08, 0.02], along: [0.1, -0.85, 0.5], elbow: [-0.7, -1, -0.8] };
{
  // Its back is 0.42 m high and 0.55 m ahead, and its head on the left.
  const seconds = 3.8;
  const low = { place: above([0, 0.47, -0.05]), hips: [20, -6, 0], spine: [16, 0, 0], chest: [14, 0, 0], neck: [0, 0, 0], head: [4, 6, 4] };
  const down = keys([0, [0]], [0.75, [1]], [3, [1]], [seconds, [0]]);
  const left = track([0, { ...LEFT, knee: [0, 0, 1] }], [0.12, { ...LEFT, knee: [0, 0, 1] }], [0.32, { ...step(0.16, 0.1, 0.06, 4, 10), knee: [0.2, 0, 1] }], [0.5, { ...step(0.17, 0.2, 0, 0, 12), knee: [0.3, 0, 1] }], [3.15, { ...step(0.17, 0.2, 0, 0, 12), knee: [0.3, 0, 1] }], [3.4, { ...step(0.15, 0.06, 0.05, 6, 8), knee: [0.1, 0, 1] }], [3.6, { ...LEFT, knee: [0, 0, 1] }]);
  const right = track([0, { ...RIGHT, knee: [0, 0, 1], toes: 0 }], [0.75, { at: [-0.14, 0.17, -0.3], turn: [58, -6], knee: [-0.35, -0.2, 1], toes: -50 }], [2.95, { at: [-0.14, 0.17, -0.3], turn: [58, -6], knee: [-0.35, -0.2, 1], toes: -50 }], [3.7, { ...RIGHT, knee: [0, 0, 1], toes: 0 }]);
  const over = (x, y) => ({ at: [x, y, 0.5], fingers: [-0.5, -0.25, 0.8], palm: [0, -1, -0.1], elbow: [0.8, -0.3, 0], fist: 16 });
  // From the head to the tail, and three times.
  const strokes = track([0.75, over(0.24, 0.5)], ...[0, 1, 2].flatMap((i) => [[1 + i * 0.7, over(0.24, 0.48)], [1.45 + i * 0.7, over(-0.04, 0.45)], [1.58 + i * 0.7, over(0.06, 0.56)]]), [3.1, over(0.2, 0.55)]);
  const reaches = keys([0.1, [0]], [0.8, [1]], [2.95, [1]], [3.6, [0]]);
  make("pat-animal", { part: "whole", seconds, next: "idle" }, (time) => {
    const [t] = down(time);
    const pose = { ...mixed(STAND, low, t), leftFoot: left(time), rightFoot: right(time), gun: GUN };
    pose.head = add(pose.head, [0, 0, wave(time / 1.4) * 5 * t]);
    pose.leftHand = handOver(inWorld(pose, LOOSE.leftHand), world(strokes(time)), reaches(time)[0]);
    return pose;
  });
}
{
  // Two waves with the back of the hand, and a stamp with the foot at 1.05 seconds.
  const seconds = 1.9;
  const lean = keys([0, [0, 1, 0]], [0.3, [16, 10, -4]], [0.55, [20, 13, -4]], [0.72, [15, 9, -4]], [1.05, [22, 14, -4]], [1.35, [16, 10, -4]], [seconds, [0, 1, 0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.3, [0, 0.81, 0.02]], [0.85, [-0.02, 0.81, 0.04]], [1.05, [0.02, 0.78, 0.12]], [1.35, [0.02, 0.79, 0.12]], [seconds, [0, 0.84, 0]]);
  const near = { at: [0.12, 1.02, 0.28], fingers: [-0.3, -0.7, 0.3], palm: [-0.2, 0, -1], elbow: [0.9, -0.6, 0], fist: 30 };
  const away = { at: [0.26, 1.02, 0.48], fingers: [0.1, 0.1, 1], palm: [0, -1, 0], elbow: [0.9, -0.6, 0], fist: 2 };
  const hangs = { ...LOOSE.leftHand };
  const hand = track([0, hangs], [0.3, near], [0.5, away], [0.72, near], [0.92, away], [1.08, near], [1.25, away], [1.4, away], [seconds, hangs]);
  const left = track([0, LEFT], [0.75, LEFT], [0.92, step(0.13, 0.16, 0.2, -4, 6)], [1.05, step(0.13, 0.28, 0, 0, 6)], [1.4, step(0.13, 0.28, 0, 0, 6)], [1.58, step(0.13, 0.1, 0.05, 4, 6)], [1.75, LEFT]);
  make("shoo-animal", { part: "whole", seconds, next: "idle" }, (time) => {
    const [pitch, up, head] = lean(time);
    return { place: above(hips(time)), hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head, 0, 0], head: [head, 0, 0], leftFoot: left(time), rightFoot: RIGHT, gun: GUN, leftHand: hand(time) };
  });
}
