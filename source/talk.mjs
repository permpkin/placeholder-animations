// Talking and listening, with any legs under it, so also on a chair. All of it goes on until something else begins.
import { keys, make, mix, mixHands, wave } from "./rig.mjs";

const SIDES = [["left", 1], ["right", -1]];
const loop = (name, seconds, poseAt) => make(name, { part: "torso", seconds, repeats: true, blend: 0.35, gun: [[0, "side"]] }, poseAt);
/** Goes through moments and ends where it began. */
const cycle = (seconds, ...moments) => keys(...moments, [seconds, moments[0][1]]);
const spread = (m, out, up, ahead) => ({ at: [m * (0.2 + out * 0.16), 1.08 + up * 0.18, 0.24 + ahead * 0.1], fingers: [-m * (0.35 - out * 0.7), 0.05 + up * 0.35, 1], palm: [-m * (0.9 - out * 0.6), 0.2 + out * 0.7, 0], elbow: [m * 0.7, -1, -0.3], fist: 18 - out * 8 });

// Each hand has something to say of its own. Numbers are how far out, up and ahead it is.
{
  const seconds = 6.4;
  const left = cycle(seconds, [0, [0.1, 0, 0]], [0.5, [0.5, 0.5, 0.3]], [0.9, [0.4, 0.2, 0.4]], [1.4, [0.8, 0.6, 0.4]], [2.1, [0.1, 0, 0]], [3.6, [0.1, 0, 0]], [4.1, [0.9, 0.7, 0.3]], [4.9, [0.9, 0.5, 0.3]], [5.5, [0.1, 0, 0]]);
  const right = cycle(seconds, [0, [0, 0, 0]], [1.1, [0, 0, 0]], [1.5, [0.7, 0.5, 0.4]], [2, [0.2, 0.2, 0.2]], [2.5, [0.3, 0.7, 0.6]], [2.8, [0.3, 0.3, 0.6]], [3.1, [0.3, 0.7, 0.6]], [3.5, [0, 0, 0]], [4.1, [0.9, 0.7, 0.3]], [4.9, [0.9, 0.5, 0.3]], [5.4, [0, 0, 0]]);
  const head = cycle(seconds, [0, [0, 0, 0]], [0.5, [5, 4, 2]], [0.9, [-2, 6, 2]], [1.4, [4, 0, -3]], [2.1, [-1, -6, -2]], [2.5, [5, -4, 0]], [2.8, [0, -4, 0]], [3.1, [5, -4, 0]], [4.1, [-4, 0, 5]], [4.9, [-3, 0, 5]], [5.6, [3, 2, 0]]);
  loop("talk", seconds, (time) => {
    const [nod, turn, tilt] = head(time);
    return { spine: [1, turn * 0.3, 0], chest: [1 + nod * 0.3, turn * 0.5, 0], neck: [nod * 0.4, turn * 0.4, tilt * 0.4], head: [nod * 0.6, turn * 0.6, tilt * 0.6], leftHand: spread(1, ...left(time)), rightHand: spread(-1, ...right(time)) };
  });
}
{
  // One hand around the other wrist, with a nod now and then.
  const seconds = 7;
  const head = cycle(seconds, [0, [0, 0, 3]], [1, [0, 3, 4]], [1.25, [8, 3, 4]], [1.5, [0, 3, 4]], [1.75, [7, 3, 4]], [2.1, [0, 2, 3]], [3.6, [2, -4, -4]], [4.8, [2, -4, -4]], [5.05, [9, -3, -3]], [5.4, [1, -2, -1]]);
  loop("listen", seconds, (time) => {
    const [nod, turn, tilt] = head(time);
    const breath = wave(time / 3.5);
    return {
      spine: [1, 0, 0], chest: [1 - breath * 1.2, turn * 0.4, tilt * 0.3], neck: [nod * 0.4, turn * 0.4, tilt * 0.5], head: [nod * 0.6, turn * 0.6, tilt],
      rightHand: { at: [-0.09, 0.98, 0.21], fingers: [0.85, -0.5, 0.2], palm: [0, -0.2, -1], elbow: [-1, -0.3, -0.5], fist: 35 }, leftHand: { at: [0.09, 0.98, 0.25], fingers: [-0.85, -0.45, 0.1], palm: [0, -0.2, -1], elbow: [1, -0.3, -0.5], fist: 45 },
    };
  });
}
{
  // Jabs with a finger, throws both hands up, and shakes the head.
  const seconds = 5;
  const jab = cycle(seconds, [0, [0]], [0.3, [0.2]], [0.42, [1]], [0.62, [0.3]], [0.74, [1]], [0.94, [0.3]], [1.06, [1]], [1.4, [0.2]], [3.1, [0]], [3.4, [0.3]], [3.52, [1]], [3.75, [0.3]], [3.87, [1]], [4.3, [0.2]]);
  const points = cycle(seconds, [0, [1]], [1.5, [1]], [1.8, [0]], [2.8, [0]], [3.2, [1]]);
  const both = cycle(seconds, [0, [0.2, 0, 0]], [1.5, [0.2, 0, 0]], [1.85, [1.1, 1.3, 0.5]], [2.05, [1.1, 0.7, 0.6]], [2.3, [1.1, 1.3, 0.5]], [2.55, [1, 0.6, 0.6]], [3, [0.2, 0, 0]]);
  const body = cycle(seconds, [0, [5, 4, -4, 0]], [0.42, [9, 8, -8, 0]], [1.4, [8, 7, -8, 0]], [1.85, [-3, -4, 4, 0]], [2.1, [2, 0, 2, 16]], [2.35, [2, 0, 2, -16]], [2.6, [3, 0, 2, 12]], [2.85, [4, 2, -2, 0]], [3.52, [10, 9, -10, 0]], [4.2, [8, 7, -8, 0]]);
  loop("talk-angry", seconds, (time) => {
    const [up, chest, nod, shake] = body(time);
    const [j] = jab(time);
    const [p] = points(time);
    const out = spread(-1, ...both(time));
    const pointed = { at: [-0.14, 1.28 - j * 0.02, 0.24 + j * 0.19], fingers: [0.1, 0.12, 1], palm: [0.5, -0.9, 0], elbow: [-0.9, -0.8, 0] };
    return {
      spine: [up, shake * 0.1, 0], chest: [chest, shake * 0.1 + j * 7, 0], neck: [nod * 0.4, shake * 0.4 - j * 3, 0], head: [nod * 0.6 + j * 4, shake * 0.6 - j * 3, 0], leftShoulder: [0, 0, 4], rightShoulder: [0, 0, -4], leftHand: { ...spread(1, ...both(time)), fist: 40 - both(time)[0] * 26 },
      rightHand: { at: mix(out.at, pointed.at, p), fingers: mix(out.fingers, pointed.fingers, p), palm: mix(out.palm, pointed.palm, p), elbow: pointed.elbow, fist: mixHands(14, "point", p) },
    };
  });
}
{
  // Leans away with the hands held tight, agrees with everything, and looks for a way out.
  const seconds = 5.6;
  const head = cycle(seconds, [0, [2, 0]], [0.7, [2, 0]], [0.85, [10, 0]], [1, [2, 0]], [1.15, [10, 0]], [1.3, [2, 0]], [1.45, [9, 0]], [1.65, [2, 0]], [2.3, [4, 0]], [2.45, [4, 34]], [2.9, [4, 34]], [3.05, [4, 0]], [3.7, [-6, -6]], [4, [-6, -6]], [4.4, [8, 0]], [4.6, [2, 0]], [4.8, [8, 0]], [5, [2, 0]]);
  const flinch = cycle(seconds, [0, [0]], [3.45, [0]], [3.58, [1]], [3.95, [0.8]], [4.5, [0]]);
  loop("listen-scared", seconds, (time) => {
    const [nod, look] = head(time);
    const [f] = flinch(time);
    const shakes = wave(time * 5) * 0.6 + wave(time * 2.5, 0.3) * 0.4;
    const pose = { spine: [-3 - f * 5, 0, shakes * 0.4], chest: [2 - f * 3, look * 0.1, -shakes * 0.4], neck: [6 + nod * 0.4, look * 0.35, 0], head: [-4 + nod * 0.6, look * 0.65, shakes * 0.6], leftShoulder: [0, 0, 11 + f * 5], rightShoulder: [0, 0, -11 - f * 5] };
    for (const [side, m] of SIDES) pose[`${side}Hand`] = { at: [m * (0.05 + f * 0.06) + shakes * 0.004, 1.24 + f * 0.1, 0.22 + f * 0.04 + m * 0.02], fingers: [-m * 0.55, 0.75, 0.1], palm: [-m * 0.7, -0.2, -0.6 + f * 1.2], elbow: [m * 0.5, -1, -0.1], fist: 45 - f * 30 };
    return pose;
  });
}
