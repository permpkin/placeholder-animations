// What bodies do by themselves while nothing happens. Those of the torso also go with walking, sitting and so on.
import { above, add, keys, make, step, track, wave, world } from "./rig.mjs";
import { gesture } from "./signals.mjs";
import { gunUntil, handOver, inWorld, LOOSE, trunk } from "./together.mjs";

const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const SIDES = [["left", 1], ["right", -1]];
/** The gun in one hand, out of the way. */
const LOWERED = { at: [-0.24, 1.08, 0.02], along: [0.1, -0.85, 0.5], elbow: [-0.7, -1, -0.8] };

{
  // Into the fist: one cough, then two quick ones, and one more that is nearly gone.
  const mouth = { at: [0.13, 1.4, 0.16], fingers: [-0.7, 0.7, 0.15], palm: [-0.5, -0.3, -0.8], elbow: [0.8, -1, 0], fist: 65 };
  const coughs = [[0.55, 1], [1.05, 0.8], [1.3, 1], [1.95, 0.5]].flatMap(([time, t]) => [[time - 0.12, [1, 0, 4 - 8 * t, 0]], [time, [4 + 9 * t, 0, 8 + 14 * t, 0]], [time + 0.1, [4 + 6 * t, 0, 8 + 8 * t, 0]]]);
  gesture("cough", 2.7, [[0.35, mouth], [2.15, mouth]], [...coughs, [2.35, [2, 0, 0, 0]]]);
}
{
  // Draws breath twice with the head going back, and sneezes into the elbow at 1.3 seconds. Then wipes the nose.
  const ready = { at: [0.06, 1.38, 0.26], fingers: [-0.8, 0.6, 0.1], palm: [-0.2, -0.3, -1], elbow: [1, -0.3, 0.2], fist: 25 };
  const elbow = { at: [-0.2, 1.43, 0.19], fingers: [-0.9, 0.3, -0.2], palm: [0, -0.2, -1], elbow: [0.5, 0.5, 1], fist: 45 };
  const nose = { at: [0.15, 1.45, 0.17], fingers: [-0.9, 0.35, 0.1], palm: [0, -0.9, 0.3], elbow: [1, -0.3, 0], fist: "point" };
  const wiped = { ...nose, at: [0.24, 1.46, 0.15] };
  gesture("sneeze", 3, [[0.5, ready], [1.05, ready], [1.25, elbow], [1.65, elbow], [1.95, nose], [2.2, wiped], [2.4, wiped]], [[0.4, [-3, 0, -12, 0]], [0.6, [-2, 0, -7, 0]], [1.08, [-9, 0, -24, 0]], [1.3, [20, -8, 24, 6]], [1.5, [17, -8, 20, 6]], [1.95, [3, 0, 2, 0]], [2.2, [2, 0, -3, -10]], [2.45, [2, 0, 4, 6]]]);
}
{
  // The side of the neck, with the head leaning into it.
  const seconds = 2.8;
  const neck = { at: [0.19, 1.45, -0.01], fingers: [-0.65, 0.6, -0.45], palm: [-0.75, -0.5, 0.2], elbow: [1, 0.1, 0.35], fist: "claw" };
  const down = { ...neck, at: [0.19, 1.405, 0.01] };
  const strokes = Array.from({ length: 10 }, (_, i) => [0.5 + i * 0.16, i % 2 ? down : neck]);
  gesture("scratch-itch", seconds, strokes, [[0.5, [1, -4, 10, -16]], [1.2, [1, -5, 12, -20]], [1.94, [1, -4, 9, -15]], [2.3, [0, 0, 0, 5]]]);
}
{
  // Hand before the mouth, and the shoulders go up with the breath. Shakes the head awake at the end.
  const mouth = { at: [0.13, 1.43, 0.19], fingers: [-0.75, 0.65, 0.05], palm: [-0.1, -0.1, -1], elbow: [0.9, -0.6, 0.1], fist: 8 };
  const wide = { ...mouth, at: [0.14, 1.45, 0.22] };
  gesture("yawn", 3.9, [[0.6, mouth], [1.3, wide], [2.3, wide], [2.7, mouth]], [[0.6, [-2, 0, -4, 0]], [1.4, [-6, 0, -20, 4]], [2.2, [-6, 0, -22, 6]], [2.7, [4, 0, 12, 0]], [3, [3, 0, 6, 0]], [3.15, [2, 0, 5, 14]], [3.3, [2, 0, 5, -14]], [3.45, [2, 0, 4, 12]], [3.6, [1, 0, 2, -6]]]);
}
{
  // Both arms up with the hands together, on the toes, to one side and to the other, and then everything falls.
  const seconds = 4.4;
  const place = keys([0, [0, 0.84, 0]], [0.5, [0, 0.82, 0]], [1.2, [0, 0.9, 0.03]], [2, [-0.03, 0.88, 0.03]], [2.7, [0.03, 0.88, 0.03]], [3.2, [0, 0.9, 0.03]], [3.65, [0, 0.8, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.5, [2, 5, 8, 0]], [1.2, [-3, -5, -14, 0]], [2, [-2, -3, -8, 9]], [2.7, [-2, -3, -8, -9]], [3.2, [-3, -7, -16, 0]], [3.65, [3, 7, 10, 0]], [seconds, [0, 1, 0, 0]]);
  const heels = keys([0.6, [0]], [1.2, [22]], [1.7, [6]], [2.8, [6]], [3.2, [24]], [3.5, [0]]);
  const hand = (m) => {
    const hangs = LOOSE[m > 0 ? "leftHand" : "rightHand"];
    const front = { at: [m * 0.09, 1.2, 0.3], fingers: [-m, 0.1, 0.2], palm: [0, 0, 1], elbow: [m, -0.4, 0], fist: 30 };
    const top = { at: [m * 0.09, 1.83, 0.06], fingers: [-m, 0.15, 0], palm: [0, 1, 0], elbow: [m, 0, 0.2], fist: 30 };
    const out = { at: [m * 0.5, 1.5, 0], fingers: [m, 0.2, 0], palm: [0, -1, 0], elbow: [m, 0, -0.6], fist: 20 };
    return track([0, hangs], [0.5, front], [1.2, top], [3.2, top], [3.5, out], [3.85, hangs]);
  };
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  make("stretch-arms", { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.3, "right"]] }, (time) => {
    const [pitch, up, head, tilt] = moves(time);
    const [heel] = heels(time);
    const foot = (m) => step(m * 0.13, -0.05 + heel * 0.001, heel * 0.0022, heel, m * 6);
    return { place: above(place(time)), hips: [pitch, 0, tilt * 0.2], spine: [up, 0, tilt], chest: [up, 0, tilt], neck: [head * 0.4, 0, 0], head: [head * 0.6, 0, 0], leftFoot: foot(1), rightFoot: foot(-1), leftHand: leftHand(time), rightHand: rightHand(time) };
  });
}
{
  // Looks whether anybody watches, lifts the left leg, and lets go from 1.3 to 2.1 seconds. Then fans the air away from the nose.
  const seconds = 5;
  const place = keys([0, [0, 0.84, 0]], [0.6, [-0.02, 0.83, 0]], [1.2, [-0.1, 0.82, -0.02]], [2.15, [-0.1, 0.82, -0.02]], [2.6, [0, 0.82, 0]], [4.5, [0, 0.83, 0]], [seconds, [0, 0.84, 0]]);
  // Leans ahead, leans to the right, nods, looks to the side.
  const moves = keys([0, [0, 0, 0, 0]], [0.35, [1, 0, 2, 44]], [0.75, [1, 0, 2, -44]], [1.2, [9, 12, 10, 0]], [2.1, [10, 13, 14, 0]], [2.6, [0, 0, -12, 0]], [2.95, [-2, 0, -6, -30]], [4.3, [-3, 0, -4, -36]], [seconds, [0, 0, 0, 0]]);
  const strains = keys([1.2, [0]], [1.35, [1]], [2, [1]], [2.15, [0]]);
  const on = { ...LEFT, knee: [0, 0, 1] };
  const up = { at: [0.27, 0.27, 0.02], turn: [6, 24], knee: [0.7, 0.2, 1] };
  const left = track([0, on], [0.8, on], [1.2, up], [2.15, up], [2.45, on]);
  const hangs = LOOSE.leftHand;
  const hip = { at: [0.3, 1.02, -0.02], fingers: [-0.7, -0.6, 0.4], palm: [-0.8, 0.2, -0.3], elbow: [1, 0, -0.6], fist: 20 };
  const fan = (m) => ({ at: [0.2 + m * 0.06, 1.44, 0.28], fingers: [-0.25 + m * 0.55, 0.9, 0.2], palm: [-0.9, 0, -0.4], elbow: [0.9, -1, 0.1], fist: "flat" });
  const fans = Array.from({ length: 10 }, (_, i) => [2.9 + i * 0.15, fan(i % 2 ? 1 : -1)]);
  const hand = track([0, hangs], [0.8, hangs], [1.2, hip], [2.15, hip], ...fans, [4.75, hangs]);
  make("fart-and-wave", { part: "whole", seconds, next: "idle", blend: 0.3 }, (time) => {
    const [lean, side, nod, look] = moves(time);
    const shakes = strains(time)[0] * wave(time * 7);
    return { place: add(above(place(time)), [0, shakes * 0.004, 0]), hips: [lean * 0.5, 0, -side * 0.7 + shakes], spine: [lean * 0.5, look * 0.08, side * 0.3], chest: [lean * 0.5, look * 0.12, side * 0.5], neck: [nod * 0.4, look * 0.35, 0], head: [nod * 0.6, look * 0.45, shakes], leftFoot: left(time), rightFoot: RIGHT, gun: LOWERED, leftHand: hand(time) };
  });
}
{
  // Looks whether anybody watches, and digs in with a face that goes from doubt to bliss.
  const seconds = 3.4;
  const low = { at: [0.12, 0.955, -0.19], fingers: [-0.25, -1, 0.05], palm: [0, 0, 1], elbow: [0.8, 0.1, -1], fist: "claw" };
  const high = { ...low, at: [0.13, 1.005, -0.18] };
  const strokes = Array.from({ length: 11 }, (_, i) => [0.75 + i * 0.17, i % 2 ? high : low]);
  gesture("scratch-butt", seconds, [[0.5, { ...LOOSE.leftHand, at: [0.33, 0.99, -0.1] }], ...strokes], [[0.3, [1, 0, 0, 38]], [0.7, [2, 6, 0, -34]], [1, [5, 12, 4, 0]], [1.8, [6, 14, -14, 6]], [2.5, [6, 14, -16, 8]], [2.9, [2, 4, 0, 0]]]);
}
{
  // Lifts the arm, sniffs twice, and wishes that it hadn't. Then the hand fans the air away.
  const seconds = 4.2;
  const up = { at: [0.34, 1.8, -0.03], fingers: [-0.5, 0.8, -0.2], palm: [-0.3, 0, 1], elbow: [1, 0.4, 0.2], fist: 25 };
  const fan = (m) => ({ at: [0.18 + m * 0.07, 1.44, 0.3], fingers: [-0.25 + m * 0.55, 0.9, 0.2], palm: [-0.9, 0, -0.4], elbow: [0.9, -1, 0.1], fist: "flat" });
  const fans = Array.from({ length: 8 }, (_, i) => [2.45 + i * 0.14, fan(i % 2 ? 1 : -1)]);
  gesture("smell-armpits", seconds, [[0.5, up], [1.95, up], ...fans, [3.7, { ...LOOSE.leftHand }]], [[0.5, [0, 0, 4, 30]], [0.85, [4, 4, 24, 62]], [1, [3, 4, 20, 60]], [1.15, [5, 4, 26, 64]], [1.3, [4, 4, 22, 60]], [1.5, [6, 4, 28, 64]], [1.75, [-7, -8, -20, -46]], [2.2, [-6, -8, -14, -40]], [2.6, [-3, -5, -8, -30]], [2.8, [-3, -5, -4, -44]], [3, [-3, -5, -4, -24]], [3.3, [-1, -2, 0, -36]], [3.7, [2, 0, 8, 0]]]);
}
{
  // Pulls everything together, throws both arms up and shakes the fists at the sky from 0.8 to 3.2 seconds. Then there is nothing left.
  const seconds = 5;
  const place = keys([0, [0, 0.84, 0]], [0.55, [0, 0.72, -0.02]], [0.85, [0, 0.845, 0]], [3.2, [0, 0.84, 0]], [3.7, [0, 0.79, 0]], [4.4, [0, 0.8, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.55, [18, 16, 16, 0]], [0.85, [-7, -10, -24, 0]], [1.6, [-6, -9, -26, 12]], [2.4, [-7, -10, -24, -12]], [3.2, [-6, -9, -26, 0]], [3.7, [8, 14, 22, 0]], [4.1, [6, 11, 16, 22]], [4.5, [5, 9, 14, -18]], [seconds, [0, 1, 0, 0]]);
  const grip = keys([0.1, [25]], [0.45, [78]], [3.2, [78]], [3.7, [25]]);
  const shakes = keys([0.8, [0]], [0.95, [1]], [3, [1]], [3.3, [0]]);
  const hand = (m) => {
    const hangs = LOOSE[m > 0 ? "leftHand" : "rightHand"];
    const near = { at: [m * 0.13, 1.16, 0.24], fingers: [-m * 0.3, 0.8, 0.4], palm: [0, 0, -1], elbow: [m, -0.6, -0.4], fist: 78 };
    const up = { at: [m * 0.33, 1.76, 0.12], fingers: [m * 0.1, 1, 0.15], palm: [-m * 0.5, 0, 1], elbow: [m, -0.2, 0.3], fist: 78 };
    return track([0, hangs], [0.55, near], [0.85, up], [3.2, up], [3.7, hangs]);
  };
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const feet = (m, begins) => track([0, m > 0 ? LEFT : RIGHT], [begins, m > 0 ? LEFT : RIGHT], [begins + 0.13, step(m * 0.18, -0.05, 0.06, 0, m * 10)], [begins + 0.26, step(m * 0.23, -0.05, 0, 0, m * 14)], [4.3 + begins * 0.5, step(m * 0.23, -0.05, 0, 0, m * 14)], [4.42 + begins * 0.5, step(m * 0.18, -0.05, 0.04, 0, m * 10)], [4.55 + begins * 0.5, m > 0 ? LEFT : RIGHT]);
  const [leftFoot, rightFoot] = [feet(1, 0.1), feet(-1, 0.35)];
  make("yell-at-sky", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const [pitch, up, nod, look] = moves(time);
    const [by] = shakes(time);
    const shaken = (hand, m) => ({ ...hand, at: add(hand.at, [m * 0.02 * by * wave(time * 2.6), 0.035 * by * wave(time * 5.2 + m * 0.12), 0.07 * by * wave(time * 5.2 + m * 0.12, 0.2)]), fist: grip(time)[0] });
    return { ...trunk([pitch, up, nod + by * wave(time * 5.2) * 3, look]), place: add(above(place(time)), [0, by * 0.006 * wave(time * 5.2), 0]), leftFoot: leftFoot(time), rightFoot: rightFoot(time), leftHand: shaken(leftHand(time), 1), rightHand: shaken(rightHand(time), -1) };
  });
}
{
  // The right foot goes into it at 0.45 seconds. A look at the sole, a curse with both fists, and three angry scrapes.
  const seconds = 6.4;
  const on = { ...LEFT, knee: [0, 0, 1], toes: 0 };
  const at = (x, y, z, pitch = 0, knee = [-0.1, 0, 1]) => ({ at: [x, 0.095 + y, z], turn: [pitch, -6], knee, toes: Math.min(0, -pitch * 0.2) });
  const home = at(-0.13, 0, -0.05, 0, [0, 0, 1]);
  const [trod, back, ahead] = [at(-0.13, 0.012, 0.24), at(-0.13, 0.012, -0.18, 12), at(-0.13, 0.012, 0.2)];
  const up = at(-0.12, 0.42, -0.3, 96);
  const right = track([0, home], [0.12, home], [0.3, at(-0.13, 0.07, 0.12)], [0.45, trod], [1.15, trod], [1.35, at(-0.13, 0.1, 0.12, 20)], [1.75, up], [2.7, up], [3, at(-0.13, 0.16, 0, 20)], [3.12, at(-0.13, 0, 0.02)], [3.9, at(-0.13, 0, 0.02)], [4.05, at(-0.13, 0.06, 0.14)], [4.17, ahead], [4.4, back], [4.55, at(-0.13, 0.07, 0.04)], [4.67, ahead], [4.9, back], [5.05, at(-0.13, 0.07, 0.04)], [5.17, ahead], [5.45, back], [5.65, at(-0.13, 0.05, -0.1)], [5.8, home]);
  const place = keys([0, [0, 0.84, 0]], [0.45, [-0.02, 0.82, 0.12]], [1.15, [0, 0.81, 0.07]], [1.7, [0.1, 0.82, 0.01]], [2.7, [0.1, 0.815, 0.01]], [3.12, [0.01, 0.8, 0]], [3.9, [0.01, 0.8, 0]], [4.17, [0.09, 0.8, 0.02]], [5.5, [0.09, 0.8, 0.02]], [6, [0, 0.83, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.45, [2, 2, 0, 0, 0]], [0.62, [-2, -3, -8, 0, 0]], [0.95, [8, 9, 34, -14, 0]], [1.3, [7, 8, 30, -14, 0]], [1.75, [5, 7, 24, -62, -6]], [2.45, [7, 8, 28, -64, -6]], [2.7, [2, 2, -10, -20, 0]], [3.12, [16, 14, -2, 0, 0]], [3.4, [10, 8, -26, 0, 0]], [3.9, [12, 10, -18, 0, 0]], [4.17, [10, 9, 30, -12, 0]], [5.4, [10, 9, 30, -12, 0]], [5.8, [2, 3, 10, -10, 0]], [6.1, [0, 1, -4, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const curses = keys([3.05, [0]], [3.15, [1]], [3.8, [1]], [4, [0]]);
  const hand = (m) => {
    const hangs = LOOSE[m > 0 ? "leftHand" : "rightHand"];
    const out = { at: [m * 0.44, 1.14, 0.1], fingers: [m * 0.7, -0.2, 0.5], palm: [0, -1, 0.1], elbow: [m, -0.3, -0.8], fist: 8 };
    const cocked = { at: [m * 0.27, 1.38, 0.2], fingers: [-m * 0.1, 0.8, 0.5], palm: [-m, 0, 0], elbow: [m, -0.7, -0.4], fist: 78 };
    const hit = { at: [m * 0.27, 1.06, 0.26], fingers: [0, -0.1, 1], palm: [-m, 0, 0], elbow: [m, -0.3, -0.9], fist: 78 };
    return track([0, hangs], [0.4, hangs], [0.62, out], [1.3, out], [1.75, { ...out, at: [m * 0.48, 1.2, 0.06] }], [2.6, { ...out, at: [m * 0.48, 1.2, 0.06] }], [2.9, cocked], [3.12, hit], [3.85, hit], [4.2, out], [5.4, out], [6, hangs]);
  };
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const fist = keys([2.6, [10]], [2.85, [78]], [3.85, [78]], [4.2, [12]], [6, [25]]);
  make("step-in-poo", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const by = curses(time)[0] * wave(time * 4.5);
    const shaken = (hand) => ({ ...hand, at: add(hand.at, [0, by * 0.045, 0]), fist: fist(time)[0] });
    return { ...trunk(add(moves(time), [0, 0, by * 3, 0, 0])), place: above(place(time)), leftFoot: on, rightFoot: right(time), leftHand: shaken(leftHand(time)), rightHand: shaken(rightHand(time)) };
  });
}
{
  // The head sinks and the knees go with it. It wakes up with a start, and the second time only a step saves it.
  const seconds = 7;
  const place = keys([0, [0, 0.84, 0]], [1.6, [0, 0.79, 0.03]], [1.78, [0, 0.835, -0.02]], [2.3, [0, 0.84, 0]], [3.9, [0, 0.77, 0.06]], [4.3, [0, 0.74, 0.12]], [4.55, [0.02, 0.78, 0.13]], [5, [0.01, 0.82, 0.07]], [6.1, [0, 0.83, 0.02]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.8, [1, 4, 8, 0, 2]], [1.6, [5, 9, 30, 0, 5]], [1.78, [-3, -4, -14, 0, 0]], [2.3, [0, 1, -2, 16, 0]], [2.8, [1, 3, 4, 0, 0]], [3.9, [8, 12, 34, 0, -5]], [4.3, [17, 14, 36, 0, -6]], [4.5, [8, 0, -26, 0, 0]], [4.8, [0, -3, -10, 44, 0]], [5.2, [0, -2, -8, -46, 0]], [5.55, [1, 2, 6, 14, 0]], [5.7, [1, 2, 6, -14, 0]], [5.85, [1, 2, 6, 12, 0]], [6.05, [0, 1, 0, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const hangs = LOOSE.leftHand;
  const out = { at: [0.48, 1.22, 0.2], fingers: [0.8, 0.1, 0.6], palm: [0, -1, 0.1], elbow: [1, -0.4, -0.6], fist: "open" };
  const eyes = { at: [0.1, 1.53, 0.18], fingers: [-0.8, 0.5, -0.1], palm: [0, 0, -1], elbow: [1, -0.5, 0.2], fist: 45 };
  const hand = track([0, hangs], [1.6, hangs], [1.8, { ...hangs, at: [0.36, 1.02, 0.08] }], [2.3, hangs], [4.3, hangs], [4.5, out], [5, out], [5.45, eyes], [5.6, { ...eyes, at: [0.13, 1.53, 0.17] }], [5.75, eyes], [5.9, { ...eyes, at: [0.13, 1.53, 0.17] }], [6.5, hangs]);
  const right = { ...RIGHT, knee: [0, 0, 1] };
  const left = track([0, { ...LEFT, knee: [0, 0, 1] }], [4.25, { ...LEFT, knee: [0, 0, 1] }], [4.38, { ...step(0.14, 0.12, 0.05, 0, 8), knee: [0, 0, 1] }], [4.5, { ...step(0.15, 0.27, 0, 0, 8), knee: [0.1, 0, 1] }], [6.2, { ...step(0.15, 0.27, 0, 0, 8), knee: [0.1, 0, 1] }], [6.4, { ...step(0.14, 0.1, 0.05, 4, 7), knee: [0, 0, 1] }], [6.6, { ...LEFT, knee: [0, 0, 1] }]);
  make("doze-standing", { part: "whole", seconds, next: "idle", blend: 0.3 }, (time) => ({ ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right, gun: LOWERED, leftHand: hand(time) }));
}
{
  // Any other clothes: hauls something up at the waist with a wriggle, hops on one leg and then on the other to get it over the foot, and pulls it straight.
  const seconds = 6.6;
  const waist = (m, y = 0.98) => ({ at: [m * 0.19, y, 0.15], fingers: [-m * 0.35, -0.75, 0.2], palm: [-m * 0.4, 0, -1], elbow: [m, 0.1, -0.5], fist: 60 });
  const hem = (m) => ({ at: [m * 0.14, 1.32, 0.2], fingers: [-m * 0.5, 0.6, 0], palm: [0, 0, -1], elbow: [m, -0.5, 0], fist: 60 });
  /** When each foot is up. */
  const [first, second] = [[1.7, 2.9], [3.3, 4.5]];
  const lifted = ([from, until]) => keys([from - 0.25, [0]], [from, [1]], [until, [1]], [until + 0.25, [0]]);
  const [left, right] = [lifted(first), lifted(second)];
  const place = keys([0, [0, 0.84, 0]], [0.5, [0, 0.8, 0]], [1.3, [0, 0.82, 0]], [1.7, [-0.11, 0.77, -0.06]], [2.9, [-0.11, 0.77, -0.06]], [3.3, [0.11, 0.77, -0.06]], [4.5, [0.11, 0.77, -0.06]], [4.9, [0, 0.8, 0]], [5.6, [0, 0.83, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.45, [6, 10, 22, 0, 0]], [1.3, [4, 8, 20, 0, 0]], [1.7, [32, 20, 10, 8, -4]], [2.9, [32, 20, 10, 8, -4]], [3.3, [32, 20, 10, -8, 4]], [4.5, [32, 20, 10, -8, 4]], [4.95, [5, 9, 22, 0, 0]], [5.6, [-2, 0, 16, 0, 0]], [6.1, [0, 1, 4, 20, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const wriggle = keys([0.5, [0]], [0.65, [1]], [1.25, [1]], [1.4, [0]], [4.9, [0]], [5.05, [1]], [5.45, [1]], [5.6, [0]]);
  const hand = (m) => track([0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.45, waist(m, 0.94)], [0.65, waist(m, 1.03)], [0.85, waist(m, 0.96)], [1.05, waist(m, 1.04)], [1.4, waist(m)], [4.6, waist(m, 0.95)], [5, waist(m, 1.05)], [5.45, waist(m, 1.05)], [5.7, hem(m)], [5.95, waist(m, 1.02)], [6.35, LOOSE[m > 0 ? "leftHand" : "rightHand"]]);
  const hands = { left: hand(1), right: hand(-1) };
  make("change-disguise", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => {
    const ups = { left: left(time)[0], right: right(time)[0] };
    const on = Math.max(ups.left, ups.right);
    // Two hops for each leg, and the foot jerks as it is pulled at.
    const hop = on > 0.99 ? Math.max(0, wave(time / 0.6)) * 0.05 : 0;
    const tug = wave(time * 3) * 0.02 * on;
    const [w] = wriggle(time);
    const pose = { ...trunk(moves(time)), place: add(above(place(time)), [wave(time * 2.5) * 0.035 * w, hop, 0]) };
    pose.hips = add(pose.hips, [0, wave(time * 2.5) * 12 * w, wave(time * 2.5) * 5 * w]);
    const footUp = (m) => ({ at: [m * 0.05, 0.5 + hop + tug, 0.2], turn: [8, m * 10], knee: [m * 0.7, 0.4, 1], toes: 0 });
    for (const [side, m] of SIDES) {
      const [up, other] = [ups[side], ups[m > 0 ? "right" : "left"]];
      const stands = { ...step(m * 0.13, -0.05, other > 0.99 ? hop : 0, 0, m * 6), knee: [0, 0, 1], toes: 0 };
      const target = footUp(m);
      pose[`${side}Foot`] = { ...stands, at: add(stands.at, target.at.map((v, i) => (v - stands.at[i]) * up)), turn: stands.turn.map((v, i) => v + (target.turn[i] - v) * up), knee: stands.knee.map((v, i) => v + (target.knee[i] - v) * up) };
    }
    for (const [side, m] of SIDES) {
      const [way, up] = ups.left > ups.right ? [1, ups.left] : [-1, ups.right];
      const grabs = world({ at: [way * 0.05 + m * 0.09, 0.6 + hop + tug, 0.24], fingers: [-m * 0.35, -0.8, 0.4], palm: [-m, 0, -0.2], elbow: [m, 0, -0.2], fist: 55 });
      pose[`${side}Hand`] = handOver(inWorld(pose, hands[side](time)), grabs, up);
    }
    return pose;
  });
}
