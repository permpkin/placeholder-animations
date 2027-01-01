// Doubt, shock and fear, for soldiers and anybody else.
import { gait, steps } from "./basics.mjs";
import { above, add, ANKLE, keys, make, mix, step, track, travelling, turning, wave } from "./rig.mjs";

const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
export const HANGS = { at: [0.27, 0.95, 0.05], fingers: [0, -1, 0.1], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 25 };
/** The gun in one hand: low, thrown up in a fright, and held tight against the chest. */
export const LOW = { at: [-0.22, 1.08, 0.1], along: [0.25, -0.75, 0.6], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] };
export const UP = { at: [-0.24, 1.26, 0.2], along: [0.35, 0.35, 0.87], up: [0, 1, 0], elbow: [-1, -0.7, -0.3] };
export const TIGHT = { at: [-0.1, 1.2, 0.17], along: [0.35, 0.92, 0.1], up: [0, 0, 1], elbow: [-0.7, -1, 0] };
/** A hand that keeps something away from the face. */
export const WARDS = { at: [0.22, 1.42, 0.3], fingers: [-0.2, 0.9, 0.3], palm: [-0.2, 0, 1], elbow: [1, -0.8, 0], fist: "open" };
const body = ([pitch, up, head, look]) => ({ hips: [pitch, look * 0.1, 0], spine: [up, look * 0.15, 0], chest: [up, look * 0.15, 0], neck: [head * 0.4, look * 0.25, 0], head: [head * 0.6, look * 0.35, 0] });
/** Trembling, in parts of what is given. Too fast to follow, and never the same twice in a row. */
export const tremble = (time) => wave(time * 5) * 0.6 + wave(time * 3, 0.3) * 0.4;

{
  // Leans ahead with a hand above the eyes, and looks from one side to the other.
  const seconds = 5;
  const BROW = { at: [0.2, 1.71, 0.16], fingers: [-0.85, 0.35, 0.25], palm: [0, -0.9, -0.2], elbow: [1, -0.3, 0.1], fist: "flat" };
  const hips = keys([0, [0, 0.84, 0]], [0.7, [0, 0.79, 0.09]], [4.2, [0, 0.79, 0.09]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.7, [8, 5, -8, 0]], [1.3, [9, 6, -9, 34]], [2, [9, 6, -9, 34]], [2.8, [9, 6, -9, -32]], [3.4, [11, 8, -13, -32]], [4.1, [8, 5, -8, 0]], [seconds, [0, 1, 0, 0]]);
  const hand = track([0, HANGS], [0.35, HANGS], [0.85, BROW], [3.9, BROW], [4.5, HANGS]);
  const left = track([0, LEFT], [0.2, LEFT], [0.42, step(0.13, 0.1, 0.05, 4, 8)], [0.65, step(0.13, 0.24, 0, 0, 10)], [4.2, step(0.13, 0.24, 0, 0, 10)], [4.45, step(0.13, 0.1, 0.05, 4, 8)], [4.7, LEFT]);
  make("cautious-look", { part: "whole", seconds, next: "idle", blend: 0.3 }, (time) => ({ ...body(moves(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: RIGHT, gun: LOW, leftHand: hand(time) }));
}
{
  // Off the ground from 0.12 to 0.36 seconds.
  const seconds = 1;
  const hips = keys([0, [0, 0.84, 0]], [0.1, [0, 0.81, 0]], [0.24, [0, 0.95, -0.05]], [0.38, [0, 0.8, -0.1]], [0.55, [0, 0.77, -0.1]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.12, [-4, -6, 6, 0]], [0.26, [-6, -8, 4, 0]], [0.5, [10, 8, -10, 0]], [seconds, [0, 1, 0, 0]]);
  const foot = (m) => track([0, step(m * 0.13, -0.05, 0, 0, m * 6)], [0.12, step(m * 0.13, -0.05, 0.02, 22, m * 6)], [0.25, step(m * 0.17, -0.06, 0.13, 26, m * 10)], [0.37, step(m * 0.18, -0.1, 0, 0, m * 12)], [0.68, step(m * 0.18, -0.1, 0, 0, m * 12)], [0.8 + m * 0.05, step(m * 0.15, -0.07, 0.03, 4, m * 8)], [0.92 + m * 0.05, step(m * 0.13, -0.05, 0, 0, m * 6)]);
  const [left, right] = [foot(1), foot(-1)];
  const hand = track([0, HANGS], [0.2, WARDS], [0.5, WARDS], [seconds, HANGS]);
  const gun = track([0, LOW], [0.2, UP], [0.5, UP], [seconds, LOW]);
  make("shocked-jump", { part: "whole", seconds, next: "idle", blend: 0.08 }, (time) => ({ ...body(moves(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: right(time), gun: gun(time), leftHand: hand(time) }));
}
{
  // Winces, stands frozen for a moment, and then looks everywhere at once.
  const seconds = 2.4;
  const hips = keys([0, [0, 0.84, 0]], [0.12, [0, 0.8, -0.05]], [0.7, [0, 0.795, -0.05]], [1, [0, 0.76, 0]], [2, [0, 0.76, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.12, [-3, -5, -4, 12]], [0.65, [-3, -4, -4, 12]], [0.85, [10, 8, -14, 62]], [1.15, [10, 8, -14, 62]], [1.4, [10, 8, -14, -58]], [1.7, [10, 8, -14, -58]], [1.95, [10, 8, -14, 10]], [seconds, [0, 1, 0, 0]]);
  const left = track([0, LEFT], [0.7, LEFT], [0.82, step(0.16, 0.05, 0.05, 4, 8)], [0.95, step(0.18, 0.16, 0, 0, 12)], [2.05, step(0.18, 0.16, 0, 0, 12)], [2.18, step(0.15, 0.05, 0.05, 4, 8)], [2.32, LEFT]);
  const hand = track([0, HANGS], [0.14, { ...WARDS, at: [0.24, 1.25, 0.24] }], [0.7, { ...WARDS, at: [0.24, 1.25, 0.24] }], [1, { at: [0.34, 1.12, 0.26], fingers: [0.2, 0.2, 1], palm: [0, -1, 0.2], elbow: [1, -0.6, -0.4], fist: 10 }], [2, { at: [0.34, 1.12, 0.26], fingers: [0.2, 0.2, 1], palm: [0, -1, 0.2], elbow: [1, -0.6, -0.4], fist: 10 }], [seconds, HANGS]);
  const gun = track([0, LOW], [0.14, UP], [0.7, UP], [1, { ...UP, at: [-0.2, 1.2, 0.2], along: [0.3, 0, 0.95] }], [2, { ...UP, at: [-0.2, 1.2, 0.2], along: [0.3, 0, 0.95] }], [seconds, LOW]);
  make("shocked-alert", { part: "whole", seconds, next: "idle", blend: 0.08 }, (time) => ({ ...body(moves(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: RIGHT, gun: gun(time), leftHand: hand(time) }));
}
{
  // Four steps that hardly keep up with the body.
  const [seconds, travel] = [1.8, [0, -1.4]];
  const hips = keys([0, [0, 0.84, 0]], [0.15, [0, 0.8, -0.1]], [0.5, [0.03, 0.77, -0.52]], [0.85, [-0.04, 0.73, -0.92]], [1.2, [0.02, 0.76, -1.26]], [1.5, [0, 0.8, -1.4]], [seconds, [0, 0.84, -1.4]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.15, [-8, -8, 10, 0]], [0.5, [-10, 2, -4, 8]], [0.85, [6, 14, -16, -6]], [1.2, [12, 8, -14, 4]], [seconds, [0, 1, 0, 0]]);
  const right = track([0, RIGHT], [0.12, step(-0.14, -0.15, 0.07, -8, -8)], [0.26, step(-0.16, -0.48, 0.01, 10, -10)], [0.32, step(-0.16, -0.48, 0, 0, -10)], [0.6, step(-0.16, -0.48, 0, 0, -10)], [0.72, step(-0.2, -0.8, 0.08, -10, -14)], [0.86, step(-0.24, -1.2, 0, 0, -20)], [1.3, step(-0.24, -1.2, 0, 0, -20)], [1.42, step(-0.18, -1.34, 0.05, 0, -10)], [1.55, step(-0.13, -1.45, 0, 0, -6)]);
  const left = track([0, LEFT], [0.32, LEFT], [0.45, step(0.17, -0.4, 0.08, -10, 10)], [0.6, step(0.2, -0.86, 0, 0, 16)], [0.95, step(0.2, -0.86, 0, 0, 16)], [1.08, step(0.17, -1.15, 0.07, -6, 10)], [1.22, step(0.13, -1.45, 0, 0, 6)]);
  const flails = (m) => keys([0, [m * 0.27, 0.95, 0.05]], [0.18, [m * 0.36, 1.42, 0.28]], [0.5, [m * 0.52, 1.3 + m * 0.14, 0.1]], [0.85, [m * 0.5, 1.25 - m * 0.16, 0.24]], [1.2, [m * 0.36, 1.1, 0.26]], [seconds, [m * 0.27, 0.95, 0.05]]);
  const [ofLeft, ofRight] = [flails(1), flails(-1)];
  const out = keys([0, [0]], [0.18, [1]], [1.15, [1]], [seconds, [0]]);
  make("shocked-stumble", { part: "whole", seconds, next: "idle", travel, blend: 0.1 }, travelling(seconds, travel, (time) => {
    const [t] = out(time);
    const { at: [, y], ...gun } = LOW;
    return {
      ...body(moves(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: right(time), gun: { ...gun, at: add(ofRight(time), [0.05, y - 1.0, 0.05]), along: mix(gun.along, [0.1, 0.2, 1], t) },
      leftHand: { at: ofLeft(time), fingers: mix(HANGS.fingers, [0.3, 0.6, 0.7], t), palm: mix(HANGS.palm, [0, -0.6, 0.8], t), elbow: [0.9, -0.7, -0.5], fist: 10 },
    };
  }));
}

// Winces, and turns to where it came from, with the head first. The gun is up at the end of it.
const SEARCHES = { ...UP, at: [-0.2, 1.24, 0.22], along: [0.3, 0.05, 0.95] };
const SPREAD = { at: [0.32, 1.16, 0.26], fingers: [0.1, 0.4, 0.9], palm: [0, -0.9, 0.4], elbow: [1, -0.6, -0.4], fist: "open" };
function alerted(name, { seconds, turn, winces, starts, turned, left, right }) {
  const m = Math.sign(turn);
  const facing = keys([0, [0]], [starts, [0]], [turned, [turn * 1.03]], [turned + 0.2, [turn]]);
  const eyes = keys([0, [0]], [0.1, [0]], [starts + 0.05, [m * 62]], [turned - 0.1, [m * 30]], [turned + 0.15, [0]], [turned + 0.45, [m * 14]], [turned + 0.75, [m * -14]], [seconds, [0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.1, [winces[0] * 0.05, 0.79, winces[1] * 0.05]], [starts, [winces[0] * 0.03, 0.8, winces[1] * 0.03]], [turned, [0, 0.76, 0]], [seconds - 0.4, [0, 0.765, 0]], [seconds, [0, 0.84, 0]]);
  const lean = keys([0, [0, 1, 0]], [0.1, [winces[1] * 8, winces[1] * 6, -4]], [starts + 0.1, [4, 4, -4]], [turned, [9, 7, -12]], [seconds - 0.4, [8, 6, -10]], [seconds, [0, 1, 0]]);
  const hand = track([0, HANGS], [0.14, WARDS], [starts + 0.1, WARDS], [turned, SPREAD], [seconds - 0.4, SPREAD], [seconds, HANGS]);
  const gun = track([0, LOW], [0.14, { ...UP, at: add(UP.at, [0, -0.06, 0]) }], [turned, SEARCHES], [seconds - 0.4, SEARCHES], [seconds, LOW]);
  const feet = { leftFoot: track(...left), rightFoot: track(...right) };
  make(name, { part: "whole", seconds, turn, next: "idle", blend: 0.08 }, turning(seconds, turn, (time) => {
    const [pitch, up, head] = lean(time);
    const [look] = eyes(time);
    return { facing: facing(time)[0], place: above(hips(time)), hips: [pitch, 0, winces[0] * -3], spine: [up, look * 0.12, 0], chest: [up, look * 0.2, 0], neck: [head * 0.4, look * 0.3, 0], head: [head * 0.6, look * 0.4, 0], leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time), gun: gun(time), leftHand: hand(time) };
  }));
}
/** A foot for somebody who has turned by some degrees, as if that one stood in front of us. */
function turnedFoot(x, z, degrees, yaw, lift = 0) {
  const a = (degrees * Math.PI) / 180;
  const knee = ((degrees + yaw) * Math.PI) / 180;
  return { at: [x * Math.cos(a) + z * Math.sin(a), ANKLE + lift, z * Math.cos(a) - x * Math.sin(a)], turn: [lift * 120, degrees + yaw], knee: [Math.sin(knee), 0, Math.cos(knee)] };
}
{
  const from = [turnedFoot(0.13, -0.05, 0, 6), turnedFoot(-0.13, -0.05, 0, -6)];
  const ends = (degrees) => [turnedFoot(0.13, -0.05, degrees, 6), turnedFoot(-0.13, -0.05, degrees, -6)];
  const [left, right] = ends(180);
  alerted("alerted-behind", {
    seconds: 2.4, turn: 180, winces: [0, 1], starts: 0.28, turned: 0.95,
    // The left foot turns on the spot, while the right one goes around it.
    left: [[0, from[0]], [0.3, from[0]], [0.42, turnedFoot(0.13, 0.02, 60, 0, 0.03)], [0.54, turnedFoot(0.17, 0.08, 100, 10)], [0.74, turnedFoot(0.17, 0.08, 100, 10)], [0.86, turnedFoot(0.17, 0.12, 150, 8, 0.06)], [0.98, turnedFoot(0.18, 0.16, 180, 10)], [2.05, turnedFoot(0.18, 0.16, 180, 10)], [2.18, turnedFoot(0.15, 0.05, 180, 8, 0.04)], [2.3, left]],
    right: [[0, from[1]], [0.45, from[1]], [0.58, turnedFoot(-0.2, 0, 70, -4, 0.07)], [0.74, turnedFoot(-0.18, -0.16, 172, -8)], [2.2, turnedFoot(-0.18, -0.16, 172, -8)], [2.3, turnedFoot(-0.15, -0.1, 178, -6, 0.03)], [2.4, right]],
  });
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    const [l, r] = ends(m * 90);
    // The foot on that side steps first.
    const near = (start, end, x) => [[0, start], [0.24, start], [0.36, turnedFoot(x, 0.06, m * 50, 0, 0.05)], [0.5, turnedFoot(x * 1.35, 0.16, m * 90, m * 10)], [1.75, turnedFoot(x * 1.35, 0.16, m * 90, m * 10)], [1.87, turnedFoot(x * 1.15, 0.05, m * 90, m * 8, 0.04)], [1.98, end]];
    const far = (start, end, x) => [[0, start], [0.46, start], [0.58, turnedFoot(x, -0.1, m * 60, 0, 0.06)], [0.72, turnedFoot(x * 1.35, -0.16, m * 90, -m * 10)], [1.9, turnedFoot(x * 1.35, -0.16, m * 90, -m * 10)], [2, turnedFoot(x * 1.15, -0.1, m * 90, -m * 8, 0.03)], [2.08, end]];
    alerted(`alerted-${side}`, {
      seconds: 2.1, turn: m * 90, winces: [-m, 0], starts: 0.22, turned: 0.68,
      left: m > 0 ? near(from[0], l, 0.13) : far(from[0], l, 0.13), right: m > 0 ? far(from[1], r, -0.13) : near(from[1], r, -0.13),
    });
  }
}

/** Small, with the head between the shoulders and an arm over it. */
make("scared-crouch", { part: "whole", seconds: 4, repeats: true, blend: 0.3 }, (time) => {
  const shakes = tremble(time);
  const look = keys([0, [0]], [0.8, [0]], [1, [1]], [1.6, [1]], [1.85, [-0.8]], [2.3, [-0.8]], [2.7, [0]], [4, [0]])(time)[0];
  const up = Math.abs(look) * 10;
  return {
    place: above([shakes * 0.004, 0.36, -0.06]), hips: [22, 0, 0], spine: [18, 0, shakes], chest: [20, 0, -shakes], neck: [8 - up, look * 10, shakes], head: [10 - up, look * 24, -shakes * 1.5],
    leftShoulder: [0, 0, 10], rightShoulder: [0, 0, -10],
    leftFoot: { at: [0.12, ANKLE + 0.045, 0.06], turn: [22, 8], knee: [0.25, 0.1, 1] }, rightFoot: { at: [-0.12, ANKLE + 0.06, -0.04], turn: [30, -8], knee: [-0.25, 0, 1] },
    gun: { ...TIGHT, at: add(TIGHT.at, [shakes * 0.004, 0, 0]) }, leftHand: { at: add([0.12, 1.72, 0.14], [shakes * 0.005, 0, 0]), fingers: [-0.7, 0.2, -0.6], palm: [-0.2, -0.9, -0.2], elbow: [0.8, 0, 1], fist: 14 },
  };
});
{
  // Four strides, with a look back in the middle of them.
  const look = { ...steps.run, seconds: 0.56, speed: 5, stance: 0.28, front: 0.24, hips: -0.09, bob: 0.03, lean: 22, tilt: 9, twist: 11, arms: { shoulder: 9, middle: 24, swing: 46, down: 62, elbow: 88, bend: 16, fist: 20 } };
  const strides = 4;
  const seconds = look.seconds * strides;
  const run = gait(look);
  const back = keys([0, [0]], [0.7, [0]], [0.95, [1]], [1.35, [1]], [1.65, [0]], [seconds, [0]]);
  make("scared-sprint", { part: "legs", seconds, repeats: true, travel: [0, look.speed * seconds] }, (time) => {
    const pose = run(time % look.seconds);
    const [t] = back(time);
    const reels = wave(time / seconds) * 3;
    return { ...pose, place: add(pose.place, [wave(time / seconds) * 0.03, 0, 0]), hips: add(pose.hips, [0, 0, reels]), chest: add(pose.chest, [0, t * 22, 0]), neck: add(pose.neck, [t * 4, t * 26, 0]), head: add(pose.head, [t * 6, t * 40, 0]), leftShoulder: add(pose.leftShoulder, [0, 0, 9]), rightShoulder: add(pose.rightShoulder, [0, 0, -9]) };
  });
}
{
  const options = { part: "torso", repeats: true, blend: 0.35, gun: [[0, "side"]] };
  make("cower", { ...options, seconds: 3 }, (time) => {
    const shakes = tremble(time);
    const breath = wave(time / 1.5);
    const over = (m) => ({ at: [m * 0.12 + shakes * 0.004, 1.7, 0.12], fingers: [-m * 0.6, 0.35, -0.7], palm: [-m * 0.3, -0.9, -0.3], elbow: [m * 0.45, -0.1, 1], fist: 16 });
    return { spine: [16 + breath, 0, shakes * 0.6], chest: [18 + breath, 0, -shakes * 0.6], neck: [14, 0, shakes * 0.6], head: [18, 0, -shakes], leftShoulder: [0, 0, 12], rightShoulder: [0, 0, -12], leftHand: over(1), rightHand: over(-1) };
  });
  make("cry", { ...options, seconds: 3.2 }, (time) => {
    // Three sobs, and then one long breath.
    const sob = time < 1.8 ? Math.max(0, wave(time / 0.6)) : 0;
    const breath = time < 1.8 ? 0 : Math.sin(((time - 1.8) / 1.4) * Math.PI);
    const face = (m) => ({ at: [m * 0.075, 1.44 + sob * 0.008, 0.17], fingers: [-m * 0.2, 1, 0.05], palm: [-m * 0.35, 0.1, -1], elbow: [m * 0.6, -1, 0.1], fist: 16 });
    return { spine: [10 + sob * 2 - breath * 3, 0, 0], chest: [12 + sob * 4 - breath * 5, 0, 0], neck: [14 - sob * 3, 0, 0], head: [16 - sob * 4, wave(time / 3.2) * 4, 0], leftShoulder: [0, 0, 5 + sob * 7], rightShoulder: [0, 0, -5 - sob * 7], leftHand: face(1), rightHand: face(-1) };
  });
}
