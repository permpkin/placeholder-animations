// Getting around drunk: weaving, with things in the hands and out of them again, and at walls and windows that are higher than they looked.
import { animations, keys, make, track, travelling, world } from "./rig.mjs";
import "./waking.mjs";
import { acting, again, handOver, inWorld, landing, LOOSE, ON_BACK, oneThen, seenIn, strides, treads } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const low = (m, up = 0, out = 0) => ({ at: [m * (0.36 + out), 0.98 + up, 0.08], fingers: [m * 0.3, -1, 0.15], palm: [-m, 0, 0], elbow: [m * 0.8, 0, -1], fist: 12 });
const out = (m, up = 0, ahead = 0.05) => ({ at: [m * 0.52, 1.33 + up, ahead], fingers: [m, up * 1.5, 0.3 + ahead], palm: [0, -1, 0.2], elbow: [m * 0.6, -0.8, -0.6], fist: 4 });

// -- On foot -----------------------------------------------------------------

{
  // Four steps: two that go off to the left, one across the other foot, and one that saves it on the right.
  const [seconds, length] = [2.6, 1.9];
  const loop = { part: "legs", seconds, repeats: true, travel: [0, length], blend: 0.35 };
  const walks = travelling(seconds, [0, length], acting({
    place: again(seconds, [[0, [-0.06, 0.8, 0]], [0.4, [0.08, 0.77, 0.3]], [0.9, [0.1, 0.8, 0.66]], [1.35, [0, 0.77, 0.98]], [1.8, [-0.14, 0.8, 1.26]], [2.2, [-0.17, 0.76, 1.58]]], [0, 0, length]),
    moves: again(seconds, [[0, [6, 8, 8, 0, -4]], [0.4, [10, 8, 10, 6, 9]], [0.9, [2, 6, 18, 10, 11]], [1.35, [13, 12, 6, 0, -3]], [1.8, [0, 5, 20, -8, -12]], [2.2, [9, 9, 10, -6, -9]]]),
    leftFoot: strides(1, seconds, length, [[0.15, 0.2, 0.3, 14], [1.4, -0.06, 1.18, -2]]),
    rightFoot: strides(-1, seconds, length, [[0.78, -0.04, 0.75, 4], [2.05, -0.3, 1.66, -18]]),
    leftHand: again(seconds, [[0, low(1)], [0.5, low(1, 0.1, 0.1)], [1, low(1, 0, 0)], [1.45, out(1, -0.12, 0.1)], [1.9, out(1, 0.02)]]),
    rightHand: again(seconds, [[0, low(-1, 0.04, 0.06)], [0.45, out(-1, -0.1, 0.12)], [0.95, out(-1, 0.05)], [1.5, low(-1, 0.02)], [2, low(-1)]]),
  }));
  make("drunk-walk", loop, walks);
}
{
  // Always about to fall over its own feet, with the arms behind it.
  const [seconds, length] = [1.52, 4.4];
  make("drunk-sprint", { part: "legs", seconds, repeats: true, travel: [0, length], blend: 0.25 }, travelling(seconds, [0, length], acting({
    place: again(seconds, [[0, [0.03, 0.74, 0]], [0.2, [0.1, 0.79, 0.6]], [0.4, [0.1, 0.72, 1.18]], [0.6, [0.04, 0.78, 1.74]], [0.78, [-0.06, 0.7, 2.24]], [0.98, [-0.14, 0.79, 2.84]], [1.16, [-0.14, 0.72, 3.38]], [1.36, [-0.05, 0.78, 3.95]]], [0, 0, length]),
    moves: again(seconds, [[0, [18, 9, -8, 0, 4]], [0.4, [24, 11, -14, 10, 12]], [0.78, [32, 14, -24, 0, 0]], [1.16, [14, 6, 2, -10, -13]]]),
    leftFoot: strides(1, seconds, length, [[0.02, 0.16, 0.24, 12], [0.8, 0.04, 2.5, 0]], { swing: 0.42, high: 0.34, kick: 62 }),
    rightFoot: strides(-1, seconds, length, [[0.4, 0.02, 1.42, 0], [1.18, -0.26, 3.64, -16]], { swing: 0.42, high: 0.34, kick: 62 }),
    leftHand: again(seconds, [[0, out(1, -0.1, -0.15)], [0.3, out(1, 0.25, 0.1)], [0.62, low(1, 0.12, 0.1)], [0.85, out(1, 0.1, 0.28)], [1.2, out(1, 0.3, 0)]]),
    rightHand: again(seconds, [[0, out(-1, 0.2, 0.2)], [0.34, low(-1, 0.1, 0.1)], [0.7, out(-1, 0.05, 0.28)], [1.05, out(-1, 0.22, -0.1)], [1.3, out(-1, -0.12, 0)]]),
  })));
}

// -- With something in the hands -----------------------------------------------

/** Hands on both sides of the box of items.mjs, which is 0.32 m wide. `tilt` lifts the left side. */
const onBox = (m, [x, y, z], tilt = 0) => ({ at: [x + m * 0.19, y - 0.05 + m * tilt, z - 0.09], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -1, -0.5], fist: 14 });
const CARRIED = [0, 1.08, 0.31];
const bottle = ([x, y, z], tilt = 0) => ({ at: [x, y, z], fingers: [0.35, tilt, 0.95], palm: [0.95, 0, -0.35], elbow: [-1, -0.7, -0.2], fist: 58 });
const TRUNK = { spine: [-2, 0, 0], chest: [-3, 0, 0], neck: [2, 0, 0], head: [3, 0, 0] };
{
  const seconds = 2.6;
  const box = keys(...again(seconds, [[0, [0, 0, 0, 0]], [0.5, [0.06, -0.03, 0, -0.04]], [1.1, [0.03, 0.05, 0.02, 0.02]], [1.5, [-0.03, -0.05, 0.03, 0.01]], [2, [-0.07, 0.01, 0, 0.05]]]));
  make("drunk-carry-box", { part: "torso", seconds, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
    const [x, y, z, tilt] = box(time);
    const at = [CARRIED[0] + x, CARRIED[1] + y, CARRIED[2] + z];
    return { ...TRUNK, chest: [-3, x * -60, 0], leftHand: onBox(1, at, tilt), rightHand: onBox(-1, at, tilt) };
  });
  const right = track(...again(seconds, [[0, bottle([-0.3, 1.08, 0.24])], [0.5, bottle([-0.42, 1.2, 0.18], 0.2)], [1.1, bottle([-0.34, 1.14, 0.26], -0.1)], [1.6, bottle([-0.24, 1.02, 0.3], -0.3)], [2.1, bottle([-0.3, 1.1, 0.26], 0.1)]]));
  const left = track(...again(seconds, [[0, low(1)], [0.6, low(1, 0.08, 0.08)], [1.45, out(1, -0.08, 0.1)], [2, low(1, 0.1, 0.12)]]));
  make("drunk-carry-small", { part: "torso", seconds, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => ({ ...TRUNK, leftHand: left(time), rightHand: right(time) }));
}
const STANDS = [0.17, -0.05];
const PLACE = [0, 0.82, 0.01];
const FIRST = [4, 6, 12, 0, 4];
const AT_FACE = (m) => ({ at: [m * 0.1, 1.55, 0.17], fingers: [-m * 0.4, 0.9, 0], palm: [-m * 0.2, 0, -1], elbow: [m * 0.9, -0.7, 0.2], fist: 8 });
{
  // It slips out of the left hand at 1.15 seconds. The arms stay where they were for a moment, and then the hands go to the head.
  const [seconds, gone, slips] = [4.6, 0.7, 1.15];
  const at = (x, y, z = CARRIED[2]) => [x, y, z];
  const empty = (m) => ({ ...onBox(m, [0, 1.12, 0.3]), palm: [-m * 0.4, 1, 0], fist: 5 });
  make("drunk-drop-box", { part: "whole", seconds, travel: [0, gone], next: "drunk-struggle", blend: 0.35, gun: NO_GUN }, travelling(seconds, [0, gone], acting({
    place: [[0, PLACE], [0.45, [0.1, 0.78, 0.3]], [0.9, [0.04, 0.8, 0.62]], [slips, [-0.05, 0.77, 0.72]], [1.5, [-0.03, 0.74, 0.62]], [2.2, [0.03, 0.8, 0.66]], [3.2, [-0.04, 0.81, 0.68]], [seconds, [0, 0.82, gone + 0.01]]],
    moves: [[0, FIRST], [0.45, [8, 6, 8, 0, 9]], [0.9, [3, 4, 14, 0, 6]], [slips, [14, 8, 10, 0, -10]], [1.45, [20, 16, 26, 0, -4]], [2.2, [12, 14, 34, 0, 3]], [2.7, [0, -2, -14, 0, 0]], [3.2, [2, 2, -4, 18, -4]], [3.7, [4, 6, 18, -14, 3]], [seconds, FIRST]],
    leftFoot: treads(1, [...STANDS, 10], [0.4, 0.24, 0.42, 14], [1.7, 0.2, gone - 0.08, 12]),
    rightFoot: treads(-1, [-STANDS[0], STANDS[1], -10], [0.85, -0.12, 0.72, -4], [1.4, -0.24, gone - 0.22, -16], [3.4, -0.17, gone - 0.05, -10]),
    leftHand: [[0, onBox(1, at(0, 1.08))], [0.45, onBox(1, at(0.05, 1.04), 0.04)], [0.9, onBox(1, at(0.02, 1.08), -0.05)], [slips, { ...onBox(1, at(0.04, 1), -0.08), fist: 5 }], [1.35, { ...empty(1), at: [0.24, 0.98, 0.4] }], [2.1, empty(1)], [2.6, AT_FACE(1)], [3.2, AT_FACE(1)], [3.7, low(1, 0.05)], [seconds, low(1)]],
    rightHand: [[0, onBox(-1, at(0, 1.08))], [0.45, onBox(-1, at(0.05, 1.04), 0.04)], [0.9, onBox(-1, at(0.02, 1.08), -0.05)], [slips, onBox(-1, at(0, 1.02), -0.06)], [1.35, { ...empty(-1), at: [-0.22, 1.05, 0.42] }], [2.1, empty(-1)], [2.6, AT_FACE(-1)], [3.2, AT_FACE(-1)], [3.75, low(-1, 0.05)], [seconds, low(-1)]],
  })));
}
{
  // Gone from the hand at 0.95 seconds, which it only finds out when it wants to drink.
  const [seconds, gone, slips] = [5, 0.7, 0.95];
  const mouth = { ...bottle([-0.13, 1.42, 0.2], 0.4), fist: 58 };
  const look = { at: [-0.16, 1.3, 0.32], fingers: [0.4, 0.7, 0.5], palm: [0.4, 0.2, -1], elbow: [-0.9, -0.9, 0], fist: 30 };
  make("drunk-drop-small", { part: "whole", seconds, travel: [0, gone], next: "drunk-struggle", blend: 0.35, gun: NO_GUN }, travelling(seconds, [0, gone], acting({
    place: [[0, PLACE], [0.45, [0.1, 0.78, 0.3]], [0.95, [-0.02, 0.78, 0.62]], [1.4, [-0.05, 0.81, 0.7]], [2, [0.03, 0.81, 0.68]], [3.4, [-0.05, 0.79, 0.68]], [seconds, [0, 0.82, gone + 0.01]]],
    moves: [[0, FIRST], [0.45, [8, 6, 8, 0, 9]], [0.95, [6, 6, 10, 10, -8]], [1.4, [2, 3, 6, 0, 3]], [1.95, [-6, -4, -20, 0, 0]], [2.35, [-4, -3, -14, 0, 0]], [2.7, [3, 8, 14, -8, 0]], [3.2, [3, 8, 16, -10, 4]], [3.7, [12, 14, 28, -34, -6]], [4.3, [8, 10, 24, 30, 4]], [seconds, FIRST]],
    leftFoot: treads(1, [...STANDS, 10], [0.4, 0.24, 0.42, 14], [1.4, 0.17, gone - 0.05, 10]),
    rightFoot: treads(-1, [-STANDS[0], STANDS[1], -10], [0.9, -0.14, 0.66, -4], [3.6, -0.24, gone - 0.12, -20], [4.8, -0.17, gone - 0.05, -10]),
    leftHand: [[0, low(1)], [0.5, low(1, 0.1, 0.1)], [1, out(1, -0.1)], [1.6, low(1)], [3.8, low(1, 0.1, 0.06)], [seconds, low(1)]],
    rightHand: [[0, bottle([-0.3, 1.08, 0.24])], [0.5, bottle([-0.42, 1.15, 0.2])], [slips - 0.05, bottle([-0.36, 1.02, 0.22], -0.4)], [slips + 0.1, { ...bottle([-0.34, 1.05, 0.22], -0.3), fist: 18 }], [1.45, { ...bottle([-0.3, 1.1, 0.26]), fist: 40 }], [1.95, mouth], [2.35, mouth], [2.7, look], [3.1, { ...look, palm: [0.9, 0.2, 0.4], fist: 5 }], [3.4, look], [4, low(-1, 0.1, 0.1)], [seconds, low(-1)]],
  })));
}
{
  // Both hands go down beside the box, it has to catch itself, and at the second try it comes up with too much of a swing. `takes` is when it has it.
  const [seconds, takes] = [5, 2.55];
  const lies = [0, 0.11, 0.5];
  const beside = (m, x) => world({ ...onBox(m, [lies[0] + x, lies[1] + 0.03, lies[2] + 0.02]), fist: 8 });
  make("drunk-pick-up-box", { part: "whole", seconds, next: "idle", blend: 0.35, gun: NO_GUN }, acting({
    place: [[0, PLACE], [0.5, [0.04, 0.8, 0]], [1.1, [0.09, 0.52, -0.06]], [1.45, [0.14, 0.5, 0]], [1.85, [-0.02, 0.6, -0.08]], [2.4, [0, 0.46, -0.08]], [takes + 0.1, [0, 0.46, -0.08]], [3.1, [0.02, 0.7, -0.05]], [3.5, [0.03, 0.81, -0.16]], [4, [-0.05, 0.8, -0.02]], [4.5, [0.03, 0.82, 0.01]], [seconds, [0, 0.84, 0]]],
    moves: [[0, FIRST], [0.5, [10, 10, 20, 0, 5]], [1.1, [50, 20, -8, 0, 8]], [1.45, [54, 20, -8, 0, 16]], [1.85, [38, 14, 0, 0, -10]], [2.4, [50, 22, -12, 0, 0]], [takes + 0.1, [50, 22, -14, 0, 0]], [3.1, [26, 8, -8, 0, 4]], [3.5, [-12, -4, 14, 0, 0]], [4, [8, 4, 6, 0, -7]], [4.5, [0, 0, 6, 0, 4]], [seconds, [0, -3, 3, 0, 0]]],
    leftFoot: treads(1, [...STANDS, 10], [1.55, 0.36, 0.06, 20], [2.15, 0.2, 0.08, 14], [3.55, 0.17, -0.3, 10], [4.4, 0.13, -0.05]),
    rightFoot: treads(-1, [-STANDS[0], STANDS[1], -10], [0.9, -0.2, -0.12, -14], [3.85, -0.22, -0.2, -12], [4.8, -0.13, -0.05]),
    leftHand: [[0, low(1)], [0.5, low(1, 0.05)], [1.1, beside(1, 0.26)], [1.3, beside(1, 0.28)], [1.8, out(1, -0.1, 0.1)], [2.35, beside(1, 0)], [takes + 0.05, beside(1, 0)], [3.2, onBox(1, CARRIED)], [4, onBox(1, CARRIED, 0.03)], [seconds, onBox(1, [0, 1.1, 0.31])]],
    rightHand: [[0, low(-1)], [0.5, low(-1, 0.05)], [1.1, beside(-1, 0.3)], [1.3, beside(-1, 0.3)], [1.8, low(-1, 0.15, 0.12)], [2.35, beside(-1, 0)], [takes + 0.05, beside(-1, 0)], [3.2, onBox(-1, CARRIED)], [4, onBox(-1, CARRIED, 0.03)], [seconds, onBox(-1, [0, 1.1, 0.31])]],
  }));
}
{
  // Pinches the air beside it twice with one hand on the knee, has it at 2.6 seconds, and holds it up as if it had won it.
  const [seconds, takes] = [5, 2.6];
  const lies = [-0.14, 0.44];
  const above_ = (x, lift, fist) => world({ at: [lies[0] + x, 0.12 + lift, lies[1] - 0.06], fingers: [0.1, -0.9, 0.4], palm: [0.4, -0.3, -0.8], elbow: [-0.9, 0, -0.3], fist });
  const knee = world({ at: [0.2, 0.5, 0.2], fingers: [-0.2, -0.75, 0.6], palm: [-0.2, -0.6, -0.8], elbow: [1, 0.2, -0.3], fist: 20 });
  make("drunk-pick-up-small", { part: "whole", seconds, next: "idle", blend: 0.35, gun: NO_GUN }, acting({
    place: [[0, PLACE], [0.5, [-0.04, 0.8, 0]], [1.15, [0, 0.52, -0.1]], [1.55, [-0.07, 0.5, -0.06]], [1.95, [0.06, 0.54, -0.1]], [takes, [-0.01, 0.49, -0.08]], [3.2, [0.02, 0.74, -0.06]], [3.6, [0, 0.82, -0.1]], [4.3, [0.05, 0.81, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, FIRST], [0.5, [10, 10, 22, -8, -5]], [1.15, [48, 22, -4, 0, -6]], [1.55, [50, 24, -4, 0, -13]], [1.95, [42, 18, 4, 0, 9]], [takes, [50, 24, -6, 0, -4]], [3.2, [22, 8, 4, 0, 6]], [3.6, [-8, -6, -10, 0, 0]], [4.2, [-4, -3, -10, -10, 5]], [seconds, [0, 1, 4, 0, 0]]],
    leftFoot: treads(1, [...STANDS, 10], [1, 0.2, 0.16, 14], [3.5, 0.17, -0.2, 10], [4.7, 0.13, -0.05]),
    rightFoot: treads(-1, [-STANDS[0], STANDS[1], -10], [1.8, -0.32, -0.14, -18], [4.1, -0.13, -0.05]),
    leftHand: [[0, low(1)], [0.6, low(1)], [1.15, knee], [2.7, knee], [3.3, low(1, 0.1, 0.08)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, low(-1)], [0.6, low(-1, 0.05)], [1.15, above_(-0.12, 0.06, 5)], [1.35, above_(-0.12, 0.02, 45)], [1.6, above_(-0.1, 0.1, 40)], [1.8, above_(0.14, 0.08, 5)], [2, above_(0.13, 0.02, 45)], [2.2, above_(0.08, 0.1, 5)], [takes - 0.08, above_(0, 0, 8)], [takes + 0.05, above_(0, 0, 58)], [3.3, bottle([-0.28, 1.1, 0.26])], [3.75, bottle([-0.24, 1.5, 0.3])], [4.2, bottle([-0.24, 1.5, 0.3])], [seconds, bottle([-0.28, 1.1, 0.24])]],
  }));
}

// -- Over things that are higher than they looked ----------------------------------

const wakes = animations["wake-up-back"];
{
  // A wall as in "vault", 1 m high with its middle 1.1 m ahead. The shins hit it, it hangs over it on its belly, slides back, and sits down hard at 3.15 seconds.
  const [sits, joins] = [3.15, 1.5];
  const seconds = 3.6 + wakes.seconds - joins;
  const over = (m) => world({ at: [m * 0.26, 0.72, 1.36], fingers: [0, -1, 0.1], palm: [0, 0, -1], elbow: [m, 0.6, 0.6], fist: 12 });
  const top = (m) => world({ at: [m * 0.24, 1.06, 1.02], fingers: [0, 0, 1], palm: [0, -1, 0], elbow: [m, 0, -0.6], fist: 5 });
  const back = (m) => world({ at: [m * 0.34, 0.09, -0.18], fingers: [m * 0.4, 0, 0.5], palm: [0, -1, 0], elbow: [m, 0, -0.5], fist: 5 });
  const fails = acting({
    place: [[0, PLACE], [0.3, [0.05, 0.76, 0.25]], [0.52, [0, 0.68, 0.44]], [0.75, [0, 1, 0.66]], [0.95, [0, 1.12, 0.84]], [1.05, [0, 1.08, 0.86]], [1.3, [0.02, 1.13, 0.88]], [1.9, [-0.02, 1.13, 0.86]], [2.3, [0, 0.98, 0.7]], [2.6, [0.04, 0.78, 0.5]], [2.9, [0.02, 0.52, 0.28]], [sits, [0, 0.13, 0.12]], [sits + 0.1, [0, 0.16, 0.11]], [3.6, [0, 0.14, 0.1]]],
    moves: [[0, FIRST], [0.3, [12, 8, 0, 0, 5]], [0.52, [28, 14, -20, 0, 0]], [0.75, [34, 8, -20, 0, 0]], [0.95, [70, 14, -20, 0, 0]], [1.05, [80, 24, 16, 0, 0]], [1.4, [82, 26, 20, 10, 3]], [1.9, [80, 22, 0, -10, -3]], [2.3, [48, 14, -10, 0, 0]], [2.6, [12, 10, 10, 0, 6]], [2.9, [2, 14, 20, 0, 0]], [sits, [-26, 24, 26, 0, 0]], [sits + 0.12, [-30, 12, -6, 0, 0]], [3.6, [-24, 15, 16, 0, 0]]],
    leftFoot: [...treads(1, [...STANDS, 10], [0.25, 0.16, 0.38]), [0.55, { at: [0.14, 0.13, 0.36], turn: [30, 6] }], [0.8, { at: [0.12, 0.62, 0.72], turn: [30, 6] }], [1, { at: [0.12, 0.55, 0.64], turn: [70, 6] }], [1.2, { at: [0.13, 0.82, 0.32], turn: [95, 6] }], [1.45, { at: [0.13, 0.52, 0.46], turn: [85, 6] }], [1.7, { at: [0.13, 0.85, 0.3], turn: [95, 6] }], [2, { at: [0.13, 0.5, 0.5], turn: [70, 6] }], [2.35, { at: [0.14, 0.12, 0.62], turn: [10, 8] }], [2.65, { at: [0.15, 0.095, 0.62], turn: [0, 8] }], [3.6, { at: [0.17, 0.095, 0.6], turn: [-8, 8], knee: [0.3, 1, 0.3] }]],
    rightFoot: [...treads(-1, [-STANDS[0], STANDS[1], -10], [0.5, -0.13, 0.5]), [0.62, { at: [-0.13, 0.13, 0.5], turn: [35, -6] }], [0.85, { at: [-0.12, 0.5, 0.6], turn: [50, -6] }], [1.1, { at: [-0.13, 0.5, 0.5], turn: [80, -6] }], [1.35, { at: [-0.13, 0.85, 0.3], turn: [95, -6] }], [1.6, { at: [-0.13, 0.5, 0.46], turn: [85, -6] }], [1.85, { at: [-0.13, 0.8, 0.34], turn: [90, -6] }], [2.2, { at: [-0.14, 0.14, 0.6], turn: [20, -8] }], [2.45, { at: [-0.16, 0.095, 0.5], turn: [0, -8] }], [3.6, { at: [-0.17, 0.095, 0.52], turn: [-4, -8], knee: [-0.3, 1, 0.3] }]],
    leftHand: [[0, low(1)], [0.35, out(1, 0)], [0.75, top(1)], [0.95, top(1)], [1.15, over(1)], [1.75, over(1)], [2.15, top(1)], [2.4, top(1)], [2.75, out(1, 0.2, 0.2)], [sits + 0.05, back(1)], [3.6, back(1)]],
    rightHand: [[0, low(-1)], [0.35, out(-1, 0.1)], [0.75, top(-1)], [0.95, top(-1)], [1.15, over(-1)], [1.75, over(-1)], [2.15, top(-1)], [2.4, top(-1)], [2.75, out(-1, 0.25, 0.2)], [sits + 0.05, back(-1)], [3.6, back(-1)]],
  });
  make("drunk-vault-fail", { part: "whole", seconds, travel: [0, wakes.travel[1]], next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.3, "right"]] }, travelling(seconds, [0, wakes.travel[1]], oneThen(fails, 3.6, (time) => seenIn("wake-up-back")(joins + time), 0.4)));
}
{
  // A window as in "window-dive", 1.3 m ahead. It jumps too high, the forehead meets the top of the frame at 0.72 seconds, and it lands flat on its back at 1.2.
  const [hits, lands, stays] = [0.72, 1.2, 2];
  const seconds = stays + wakes.seconds;
  const forehead = { at: [-0.12, 1.6, 0.17], fingers: [0.5, 0.85, 0], palm: [0.2, 0, -1], elbow: [-0.9, -0.7, 0.2], fist: 10 };
  const reach = (m) => world({ at: [m * 0.24, 1.5, 1.12], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], elbow: [m, -0.5, 0], fist: 8 });
  const fails = landing(acting({
    place: [[0, PLACE], [0.28, [-0.04, 0.74, 0.3]], [0.45, [0, 0.66, 0.5]], [0.6, [0, 1.05, 0.72]], [hits, [0, 1.3, 0.84]], [0.85, [0, 1.22, 0.8]], [1.02, [0, 0.75, 0.5]], [lands, [0, 0.23, 0.14]], [lands + 0.1, [0, 0.24, 0.12]], [lands + 0.3, [0, 0.14, 0.1]], [stays, [0, 0.14, 0.1]]],
    moves: [[0, FIRST], [0.28, [16, 8, -8, 0, -4]], [0.45, [28, 14, -30, 0, 0]], [0.6, [16, 4, -14, 0, 0]], [hits, [8, 2, -6, 0, 0]], [0.8, [-14, -4, -44, 0, 0]], [1.02, [-60, 6, 10, 0, 0]], [lands, [-86, 0, 6, 0, 0]], [lands + 0.12, [-86, 6, 20, 0, 0]], [lands + 0.35, [-88, 1, 3, 0, 0]], [stays, [-88, 1, 3, 0, 0]]],
    leftFoot: [...treads(1, [...STANDS, 10], [0.25, 0.14, 0.36]), [0.35, { at: [0.14, 0.095, 0.36], turn: [0, 6] }], [0.55, { at: [0.13, 0.5, 0.62], turn: [40, 6] }], [hits, { at: [0.12, 0.98, 0.98], turn: [0, 6] }], [0.88, { at: [0.13, 1.15, 1.02], turn: [-40, 6], knee: [0.2, 1, 0.5] }], [1.05, { at: [0.15, 0.9, 1], turn: [-60, 10], knee: [0.2, 1, 0.3] }], [lands + 0.05, { at: [0.17, 0.4, 0.82], turn: [-66, 20], knee: [0.3, 1, 0] }], [lands + 0.3, ON_BACK.leftFoot]],
    rightFoot: [...treads(-1, [-STANDS[0], STANDS[1], -10], [0.44, -0.12, 0.56]), [0.52, { at: [-0.12, 0.13, 0.56], turn: [40, -6] }], [hits, { at: [-0.12, 0.6, 0.6], turn: [50, -6] }], [0.9, { at: [-0.13, 0.75, 0.9], turn: [0, -6], knee: [-0.2, 0.7, 0.7] }], [1.05, { at: [-0.16, 0.66, 0.98], turn: [-50, -14], knee: [-0.3, 1, 0.3] }], [lands + 0.05, { at: [-0.2, 0.3, 0.8], turn: [-60, -30], knee: [-0.7, 1, 0] }], [lands + 0.28, ON_BACK.rightFoot]],
    leftHand: [[0, low(1)], [0.35, low(1, 0.1)], [0.62, reach(1)], [hits, reach(1)], [0.95, out(1, 0.2, 0.25)], [lands + 0.05, ON_BACK.leftHand], [stays, ON_BACK.leftHand]],
    rightHand: [[0, low(-1)], [0.35, low(-1, 0.1)], [0.62, reach(-1)], [hits, reach(-1)], [0.95, out(-1, 0.25, 0.25)], [lands + 0.05, ON_BACK.rightHand], [stays, ON_BACK.rightHand]],
  }), lands + 0.1, lands + 0.5, ON_BACK);
  const holdsHead = (time) => {
    const pose = seenIn("wake-up-back")(time);
    const [t] = keys([2.7, [0]], [3.2, [1]], [3.9, [1]], [wakes.seconds, [0]])(time);
    return t === 0 ? pose : { ...pose, rightHand: handOver(pose.rightHand, inWorld(pose, forehead), t) };
  };
  make("drunk-window-fail", { part: "whole", seconds, travel: [0, wakes.travel[1]], next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.3, "right"]] }, travelling(seconds, [0, wakes.travel[1]], oneThen(fails, stays, holdsHead, 0.2)));
}
