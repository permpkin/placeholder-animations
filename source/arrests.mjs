// Taking somebody prisoner: demands with the gun up, hands in the air, handcuffs for hands that are up there, and moving somebody who wears them.
import { around, BELT, CUFFED, cuffed, cuffing, leans, looks, LOOPS, named, NO_GUN, SIDES, STAND, waits, walks, wristOf } from "./cuffs.mjs";
import { above, add, animations, keys, make, mirrored, mix, pointOn, rotated, smooth, step, track, travelling, turning, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_FRONT, onGround } from "./together.mjs";
import "./vehicles.mjs";

export const hands = (handOf) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, handOf(m)]));
/** Trembling, in parts of what is given. Too fast to follow. */
export const tremble = (time) => wave(time * 5) * 0.6 + wave(time * 3, 0.3) * 0.4;

// -- Demands -----------------------------------------------------------------

/** The gun in one hand, straight at somebody ahead, with its stock in front of the shoulder. */
export const POINTS = { at: [-0.17, 1.315, 0.33], along: [0.12, 0, 1], up: [0, 1, 0], elbow: [-1, -0.6, -0.2] };
const BACK = { ...POINTS, at: [-0.17, 1.3, 0.3], along: [0.12, 0.05, 1] };
export function demand(name, seconds, hand, gun, body) {
  const [left, right, moves] = [track(...hand), track(...gun), keys(...body)];
  make(name, { part: "torso", seconds, blend: 0.2 }, (time) => {
    const [lean, turn, nod, tilt] = moves(time);
    return { spine: [lean, turn * 0.4, 0], chest: [lean, turn * 0.6, 0], neck: [nod * 0.4, -turn * 0.4, tilt * 0.4], head: [nod * 0.6, -turn * 0.6, tilt * 0.6], gun: right(time), leftHand: left(time) };
  });
}
{
  // The open hand shows twice where hands belong: from the belly to above the head. The gun jerks up with it.
  const low = { at: [0.3, 1.16, 0.3], fingers: [0.1, 0.1, 1], palm: [0, 1, -0.1], elbow: [0.8, -1, -0.2], fist: "open" };
  const high = { at: [0.36, 1.74, 0.16], fingers: [0.05, 0.9, 0.35], palm: [0, 0.35, -0.9], elbow: [1, -0.5, 0.2], fist: "flat" };
  const jerk = { ...POINTS, at: [-0.17, 1.345, 0.35], along: [0.12, 0.1, 1] };
  const [still, up, down] = [[4, -14, 0, 0], [0, -8, -6, 3], [7, -16, 5, -2]];
  demand("demand-hands-up", 2.4, [[0, low], [0.3, low], [0.55, high], [0.75, high], [0.98, low], [1.2, high], [1.95, high], [2.4, low]],
    [[0, BACK], [0.25, POINTS], [0.4, POINTS], [0.55, jerk], [0.75, POINTS], [1.05, POINTS], [1.2, jerk], [1.5, POINTS], [2.4, BACK]],
    [[0, still], [0.3, down], [0.55, up], [0.98, down], [1.2, up], [1.7, still], [2.4, still]]);
}
{
  // Slaps the back of its own head twice, with the elbow out to the side.
  const low = { at: [0.3, 1.2, 0.28], fingers: [0.1, 0.4, 1], palm: [0, 0.6, -0.6], elbow: [0.8, -1, -0.2], fist: 0 };
  const behind = { at: [0.17, 1.62, -0.1], fingers: [-1, 0.35, -0.15], palm: [-0.1, 0, 1], elbow: [1, 0.2, -0.1], fist: 5 };
  const off = { ...behind, at: [0.27, 1.66, -0.12] };
  const [still, down, up] = [[4, -10, 0, 0], [6, -12, 4, 0], [1, -4, 6, 6]];
  demand("demand-hands-head", 2.4, [[0, low], [0.25, low], [0.65, behind], [0.85, off], [1.02, behind], [1.6, behind], [2.4, low]],
    [[0, BACK], [0.3, POINTS], [1.75, POINTS], [2.4, BACK]], [[0, still], [0.25, down], [0.65, up], [1.02, up], [1.6, still], [2.4, still]]);
}
{
  // The flat hand stops somebody, the gun comes forward for the threat, and both hands end up on it.
  const drawn = { at: [0.2, 1.34, 0.2], fingers: [0, 1, 0.1], palm: [0, 0, 1], elbow: [0.9, -0.8, 0], fist: "open" };
  const out = { ...drawn, at: [0.2, 1.46, 0.4], fingers: [0, 1, -0.15] };
  const onGun = { at: [0.05, 1.28, 0.44], fingers: [-0.6, 0.2, 0.75], palm: [-0.2, 1, 0], elbow: [0.6, -1, -0.1], fist: 40 };
  const threat = { ...POINTS, at: [-0.1, 1.325, 0.34], along: [0.26, 0, 1] };
  demand("demand-stop", 2.6, [[0, drawn], [0.2, drawn], [0.36, out], [0.5, { ...out, at: [0.2, 1.45, 0.37] }], [0.62, out], [1.15, out], [1.45, onGun], [2.6, onGun]],
    [[0, BACK], [0.36, BACK], [1.15, BACK], [1.45, threat], [1.62, { ...threat, at: [-0.1, 1.32, 0.31] }], [2.6, threat]],
    [[0, [1, -8, 0, 0]], [0.2, [-3, -4, -4, 0]], [0.36, [8, -18, 4, 0]], [0.7, [6, -16, 0, 0]], [1.15, [5, -14, 0, 0]], [1.45, [9, -20, 5, 6]], [1.95, [8, -19, 4, 7]], [2.6, [7, -18, 4, 6]]]);
}

// -- Threats with the gun ----------------------------------------------------

{
  // The barrel points up from the chest by as much as the back leans, so that it stays on the other one.
  /** The other hand on a gun, below its barrel. */
  const under = ({ at, along }) => ({ at: add(at, [0.16, along[1] * 0.2 - 0.05, 0.13]), fingers: [-0.6, 0.2 + along[1] * 0.6, 0.75], palm: [-0.2, 1, 0], elbow: [0.6, -1, -0.1], fist: 40 });
  const level = { ...POINTS, at: [-0.11, 1.33, 0.31], along: [0.24, 0.16, 1] };
  const both = (guns) => [guns.map(([time, gun]) => [time, under(gun)]), guns];
  {
    // Thrusts the barrel at the other one twice, the second time further, with all its weight behind it.
    const [drawn, jab, far] = [{ ...level, at: [-0.1, 1.3, 0.26], along: [0.4, 0, 1] }, { ...level, at: [-0.12, 1.39, 0.36], along: [0.18, 0.4, 1] }, { ...level, at: [-0.1, 1.43, 0.4], along: [0.12, 0.62, 1] }];
    const [still, coil, lunge, deep] = [[5, -14, 0, 0], [-1, -26, -2, 0], [11, -10, 5, 3], [16, -6, 7, 6]];
    demand("threaten-jab", 2.2, ...both([[0, level], [0.28, drawn], [0.42, jab], [0.62, { ...jab, at: [-0.13, 1.37, 0.33] }], [0.86, drawn], [1, far], [1.5, { ...far, at: [-0.1, 1.39, 0.41] }], [2.2, level]]),
      [[0, still], [0.28, coil], [0.42, lunge], [0.62, lunge], [0.86, coil], [1, deep], [1.5, deep], [2.2, still]]);
  }
  {
    // Flicks the barrel up three times to say where the hands belong, and then goes down behind the sights.
    const [low, high] = [{ ...level, at: [-0.11, 1.3, 0.3], along: [0.28, -0.1, 1] }, { ...level, at: [-0.15, 1.4, 0.27], along: [0.22, 0.42, 1] }];
    const sights = { ...level, at: [-0.11, 1.43, 0.3], along: [0.3, 0.4, 1] };
    const [still, down, up, aims] = [[5, -14, 0, 0], [8, -16, 5, 0], [1, -12, -8, 0], [11, -18, 3, 9]];
    demand("threaten-flick", 2.4, ...both([[0, level], [0.2, low], [0.36, high], [0.54, low], [0.7, high], [0.88, low], [1.04, high], [1.4, sights], [2, sights], [2.4, level]]),
      [[0, still], [0.2, down], [0.36, up], [0.54, down], [0.7, up], [0.88, down], [1.04, up], [1.4, aims], [2, aims], [2.4, still]]);
  }
  {
    // Holds the gun on the other one with one arm, stabs a finger at that one, and then twice at the ground.
    const finger = { fingers: [-0.05, 0.1, 1], palm: [-0.4, -1, 0], elbow: [1, -0.5, -0.2], fist: "point" };
    const [back, there] = [{ ...finger, at: [0.27, 1.4, 0.2] }, { ...finger, at: [0.14, 1.45, 0.53] }];
    const [raised, ground] = [{ ...finger, at: [0.28, 1.4, 0.34], fingers: [0, -0.2, 1] }, { ...finger, at: [0.29, 1.08, 0.38], fingers: [0, -1, 0.45], palm: [-0.5, -0.4, -0.8] }];
    const [still, coil, points, falls] = [[4, -14, 0, 0], [0, -20, -4, 0], [10, -26, 4, 4], [13, -18, 8, -3]];
    demand("threaten-point", 2.6, [[0, under(level)], [0.25, back], [0.42, there], [0.95, { ...there, at: [0.15, 1.44, 0.49] }], [1.15, raised], [1.3, ground], [1.48, raised], [1.63, ground], [2, ground], [2.6, under(level)]],
      [[0, level], [0.25, BACK], [0.42, { ...POINTS, along: [0.42, 0.36, 1] }], [0.95, { ...POINTS, along: [0.42, 0.36, 1] }], [1.3, { ...POINTS, along: [0.3, 0.45, 1] }], [2, { ...POINTS, along: [0.3, 0.45, 1] }], [2.6, level]],
      [[0, still], [0.25, coil], [0.42, points], [0.95, points], [1.15, still], [1.3, falls], [1.48, still], [1.63, falls], [2, falls], [2.6, still]]);
  }
}

// -- Hands in the air --------------------------------------------------------

export const UP = (m) => ({ at: [m * 0.37, 1.69, 0.03], fingers: [m * 0.12, 1, 0.05], palm: [0, 0, 1], elbow: [m, -0.55, 0], fist: "open" });
/** Both hands locked behind the head. */
export const LOCKED = (m) => ({ at: [m * 0.115, 1.55, -0.16], fingers: [-m, 0.28, 0.02], palm: [-m * 0.1, 0.1, 1], elbow: [m, 0.05, -0.15], fist: m > 0 ? 28 : 12 });
/** On both knees. */
const knelt = (m) => ({ at: [m * 0.14, 0.16, -0.32], turn: [100, m * 6], knee: [m * 0.15, -1, 0.6] });
export const KNEELS = { place: above([0, 0.48, 0.07]), hips: [2, 0, 0], spine: [1, 0, 0], chest: [0, 0, 0], neck: [1, 0, 0], head: [2, 0, 0], leftFoot: knelt(1), rightFoot: knelt(-1) };
/** Arms get heavy and sink, and it notices and lifts them again. The eyes go from one side to the other. */
export function holdsUp(base, seconds, shakes, [nod, look]) {
  const sinks = keys([0, [0]], [seconds * 0.55, [1]], [seconds * 0.63, [-0.25]], [seconds * 0.75, [0]], [seconds, [0]]);
  const eyes = keys([0, [0, 0]], [seconds * 0.15, [0, 0]], [seconds * 0.24, [nod, look]], [seconds * 0.4, [nod, look]], [seconds * 0.5, [0, 0]], [seconds * 0.75, [0, -look]], [seconds * 0.86, [0, -look]], [seconds, [0, 0]]);
  return (time) => {
    const breath = wave((time * 2) / seconds);
    const [t] = sinks(time);
    const by = tremble(time) * shakes;
    const pose = looks(leans(base, [0, -breath * 1.4]), [...eyes(time), by]);
    return { ...pose, ...hands((m) => ({ ...UP(m), at: add(UP(m).at, [m * t * 0.02 + by * 0.006, -t * 0.07 + breath * 0.004, 0]) })) };
  };
}
export const STANDS_UP = holdsUp(leans(STAND, [0, -2]), 6, 0, [6, 22]);
export const KNEELS_UP = holdsUp(KNEELS, 6, 1, [-10, 26]);
const ARMS = { part: "torso", repeats: true, blend: 0.3, gun: NO_GUN };
/** Only what the upper body does in a pose, as far as it differs from that of the legs below. */
const upper = ({ place, hips, leftFoot, rightFoot, ...pose }, legs) => ({ ...pose, ...Object.fromEntries(["spine", "chest", "neck", "head"].map((bone) => [bone, pose[bone].map((v, i) => v - legs[bone][i])])) });
/** Arms that go on by themselves, over whatever the legs do, and the legs of somebody who stands there like that. */
export function raised(arms, pose, seconds, legs, poseAt) {
  make(arms, { ...ARMS, seconds }, (time) => upper(poseAt(time), legs(time)));
  make(pose, { part: "legs", seconds, repeats: true, blend: 0.3, gun: NO_GUN, torso: arms }, (time) => ({ ...poseAt(0), ...legs(time) }));
}
raised("hands-up", "hands-up-idle", 6, () => leans(STAND, [0, -2]), STANDS_UP);
make("hands-up-crouch", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, KNEELS_UP);
{
  // Caught in the open by shots: bent, with weak knees, the head between the shoulders and the hands half up. All of it shakes, in waves.
  const seconds = 4;
  const SLOUCHED = {
    ...STAND, place: above([0, 0.77, -0.03]), hips: [10, 0, 0], spine: [13, 0, 0], chest: [13, 0, 0], neck: [10, 0, 0], head: [12, 0, 0],
    leftFoot: { ...step(0.13, 0.04, 0, 0, -6), knee: [-0.15, 0, 1] }, rightFoot: { ...step(-0.13, -0.05, 0, 0, 6), knee: [0.15, 0, 1] },
  };
  const WEAK = (m) => ({ at: [m * 0.33, 1.7, -0.03], fingers: [m * 0.15, 1, -0.25], palm: [0, 0.25, 1], elbow: [m, -0.8, 0.15], fist: 12 });
  const waves = keys([0, [0.75]], [0.7, [1.25]], [1.5, [0.7]], [2.4, [1.3]], [3.2, [0.8]], [seconds, [0.75]]);
  // A peek up to one side, and down again at once.
  const peeks = keys([0, [0, 0]], [1.5, [0, 0]], [1.75, [-22, 20]], [2.25, [-22, 20]], [2.45, [4, 0]], [3.1, [0, -8]], [seconds, [0, 0]]);
  const shaking = (time) => {
    const by = tremble(time) * waves(time)[0];
    const other = tremble(time + 0.37) * waves(time)[0];
    const pose = looks(leans(SLOUCHED, [by * 0.6, other * 1.2]), [...peeks(time), by * 2.2]);
    return {
      ...pose, place: add(pose.place, [by * 0.006, other * 0.006, 0]), leftShoulder: [0, 0, 12 + other], rightShoulder: [0, 0, -12 - by],
      ...hands((m) => ({ ...WEAK(m), at: add(WEAK(m).at, [(m > 0 ? by : other) * 0.014, (m > 0 ? other : by) * 0.012, 0]) })),
    };
  };
  // The knees give way with the legs, and the arms and the head shake by themselves.
  raised("hands-up-shake", "hands-up-shaking", seconds, (time) => ({ ...SLOUCHED, place: shaking(time).place }), shaking);

  // Out of a sprint. The left foot stops it at 0.16 seconds, everything above it goes on and then jerks back, and the arms fly up.
  const [stops, travel] = [1.4, [0, 0.8]];
  const at = (z) => ({ ...SLOUCHED, place: add(SLOUCHED.place, [0, 0, z]) });
  const place = keys([0, [0, 0.8, 0]], [0.16, [0, 0.76, 0.42]], [0.36, [0.02, 0.7, 0.74]], [0.6, [0, 0.79, 0.7]], [0.95, [0, 0.75, 0.77]], [stops, [0, 0.77, 0.77]]);
  const bends = keys([0, [16, 5, 0]], [0.16, [8, 8, 6]], [0.36, [14, 20, 18]], [0.6, [-2, 2, -14]], [0.95, [12, 15, 14]], [stops, [10, 13, 11]]);
  const left = track([0, { at: [0.1, 0.2, 0.42], turn: [-8, 4], knee: [0, 0, 1] }], [0.16, step(0.13, 0.84, 0, 0, -2)], [stops, { ...step(0.13, 0.84, 0, 0, -6), knee: [-0.15, 0, 1] }]);
  const right = track([0, { at: [-0.1, 0.4, -0.35], turn: [60, -4], knee: [0, 0, 1] }], [0.2, { at: [-0.12, 0.3, 0.2], turn: [45, 0], knee: [0, 0, 1] }], [0.46, step(-0.15, 0.56, 0, 0, 4)], [0.72, step(-0.15, 0.56, 0, 0, 4)], [0.84, step(-0.14, 0.66, 0.05, 0, 5)], [0.96, step(-0.13, 0.75, 0, 0, 6)], [stops, { ...step(-0.13, 0.75, 0, 0, 6), knee: [0.15, 0, 1] }]);
  const arm = (m) => track([0, { at: [m * 0.27, 1.08, m * 0.18], fingers: [0, 0.3, 1], palm: [-m, -0.2, 0], elbow: [m * 0.6, -0.6, -1], fist: 25 }], [0.3, { at: [m * 0.36, 1.3, 0.3], fingers: [m * 0.4, 0.7, 0.7], palm: [0, -0.3, 1], elbow: [m, -0.8, -0.2], fist: -10 }], [0.58 + (m > 0 ? 0 : 0.07), { at: [m * 0.38, 1.72, 0.1], fingers: [m * 0.3, 1, 0], palm: [0, 0, 1], elbow: [m, -0.4, 0], fist: -20 }], [1.05, WEAK(m)], [stops, WEAK(m)]);
  const [ofLeft, ofRight] = [arm(1), arm(-1)];
  const settles = smooth(0.6, stops);
  make("surrender-freeze", { part: "whole", seconds: stops, travel, next: "hands-up-shaking", blend: 0.12, gun: NO_GUN }, travelling(stops, travel, (time) => {
    const [hips, up, head] = bends(time);
    const t = settles(time);
    const end = shaking(time - stops + seconds);
    const pose = { ...at(0), place: above(place(time)), hips: [hips, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head, 0, 0], head: [head, 0, 0] };
    const shift = (hand, aim) => ({ ...hand, at: mix(hand.at, aim.at, t) });
    return {
      ...mixed(pose, { ...end, place: add(end.place, [0, 0, travel[1]]) }, t), leftShoulder: [0, 0, 12 * t], rightShoulder: [0, 0, -12 * t],
      leftFoot: left(time), rightFoot: right(time), leftHand: shift(ofLeft(time), end.leftHand), rightHand: shift(ofRight(time), end.rightHand),
    };
  }));
}
/** Empty palms towards whoever has the gun. */
const SHOWN = (m) => ({ at: [m * 0.3, 1.24, 0.32], fingers: [m * 0.15, 0.85, 0.5], palm: [0, -0.2, 1], elbow: [m, -0.9, -0.2], fist: "open" });
const hangs = (m) => LOOSE[m > 0 ? "leftHand" : "rightHand"];
{
  // Shows the hands, waits whether that is enough, and goes down so slowly that nobody gets nervous. One knee finds the ground at 2.55 seconds, and the other one at 3.25.
  const seconds = 3.7;
  const end = KNEELS_UP(0);
  const goes = keys([0, [0]], [0.9, [0.02]], [1.7, [0.42]], [2.05, [0.5]], [2.55, [1.02]], [2.75, [0.98]], [seconds, [1]]);
  const nods = keys([0, [0, 0]], [0.35, [-8, 0]], [0.9, [-4, 0]], [1.7, [16, -6]], [2.1, [-6, 0]], [2.6, [12, 0]], [seconds, [0, 0]]);
  const bends = keys([0, [0]], [0.4, [-6]], [0.9, [-2]], [1.7, [10]], [2.55, [8]], [seconds, [0]]);
  const right = track([0, STAND.rightFoot], [0.95, STAND.rightFoot], [1.25, { at: [-0.13, 0.17, -0.2], turn: [30, -4], knee: [-0.1, 0, 1] }], [1.55, { at: [-0.13, 0.17, -0.33], turn: [45, -4], knee: [-0.2, -0.1, 1] }], [2.55, end.rightFoot]);
  const left = track([0, STAND.leftFoot], [1.6, STAND.leftFoot], [1.82, { at: [0.13, 0.14, 0.1], turn: [-4, 8], knee: [0.15, 0, 1] }], [2.05, step(0.14, 0.24, 0, 0, 8)], [2.7, step(0.14, 0.24, 0, 0, 8)], [2.95, { at: [0.15, 0.19, 0.02], turn: [45, 8], knee: [0.15, -0.3, 1] }], [3.25, end.leftFoot]);
  const [shows, lifts] = [smooth(0.08, 0.45), smooth(0.9, 1.75)];
  const toes = keys([1.25, [0]], [2.55, [-52]]);
  make("surrender-crouch", { part: "whole", seconds, next: "hands-up-crouch", blend: 0.2, gun: NO_GUN }, (time) => {
    const by = tremble(time);
    const pose = looks(leans(mixed(STAND, end, goes(time)[0]), [0, bends(time)[0]]), nods(time));
    return onGround({ ...pose, head: add(pose.head, [0, 0, by * 0.8]), leftFoot: left(time), rightFoot: { ...right(time), toes: toes(time)[0] }, ...hands((m) => {
      const hand = handOver(handOver({ ...hangs(m), fist: 0 }, SHOWN(m), shows(time)), UP(m), lifts(time));
      return { ...hand, at: add(hand.at, [by * 0.005, 0, 0]) };
    }) });
  });
}
{
  // Throws the arms out, lets them slap against the thighs at 0.62 seconds, shakes the head at the ground, and only then the hands go up, one after the other.
  const seconds = 3.1;
  const flung = (m) => ({ at: [m * 0.5, 1.16, 0.2], fingers: [m * 0.6, 0.1, 0.8], palm: [0, 0.9, 0.4], elbow: [m * 0.8, -1, -0.3], fist: "open" });
  const slapped = (m) => ({ at: [m * 0.25, 0.92, 0.06], fingers: [0, -1, 0.1], palm: [-m, 0, 0], elbow: [m, 0, -0.8], fist: 5 });
  const hand = (m, late) => track([0, hangs(m)], [0.3, flung(m)], [0.42, flung(m)], [0.62, slapped(m)], [0.72, { ...slapped(m), at: add(slapped(m).at, [m * 0.03, 0.03, 0]) }], [0.85, slapped(m)], [1.6 + late, slapped(m)], [2 + late, { at: [m * 0.47, 1.36, 0.16], fingers: [m * 0.5, 0.6, 0.5], palm: [0, 0.1, 1], elbow: [m, -0.8, -0.2], fist: 0 }], [2.4 + late, { ...UP(m), at: add(UP(m).at, [0, 0.03, 0]) }], [2.65 + late, UP(m)]);
  const [ofLeft, ofRight] = [hand(1, 0.18), hand(-1, 0)];
  // Hips, chest, nod, look and tilt.
  const moves = keys([0, [0, 0, 0, 0, 0]], [0.3, [-3, -9, -16, 0, 4]], [0.62, [3, 9, 10, 0, 0]], [0.95, [2, 9, 24, -22, 0]], [1.17, [2, 9, 24, 22, 0]], [1.39, [2, 9, 24, -18, 0]], [1.65, [1, 6, 18, 0, 0]], [2, [-1, -8, -4, 24, 5]], [2.5, [0, 3, 4, 20, 5]], [seconds, [0, -2, 0, 0, 0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.3, [0.02, 0.845, 0.02]], [0.62, [0, 0.82, -0.01]], [1.3, [0.05, 0.825, -0.01]], [2.1, [0.05, 0.835, 0]], [seconds, [0, 0.84, 0]]);
  const end = STANDS_UP(0);
  const settles = smooth(2.5, seconds);
  make("surrender-stand", { part: "whole", seconds, next: "hands-up-idle", blend: 0.2, gun: NO_GUN }, (time) => {
    const [lean, chest, ...head] = moves(time);
    const pose = looks(leans(STAND, [lean, chest]), head);
    return { ...mixed({ ...pose, place: above(hips(time)) }, end, settles(time)), leftFoot: STAND.leftFoot, rightFoot: STAND.rightFoot, leftHand: ofLeft(time), rightHand: ofRight(time) };
  });
}

// -- Handcuffs for somebody with the hands behind the head ------------------------

/** Around the shoulder, on the way from the head to the back. */
const OUT = (m) => ({ at: [m * 0.52, 1.24, -0.12], fingers: [m, -0.35, -0.1], palm: [0, -1, 0.1], elbow: [m * 0.3, -0.2, -1], fist: 15 });
const winces = (pose, force, side) => looks(leans(pose, [force * 2, -force * 5, side * force * 9]), [-force * 8, side * 14 * force, 0]);
const RAISED = hands(LOCKED);
{
  const ends = { left: { ...step(0.17, 0.2, 0, 0, 10), knee: [0.2, 0, 1] }, right: { ...step(-0.15, -0.08, 0, 0, -12), knee: [-0.1, 0, 1] } };
  const uneasy = keys([0, [0, 0]], [0.4, [-6, 26]], [1.1, [-4, 30]], [1.7, [14, -10]], [2.4, [16, -22]], [3.4, [12, 0]]);
  const shared = { from: "behind", kind: "behind", loose: RAISED, via: OUT, wince: winces };
  cuffing("arrest-behind", { ...shared, arrives: 0.7, leaves: 0.8, far: 0.62, next: "handcuffed-idle", captive: (time) => looks(STAND, uneasy(time)), low: { ...STAND, place: above([0, 0.82, 0.12]), hips: [6, 0, 0], spine: [5, 0, 0], chest: [5, 0, 0], neck: [0, 0, 0], head: [4, 0, 0] }, feet: walks([[0.17, 0.2]], [[-0.15, -0.08]], ends) });
  const bent = { ...STAND, place: above([0, 0.74, 0.1]), hips: [22, 0, 0], spine: [12, 0, 0], chest: [10, 0, 0], neck: [-2, 0, 0], head: [0, 0, 0] };
  const below = { left: { ...step(0.24, 0.24, 0, 0, 14), knee: [0.4, 0, 1] }, right: { ...step(-0.2, -0.12, 0, 0, -12), knee: [-0.35, 0, 1] } };
  cuffing("arrest-crouching-behind", { ...shared, arrives: 0.75, leaves: 0.9, far: 0.8, next: "handcuffed-kneel", captive: (time) => looks(KNEELS, uneasy(time)), low: bent, feet: walks([[0.24, 0.24]], [[-0.2, -0.12]], below) });
}
{
  // Astride somebody on the belly.
  const low = { ...STAND, place: above([0, 0.5, 0.92]), hips: [40, 0, 0], spine: [20, 0, 0], chest: [16, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0] };
  const ends = { left: { ...step(0.36, 1.08, 0, 0, 16), knee: [0.7, 0.2, 1] }, right: { at: [-0.36, 0.17, 0.62], turn: [58, -10], knee: [-0.6, -0.2, 1] } };
  const wince = (pose, force, side) => ({ ...pose, chest: add(pose.chest, [0, side * force * 5, 0]), head: add(pose.head, [0, side * force * 6, 0]) });
  cuffing("arrest-facedown-behind", { arrives: 1.3, leaves: 1.4, far: 1.2, from: "behind", kind: "behind", next: "handcuffed-facedown", captive: () => ({ ...ON_FRONT }), loose: RAISED, via: OUT, wince, low, feet: walks([[0.26, 0.46], [0.36, 1.08]], [[-0.28, 0.41], [-0.36, 0.62]], ends) });
  make("handcuffed-kneel", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, waits(KNEELS, "behind", 6, [16, 34]));
}
{
  // Pulls the right wrist down and across, which turns the other one around, and pushes at the shoulder. The right wrist clicks at 1.95 seconds and the left one at 3.05.
  const [seconds, far, turn] = [4.6, 0.7, 180];
  const turns = keys([0.65, [0]], [0.8, [8]], [1.55, [172]], [1.7, [180]]);
  const at = (side, degrees) => rotated(STAND, degrees)[`${side}Foot`];
  const lifts = (a, b) => ({ at: add(mix(a.at, b.at, 0.5), [0, 0.06, 0]), turn: mix(a.turn, b.turn, 0.5), knee: mix(a.knee, b.knee, 0.5) });
  const steps = (side, stops) => track(...stops.flatMap(([from, to, a, b]) => [[from, at(side, a)], [(from + to) / 2, lifts(at(side, a), at(side, b))], [to, at(side, b)]]));
  const feet = { left: steps("left", [[0.98, 1.2, 0, 110], [1.46, 1.64, 110, 180]]), right: steps("right", [[0.72, 0.96, 0, 80], [1.22, 1.45, 80, 180]]) };
  const arcs = Object.fromEntries(SIDES.map(([side, m]) => [side, track([0, LOCKED(m)], [0.5, OUT(m)], [1, CUFFED.behind(m)])]));
  const pulls = { right: smooth(0.6, 1.6), left: smooth(2.4, 3) };
  const moves = keys([0, [0, 0, 0, 0]], [0.45, [0, -4, -6, 0]], [0.8, [3, 7, 4, -10]], [1.2, [4, 4, 0, 26]], [1.75, [3, 8, 12, 0]], [1.95, [2, 0, -4, 8]], [2.35, [0, 2, 0, 34]], [2.8, [2, -5, -8, 26]], [3.05, [1, 6, 10, 0]], [3.3, [2, -3, 2, -8]], [3.6, [0, 3, 12, 0]], [seconds, [0, 2, 12, 0]]);
  const own = (time) => {
    const [hips, chest, ...head] = moves(time);
    const pose = looks(leans(STAND, [hips, chest]), head);
    for (const [side] of SIDES) pose[`${side}Hand`] = inWorld(pose, arcs[side](pulls[side](time)));
    return { ...rotated({ ...pose, place: add(pose.place, [0, -0.02 * Math.sin((turns(time)[0] / 180) * Math.PI), 0]) }, turns(time)[0]), leftFoot: feet.left(time), rightFoot: feet.right(time) };
  };
  make("arrest-front-cuffed", { part: "whole", seconds, turn, next: "handcuffed-idle", blend: 0.3, gun: NO_GUN }, turning(seconds, turn, own));
  const near = { ...STAND, place: above([0, 0.82, 0.1]), hips: [6, 0, 0], spine: [5, 0, 0], chest: [5, 0, 0], neck: [0, 0, 0], head: [4, 0, 0] };
  const comes = keys([0, [0]], [0.5, [1]], [0.75, [0.6]], [1.2, [0.7]], [1.7, [1]], [3.75, [1]], [seconds, [0]]);
  const works = keys([0, [0, 0]], [0.55, [0, 6]], [0.8, [-2, 14]], [1.25, [3, -14]], [1.7, [1, -4]], [1.95, [3, -8]], [2.3, [-1, 6]], [2.6, [0, 4]], [3.05, [3, 4]], [3.25, [0, 0]], [3.45, [4, 0]], [3.6, [0, 0]], [seconds, [0, 0]]);
  const [leftFoot, rightFoot] = walks([[0.17, 0.18]], [[-0.16, -0.1]], { left: { ...step(0.17, 0.18, 0, 0, 10), knee: [0.2, 0, 1] }, right: { ...step(-0.16, -0.1, 0, 0, -12), knee: [-0.1, 0, 1] } })(0.6, 3.8, seconds);
  const goes = { grabs: smooth(0.12, 0.55), changes: smooth(2, 2.36), leaves: smooth(3.65, 4.3), pushes: smooth(0.4, 0.7), belt: smooth(1.12, 1.45), clicks: smooth(1.6, 1.9), free: smooth(3.6, 4.2) };
  make("arrest-front", { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]], partners: [{ animation: "arrest-front-cuffed", at: [0, far], turn }] }, (time) => {
    const other = moved(rotated(own(time), turn), [0, 0, far]);
    const [push, side] = works(time);
    const pose = looks(leans(mixed(STAND, near, comes(time)[0]), [push, push * 1.5, side]), [0, -side * 0.6]);
    Object.assign(pose, { leftFoot: leftFoot(time), rightFoot: rightFoot(time) });
    const [right, left] = ["right", "left"].map((it) => wristOf(other, it));
    const shoulder = pointOn(other, "chest", [0.2, 1.36, 0.08]);
    pose.leftHand = handOver(handOver(handOver(inWorld(pose, LOOSE.leftHand), around(pose, 1, right), goes.grabs(time)), around(pose, 1, left), goes.changes(time)), inWorld(pose, LOOSE.leftHand), goes.leaves(time));
    const pushing = handOver(inWorld(pose, LOOSE.rightHand), around(pose, -1, shoulder), goes.pushes(time));
    pose.rightHand = handOver(handOver(handOver(pushing, inWorld(pose, BELT), goes.belt(time)), around(pose, -1, right), goes.clicks(time)), inWorld(pose, LOOSE.rightHand), goes.free(time));
    return pose;
  });
}

// -- Moving somebody in handcuffs --------------------------------------------

/** A pose of another animation where it really is, after it has travelled. */
export const underway = (name, time) => {
  const { poseAt, seconds, travel: [left, ahead, up] } = animations[name];
  const share = time / seconds;
  return moved(poseAt(time), [left * share, up * share, ahead * share]);
};
/**
 * The soldier stands on the left of somebody and looks at that side. The right hand goes to `right` and the left one to `left`, which are points of
 * the other one's body, for the seconds given with them. `captive` is that body from its own side, and `beside` how far the soldier is to its left and ahead of it.
 * `body` says how the soldier stands, between the two times when it begins and ends with that.
 */
export function attending(name, { seconds, other, captive, facts, beside: [x, z], from = [0, 0], left, right, body, feet }) {
  make(`${name}-${other}`, { part: "whole", seconds, blend: 0.25, gun: NO_GUN, ...facts }, facts.travel ? travelling(seconds, facts.travel, captive) : captive);
  // Its left is where the other one looks, and ahead is to the other one's right.
  const at = [from[1] - z, x - from[0]];
  const seen = (time) => moved(rotated(captive(time), 90), [at[0], 0, at[1]]);
  const grips = [["leftHand", 1, left], ["rightHand", -1, right]].map(([hand, m, { on: [bone, point], takes, lets }]) => ({ hand, m, bone, point, takes: smooth(...takes), lets: smooth(...lets) }));
  const [leftFoot, rightFoot] = feet;
  make(name, { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]], partners: [{ animation: `${name}-${other}`, at, turn: 90 }] }, (time) => {
    const it = seen(time);
    const pose = { ...body(time), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    for (const { hand, m, bone, point, takes, lets } of grips) pose[hand] = handOver(handOver(inWorld(pose, LOOSE[hand]), around(pose, m, pointOn(it, bone, point)), takes(time)), inWorld(pose, LOOSE[hand]), lets(time));
    return pose;
  });
}
/** Behind the shoulder, the arm above the elbow, and the top of the head, all on the left side. */
export const [SHOULDER, ARM, CROWN] = [["chest", [0.2, 1.38, -0.12]], ["leftUpperArm", [0.32, 1.37, 0]], ["head", [0.02, 1.78, -0.02]]];
const BENT = { ...STAND, place: above([0, 0.58, -0.05]), hips: [42, 0, 0], spine: [16, 0, 0], chest: [12, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0] };
const LEANS = { ...STAND, place: above([0, 0.8, 0.04]), hips: [8, 0, 0], spine: [5, 0, 0], chest: [5, 0, 0], neck: [2, 0, 0], head: [6, 0, 0] };
const WIDE = { left: { ...step(0.24, 0.12, 0, 0, 14), knee: [0.35, 0, 1] }, right: { ...step(-0.22, -0.1, 0, 0, -14), knee: [-0.35, 0, 1] } };
const widens = (arrives, leaves, seconds) => walks([[0.24, 0.12]], [[-0.22, -0.1]], WIDE)(arrives, leaves, seconds);
for (const kind of ["behind", "front"]) {
  const suffix = kind === "front" ? "-front" : "";
  {
    // A push at the shoulder, and then it goes down as slowly as the soldier lets it.
    const seconds = 3.2;
    const clock = keys([0, [0]], [0.65, [0]], [0.95, [0.3]], [1.9, [0.95]], [2.1, [1.12]], [2.7, [1.9]], [seconds, [1.9]]);
    const jolts = keys([0, [0, 0, 0]], [0.4, [0, -6, 24]], [0.7, [6, 6, 10]], [1.1, [2, 4, 0]], [2.1, [0, 8, 0]], [2.5, [0, 0, 0]], [seconds, [0, 0, 0]]);
    const [stands, sinks] = [keys([0, [0]], [0.5, [1]], [2.6, [1]], [seconds, [0]]), keys([0.7, [0]], [1.95, [1]], [2.3, [1]], [2.95, [0]])];
    attending(`seat-captive${suffix}`, {
      seconds, other: "seated", facts: { next: named(kind, "sit") }, beside: [0.7, -0.14],
      captive: (time) => {
        const [chest, nod, look] = jolts(time);
        return looks(leans(animations[named(kind, "sit-down")].poseAt(clock(time)[0]), [0, chest]), [nod, look]);
      },
      left: { on: ARM, takes: [0.1, 0.5], lets: [2.2, 2.6] }, right: { on: SHOULDER, takes: [0.2, 0.6], lets: [2.35, 2.8] },
      body: (time) => mixed(mixed(STAND, LEANS, stands(time)[0]), BENT, sinks(time)[0]), feet: widens(0.6, 2.5, seconds),
    });
  }
  {
    // Bends down, takes hold, and the first pull isn't enough.
    const seconds = 3.5;
    const clock = keys([0, [0]], [0.85, [0]], [1.05, [0.42]], [1.25, [0.25]], [1.45, [0.5]], [2.35, [1.75]], [2.75, [2.2]], [seconds, [2.2]]);
    const heaves = keys([0, [0]], [0.8, [0]], [1.05, [-7]], [1.25, [3]], [1.7, [-9]], [2.4, [-2]], [2.8, [0]], [seconds, [0]]);
    const [sinks, stands] = [keys([0, [0]], [0.7, [1]], [1.6, [0.94]], [2.5, [0]]), keys([1.2, [0]], [2.3, [1]], [2.9, [1]], [seconds, [0]])];
    attending(`pull-up-captive${suffix}`, {
      seconds, other: "pulled", facts: { next: named(kind, "idle") }, beside: [0.68, -0.2],
      captive: (time) => looks(leans(animations[named(kind, "stand-up")].poseAt(clock(time)[0]), [0, -heaves(time)[0] * 0.6]), keys([0, [0, 0]], [0.5, [-14, 30]], [0.9, [0, 10]], [1.3, [14, 0]], [2.6, [4, 0]], [seconds, [0, 0]])(time)),
      left: { on: ARM, takes: [0.25, 0.75], lets: [2.75, 3.2] }, right: { on: SHOULDER, takes: [0.35, 0.8], lets: [2.65, 3.1] },
      body: (time) => leans(mixed(mixed(STAND, LEANS, stands(time)[0]), BENT, sinks(time)[0]), [heaves(time)[0], heaves(time)[0] * 0.5]), feet: widens(0.7, 2.85, seconds),
    });
  }
}
{
  // In the seat of vehicles.mjs, without the wheel. The arms behind the back keep it from leaning back.
  const { poseAt: drives } = animations.drive;
  const SEAT = animations["get-into-vehicle"].travel;
  const { leftHand, rightHand, ...seated } = drives(0);
  const rides = { ...seated, hips: [2, 0, 0], spine: [8, 0, 0], chest: [8, 0, 0], neck: [8, 0, 0], head: [12, 0, 0] };
  const riding = (time) => {
    const looksOut = keys([0, [0, 0]], [1.6, [0, 0]], [2.2, [-16, 48]], [3.8, [-16, 48]], [4.6, [0, 0]], [6, [0, 0]])(time);
    const [bump, sway] = [wave(time / 0.75) * 0.005 + wave(time / 0.5) * 0.004, wave(time / 3) * 1.5];
    return { ...looks(leans(rides, [0, bump * 150]), looksOut), place: add(rides.place, [0, bump, 0]), hips: add(rides.hips, [0, 0, sway]), ...cuffed("behind") };
  };
  make("handcuffed-ride", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, riding);
  const inSeat = moved(riding(0), [SEAT[0], 0, SEAT[1]]);
  /** On its way in, by the seconds of get-into-vehicle, but with the head down and the hands behind the back. */
  const inside = (time) => {
    const t = smooth(1.1, 1.9)(time);
    const pose = underway("get-into-vehicle", time);
    const ducks = keys([0, [0]], [0.7, [16]], [1.2, [22]], [1.7, [0]])(time)[0];
    return { ...leans(looks({ ...pose, ...mixed(pose, inSeat, t) }, [ducks, 0]), [0, ducks * 0.4]), ...cuffed("behind") };
  };
  const near = { ...STAND, place: above([0, 0.8, 0.1]), hips: [8, 0, 0], spine: [6, 0, 0], chest: [6, 0, 0], neck: [0, 0, 0], head: [6, 0, 0] };
  const further = { ...STAND, place: above([0, 0.8, 0.66]), hips: [20, 0, 0], spine: [12, 0, 0], chest: [10, 0, 0], neck: [-4, 0, 0], head: [0, 0, 0] };
  const ends = { left: { ...step(0.17, 0.72, 0, 0, 10), knee: [0.2, 0, 1] }, right: { ...step(-0.16, 0.34, 0, 0, -12), knee: [-0.2, 0, 1] } };
  const comesAlong = (arrives, leaves, seconds) => walks([[0.17, 0.34], [0.17, 0.72]], [[-0.15, 0.1], [-0.16, 0.34]], ends)(arrives, leaves, seconds);
  {
    // One hand at the arm, and the other one on the head, so that it doesn't hit the frame of the door.
    const seconds = 3.8;
    const clock = keys([0, [0]], [0.6, [0]], [1.2, [0.55]], [2.6, [1.9]], [2.8, [2]], [seconds, [2]]);
    const [comes, follows] = [keys([0, [0]], [0.5, [1]], [3.3, [1]], [seconds, [0]]), keys([0.8, [0]], [2, [1]], [2.8, [1]], [3.5, [0]])];
    attending("put-in-vehicle", {
      seconds, other: "put", facts: { next: "handcuffed-ride", travel: SEAT.slice(0, 2) }, beside: [0.6, -0.08],
      captive: (time) => inside(clock(time)[0]),
      left: { on: ARM, takes: [0.1, 0.5], lets: [2.1, 2.6] }, right: { on: CROWN, takes: [0.5, 0.95], lets: [2.25, 2.85] },
      body: (time) => mixed(mixed(STAND, near, comes(time)[0]), further, follows(time)[0]), feet: comesAlong(2, 2.8, seconds),
    });
  }
  {
    // Reaches in, and pulls it out by the arm and the shoulder. It has to find the ground with its feet.
    const seconds = 3.9;
    const clock = keys([0, [2]], [1, [2]], [1.2, [1.75]], [1.4, [1.8]], [2.8, [0.35]], [3.2, [0]], [seconds, [0]]);
    const [follows, comes] = [keys([0, [0]], [0.8, [1]], [1.65, [1]], [2.75, [0]]), keys([1.6, [0]], [2.6, [1]], [3.3, [1]], [seconds, [0]])];
    const out = [-SEAT[0], -SEAT[1]];
    attending("pull-from-vehicle", {
      seconds, other: "pulled", facts: { next: "handcuffed-idle", travel: out }, beside: [0.6, -0.08], from: SEAT.slice(0, 2),
      captive: (time) => moved(looks(inside(clock(time)[0]), keys([0, [0, 0]], [0.6, [-16, 40]], [1.1, [-4, 20]], [1.6, [0, 0]], [3.1, [0, 0]], [seconds, [12, 0]])(time)), [out[0], 0, out[1]]),
      left: { on: ARM, takes: [0.35, 0.9], lets: [3.1, 3.5] }, right: { on: SHOULDER, takes: [0.45, 1], lets: [2.95, 3.4] },
      body: (time) => mixed(mixed(STAND, near, comes(time)[0]), further, follows(time)[0]), feet: walks([[0.17, 0.34], [0.17, 0.72]], [[-0.15, 0.1], [-0.16, 0.34]], ends)(0.85, 1.65, 3),
    });
  }
  // The same at the other side of the vehicle, where the seat without a wheel is.
  for (const [name, other] of [["put-in-vehicle", "put"], ["pull-from-vehicle", "pulled"]]) {
    const lead = animations[name];
    const captive = animations[`${name}-${other}`];
    const [{ at: [left, ahead], turn }] = lead.partners;
    const [aside, along] = captive.travel;
    make(`${name}-right-${other}`, { part: "whole", seconds: captive.seconds, blend: captive.blend, gun: captive.gun, next: captive.next, travel: [-aside, along] }, (time) => mirrored(captive.poseAt(time)));
    make(`${name}-right`, { part: "whole", seconds: lead.seconds, blend: lead.blend, gun: lead.gun, next: lead.next, partners: [{ animation: `${name}-right-${other}`, at: [-left, ahead], turn: -turn }] }, (time) => mirrored(lead.poseAt(time)));
  }
}

// -- To the ground -----------------------------------------------------------

const palmsOn = (pose, points, t) => Object.fromEntries(SIDES.map(([side, m], i) => [`${side}Hand`, handOver(inWorld(pose, LOOSE[`${side}Hand`]), { ...around(pose, m, points[i]), fingers: [0, 1, 0.35], palm: [0, -0.3, 1] }, t)]));
const BLADES = [1, -1].map((m) => [m * 0.12, 1.32, -0.13]);
{
  // The sole hits the back of a knee at 0.55 seconds. It kneels there for a moment, and a push at the back does the rest at 1.5.
  const [seconds, far, travel] = [3, 0.72, [0, 0.42]];
  const lies = { ...moved(ON_FRONT, [0, 0, travel[1]]), ...cuffed("behind") };
  const place = keys([0, [0, 0.84, 0]], [0.52, [0, 0.84, 0]], [0.7, [0.01, 0.74, 0.08]], [0.95, [0, 0.47, 0.1]], [1.05, [0, 0.49, 0.1]], [1.45, [0.01, 0.48, 0.08]], [1.62, [0, 0.4, 0.26]], [1.86, [0, 0.17, 0.5]], [1.96, [0, 0.19, 0.52]], [2.12, [0, 0.15, 0.52]], [seconds, lies.place.map((v, i) => (i === 1 ? 0.15 : v))]);
  // Hips, back, nod and roll.
  const moves = keys([0, [0, 2, 12, 0]], [0.52, [0, 2, 10, 0]], [0.62, [-8, -12, -18, 5]], [0.95, [6, 16, 18, -4]], [1.08, [2, 8, 8, -2]], [1.45, [-2, 6, 16, 3]], [1.55, [8, -14, -20, 0]], [1.7, [48, -6, -16, 4]], [1.86, [86, -8, -20, 5]], [1.98, [88, 2, 4, 3]], [2.2, [88, -4, -8, 0]], [seconds, [88, 0, 0, 0]]);
  const kneels = (m) => ({ at: [m * 0.15, 0.16, -0.32], turn: [100, m * 8], knee: [m * 0.15, -1, 0.6] });
  const right = track([0, STAND.rightFoot], [0.54, STAND.rightFoot], [0.66, { at: [-0.13, 0.13, -0.08], turn: [28, -6], knee: [0, 0, 1] }], [0.93, kneels(-1)], [1.5, kneels(-1)], [2, { ...lies.rightFoot }]);
  const left = track([0, STAND.leftFoot], [0.66, STAND.leftFoot], [0.8, { at: [0.13, 0.14, -0.12], turn: [40, 6], knee: [0, 0, 1] }], [0.97, kneels(1)], [1.52, kneels(1)], [2.05, { ...lies.leftFoot }]);
  const settles = smooth(1.7, 2.4);
  const captive = (time) => {
    const [pitch, bend, nod, roll] = moves(time);
    const t = settles(time);
    const falls = { place: above(place(time)), hips: [pitch, 0, roll], spine: [bend * 0.5, 0, roll * 0.5], chest: [bend * 0.5, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0] };
    return onGround({ ...mixed(falls, { ...lies, place: falls.place }, t), leftFoot: { ...left(time), toes: 0 }, rightFoot: { ...right(time), toes: 0 }, ...cuffed("behind") });
  };
  make("kick-captive-kicked", { part: "whole", seconds, travel, next: "handcuffed-facedown", blend: 0.2, gun: NO_GUN }, travelling(seconds, travel, captive));
  const hips = keys([0, [0, 0.84, 0]], [0.34, [0.07, 0.83, -0.05]], [0.55, [0.08, 0.83, 0.03]], [0.75, [0.06, 0.82, 0]], [1, [0, 0.82, 0.08]], [1.38, [0, 0.78, 0.08]], [1.6, [0, 0.72, 0.3]], [1.9, [0, 0.76, 0.24]], [2.4, [0, 0.82, 0.1]], [seconds, [0, 0.84, 0]]);
  const body = keys([0, [0, 1, 0, 0]], [0.34, [-10, 10, 8, 0]], [0.55, [-16, 14, 10, -14]], [0.8, [2, 6, 10, 0]], [1.2, [8, 6, 10, 0]], [1.38, [6, 2, 12, 0]], [1.6, [32, 14, 0, 0]], [1.9, [22, 10, 6, 0]], [2.4, [4, 4, 16, 0]], [seconds, [0, 1, 0, 0]]);
  const knee = [-0.15, 0.1, 1];
  const kicking = track([0, { ...STAND.rightFoot, knee }], [0.14, { ...step(-0.13, -0.02, 0.05, 15, -6), knee }], [0.34, { at: [-0.12, 0.5, 0.12], turn: [-5, -6], knee: [-0.2, 0.6, 1] }], [0.55, { at: [-0.12, 0.5, 0.62], turn: [-55, -4], knee: [-0.2, 0.6, 1] }], [0.63, { at: [-0.12, 0.46, 0.6], turn: [-50, -4], knee: [-0.2, 0.6, 1] }], [0.8, { at: [-0.13, 0.32, 0.3], turn: [0, -6], knee: [-0.2, 0.4, 1] }], [0.98, { ...step(-0.17, 0.12, 0, 0, -8), knee }], [2.45, { ...step(-0.17, 0.12, 0, 0, -8), knee }], [2.62, { ...step(-0.15, 0.03, 0.05, 0, -7), knee }], [2.8, { ...STAND.rightFoot, knee }]);
  const standing = track([0, STAND.leftFoot], [1.2, STAND.leftFoot], [1.34, step(0.16, 0.14, 0.06, 0, 8)], [1.5, step(0.27, 0.24, 0, 0, 14)], [2.1, step(0.27, 0.24, 0, 0, 14)], [2.26, step(0.16, 0.14, 0.06, 0, 8)], [2.42, step(0.13, -0.05, 0, 0, 6)]);
  const reaches = keys([1, [0]], [1.4, [1]], [1.62, [1]], [2, [0]]);
  // From here on the hands stay where they pushed.
  const pushed = 1.62;
  make("kick-captive", { part: "whole", seconds, next: "idle", blend: 0.25, gun: [[0, "side"], [seconds - 0.25, "right"]], partners: [{ animation: "kick-captive-kicked", at: [0, far], turn: 0 }] }, (time) => {
    const [pitch, bend, nod, twist] = body(time);
    const pose = { place: above(hips(time)), hips: [pitch, 0, 0], spine: [bend, twist * 0.5, 0], chest: [bend, twist * 0.5, 0], neck: [nod * 0.4, -twist * 0.4, 0], head: [nod * 0.6, -twist * 0.6, 0], leftFoot: { ...standing(time), knee: [0.1, 0, 1] }, rightFoot: kicking(time) };
    const other = moved(captive(Math.min(time, pushed)), [0, 0, far]);
    return { ...pose, ...palmsOn(pose, BLADES.map((point) => pointOn(other, "chest", point)), reaches(time)[0]) };
  });
}
{
  // Both hands hit the back at 0.5 seconds. It gets two steps out of that, and falls just like somebody who trips while it runs.
  const [falls, from] = [0.82, 0.2];
  const TRIP = animations["handcuffed-trip"];
  const [seconds, travel, far] = [falls + TRIP.seconds, TRIP.travel.slice(0, 2), 0.62];
  const start = LOOPS.idle("behind")(0);
  const end = underway("handcuffed-trip", from);
  const t = falls + from;
  const place = keys([0, start.place], [0.48, start.place], [0.62, above([0, 0.82, 0.15])], [t, end.place]);
  const goes = smooth(0.48, t);
  const jolt = keys([0, [0, 0, 0]], [0.3, [0, -10, 20]], [0.48, [0, -8, 14]], [0.58, [-14, -26, 0]], [0.8, [4, 4, 0]], [t, [0, 0, 0]]);
  const right = track([0, start.rightFoot], [0.54, start.rightFoot], [0.66, { ...step(-0.12, 0.1, 0.07, 10, -5), knee: [0, 0, 1] }], [0.8, { ...step(-0.1, 0.25, 0, -4, -4), knee: [0, 0, 1] }], [t, end.rightFoot]);
  const left = track([0, start.leftFoot], [0.7, start.leftFoot], [0.8, { ...step(0.12, 0.08, 0.07, 35, 5), knee: [0, 0, 1] }], [0.92, { ...step(0.1, 0.38, 0.1, 25, 4), knee: [0, 0, 1] }], [t, end.leftFoot]);
  const captive = (time) => {
    if (time >= t) return underway("handcuffed-trip", Math.min(time - falls, TRIP.seconds));
    const [chest, nod, look] = jolt(time);
    return { ...looks(leans(mixed(start, end, goes(time)), [0, chest]), [nod, look]), place: place(time), leftFoot: { ...left(time), toes: 0 }, rightFoot: { ...right(time), toes: 0 }, ...cuffed("behind") };
  };
  make("shove-captive-shoved", { part: "whole", seconds, travel, next: "handcuffed-facedown", blend: 0.2, gun: NO_GUN }, travelling(seconds, travel, captive));
  const long = 1.9;
  const hips = keys([0, [0, 0.84, 0]], [0.32, [0, 0.8, -0.09]], [0.5, [0, 0.8, 0.08]], [0.68, [0, 0.8, 0.13]], [1.1, [0, 0.81, 0.12]], [long, [0, 0.84, 0]]);
  const body = keys([0, [0, 1, 0]], [0.32, [-2, -4, 4]], [0.5, [6, 6, 0]], [0.68, [10, 8, -8]], [1.1, [6, 4, 8]], [long, [0, 1, 0]]);
  const foot = track([0, STAND.leftFoot], [0.26, STAND.leftFoot], [0.36, step(0.15, 0.12, 0.05, -4, 8)], [0.48, step(0.16, 0.28, 0, 0, 10)], [1.3, step(0.16, 0.28, 0, 0, 10)], [1.46, step(0.15, 0.1, 0.05, 0, 8)], [1.62, STAND.leftFoot]);
  const reaches = keys([0.05, [0]], [0.32, [0.62]], [0.48, [1]], [0.72, [1]], [1.25, [0]]);
  const follows = 0.62;
  make("shove-captive", { part: "whole", seconds: long, next: "idle", blend: 0.25, gun: [[0, "side"], [long - 0.25, "right"]], partners: [{ animation: "shove-captive-shoved", at: [0, far], turn: 0 }] }, (time) => {
    const [pitch, bend, nod] = body(time);
    const pose = { place: above(hips(time)), hips: [pitch, 0, 0], spine: [bend, 0, 0], chest: [bend, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0], leftFoot: { ...foot(time), knee: [0.1, 0, 1] }, rightFoot: STAND.rightFoot };
    const other = moved(captive(Math.min(time, follows)), [0, 0, far]);
    return { ...pose, ...palmsOn(pose, BLADES.map((point) => pointOn(other, "chest", point)), reaches(time)[0]) };
  });
}
