// What people do with what they bought: paying at a counter, eating and smoking. The things are in the right hand, and held.ts has them.
import { above, add, keys, make, step, track, wave } from "./rig.mjs";
import { LOOSE } from "./together.mjs";

const TORSO = { part: "torso", blend: 0.3, gun: [[0, "side"]] };
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
/** Between the fingers, before the belly and at the lips. */
const LOW = { at: [-0.19, 1.13, 0.22], fingers: [0.6, 0.25, 0.75], palm: [0.6, 0.5, -0.5], elbow: [-1, -0.8, -0.2], fist: 45 };
const LIPS = { at: [-0.12, 1.4, 0.19], fingers: [0.55, 0.8, 0.1], palm: [0.4, 0, -1], elbow: [-1, -0.8, 0.1], fist: 45 };

{
  // Two bites, the second one after a look around. Chews in between.
  const seconds = 5;
  const hand = track([0, LOW], [0.4, LOW], [0.85, LIPS], [1.2, LIPS], [1.6, LOW], [2.9, LOW], [3.3, LIPS], [3.6, LIPS], [4, LOW], [seconds, LOW]);
  const head = keys([0, [6, 0]], [0.4, [8, 0]], [0.85, [12, 0]], [1.05, [4, 0]], [1.6, [2, 0]], [2.1, [0, 26]], [2.6, [0, 26]], [2.9, [8, 0]], [3.3, [12, 0]], [3.5, [4, 0]], [4, [2, 0]], [seconds, [6, 0]]);
  const chews = (time) => ((time > 1.2 && time < 2.8) || (time > 3.6 && time < 4.8) ? wave(time / 0.4) * 1.6 : 0);
  make("eat", { ...TORSO, seconds, repeats: true }, (time) => {
    const [nod, look] = head(time);
    return { spine: [1, 0, 0], chest: [2, look * 0.1, 0], neck: [nod * 0.4, look * 0.35, 0], head: [nod * 0.6 + chews(time), look * 0.55, 0], leftHand: LOOSE.leftHand, rightHand: hand(time) };
  });
}
{
  // One long pull, the smoke goes up with the chin, and then the hand hangs there and the ash is tapped off.
  const seconds = 7;
  const down = { at: [-0.3, 0.96, 0.12], fingers: [0.15, -0.9, 0.4], palm: [1, 0, 0.1], elbow: [-0.7, -0.3, -1], fist: "smoke" };
  const two = { ...LIPS, at: [-0.1, 1.41, 0.19], fist: "smoke" };
  const hand = track([0, down], [0.5, down], [1.2, two], [2.2, two], [2.9, down], [4.6, down], [4.7, { ...down, at: add(down.at, [0, 0.025, 0]) }], [4.8, down], [4.95, { ...down, at: add(down.at, [0, 0.02, 0]) }], [5.1, down], [seconds, down]);
  const head = keys([0, [0, 0]], [0.6, [2, 0]], [1.2, [8, 0]], [2.2, [5, 0]], [2.8, [-14, 8]], [3.6, [-12, 14]], [4.3, [4, 0]], [5, [10, -16]], [5.6, [0, -30]], [6.4, [0, -30]], [seconds, [0, 0]]);
  const breath = keys([0, [0]], [1.2, [0]], [2.2, [1]], [3.6, [-0.6]], [4.6, [0]], [seconds, [0]]);
  make("smoke", { ...TORSO, seconds, repeats: true }, (time) => {
    const [nod, look] = head(time);
    const [air] = breath(time);
    return { spine: [0, 0, 1], chest: [1 - air * 4, look * 0.12, 1], neck: [nod * 0.4, look * 0.35, 0], head: [nod * 0.6, look * 0.5, 0], leftHand: LOOSE.leftHand, rightHand: hand(time) };
  });
}
{
  // One last look at it, and it flies off the middle finger at 0.75 seconds.
  const seconds = 1.6;
  const down = { at: [-0.3, 0.96, 0.12], fingers: [0.15, -0.9, 0.4], palm: [1, 0, 0.1], elbow: [-0.7, -0.3, -1], fist: "smoke" };
  const cocked = { at: [-0.24, 1.16, 0.26], fingers: [0.35, 0.35, 0.85], palm: [0.8, 0.3, -0.4], elbow: [-1, -0.8, -0.3], fist: 55 };
  const snaps = { ...cocked, at: [-0.3, 1.24, 0.4], fingers: [-0.25, 0.3, 0.9], palm: [0.9, -0.2, 0.3] };
  const hand = track([0, down], [0.4, cocked], [0.68, { ...cocked, at: add(cocked.at, [0.02, -0.02, -0.03]) }], [0.76, snaps], [0.98, snaps], [seconds, LOOSE.rightHand]);
  // The fingers open as it goes.
  const curls = track([0, { fist: "smoke" }], [0.4, { fist: "pinch" }], [0.7, { fist: "pinch" }], [0.76, { fist: "open" }], [1, { fist: 8 }], [seconds, { fist: 25 }]);
  const head = keys([0, [0, 0]], [0.4, [16, -14]], [0.68, [14, -14]], [0.85, [0, -18]], [1.15, [6, -18]], [seconds, [0, 0]]);
  make("flick-cigarette", { ...TORSO, seconds, blend: 0.2 }, (time) => {
    const [nod, look] = head(time);
    return { spine: [1, 0, 0], chest: [1, look * 0.12, 0], neck: [nod * 0.4, look * 0.35, 0], head: [nod * 0.6, look * 0.5, 0], leftHand: LOOSE.leftHand, rightHand: { ...hand(time), fist: curls(time).fist } };
  });
}
{
  // Leans in, puts the money on the counter, waits with a nod, and takes what it gets with the other hand.
  const seconds = 3;
  const at = (m, z) => ({ at: [m * 0.12, 1.07, z], fingers: [-m * 0.1, -0.1, 1], palm: [0, -1, 0], elbow: [m, -0.8, -0.3], fist: 15 });
  const right = track([0, LOOSE.rightHand], [0.45, { ...at(-1, 0.3), at: [-0.2, 1.12, 0.26] }], [0.8, at(-1, 0.47)], [1.15, at(-1, 0.47)], [1.6, LOOSE.rightHand]);
  const left = track([0, LOOSE.leftHand], [1.6, LOOSE.leftHand], [2, { ...at(1, 0.47), at: [0.14, 1.12, 0.45] }], [2.2, at(1, 0.47)], [2.6, { ...at(1, 0.25), at: [0.16, 1.1, 0.24], fist: 45 }], [seconds, LOOSE.leftHand]);
  const body = keys([0, [0, 0, 0]], [0.45, [3, 4, 0]], [0.8, [9, 14, 5]], [1.15, [8, 6, 5]], [1.4, [3, 12, 0]], [1.65, [2, -2, 0]], [2.05, [9, 12, -5]], [2.25, [9, 14, -5]], [2.6, [2, 6, 0]], [seconds, [0, 0, 0]]);
  make("pay", { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => {
    const [lean, nod, twist] = body(time);
    return { place: above([0, 0.84, -lean * 0.004]), hips: [lean * 0.7, 0, 0], spine: [lean * 0.5, twist * 0.5, 0], chest: [lean * 0.5, twist * 0.5, 0], neck: [nod * 0.4 - lean * 0.4, 0, 0], head: [nod * 0.6 - lean * 0.4, 0, 0], leftFoot: LEFT, rightFoot: RIGHT, leftHand: left(time), rightHand: right(time) };
  });
}
