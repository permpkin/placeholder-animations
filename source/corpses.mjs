// Finding out whether somebody who lies there is dead. The body lies on its back across the way, with its head to the right.
import { under } from "./basics.mjs";
import { above, add, keys, make, step, track } from "./rig.mjs";
import { ON_BACK } from "./together.mjs";

const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const START = { at: [-0.11, 1.17, 0.17], along: [0.44, -0.2, 0.87], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] };
/** Pointed down at the body. */
const DOWN = { at: [-0.13, 1.16, 0.18], along: [0.12, -0.62, 0.78], up: [0, 0.78, 0.62], elbow: [-0.8, -1, -0.4] };
const body = ([pitch, up, head, look, tilt = 0]) => ({ hips: [pitch, look * 0.08, 0], spine: [up, look * 0.12, 0], chest: [up, look * 0.15, 0], neck: [head * 0.4, look * 0.25, tilt * 0.4], head: [head * 0.6, look * 0.4, tilt * 0.6] });
const across = (animation, left, ahead) => [{ animation, at: [left, ahead], turn: 90 }];
/** A body that somebody gives a push. `[time, push]` says how far it rolls, and the head goes on for longer. */
function pushed(name, seconds, pushes, { roll, loll }) {
  const rolls = keys(...pushes.map(([time, push]) => [time, [push]]));
  make(name, { part: "whole", seconds, next: "lying-on-back", blend: 0 }, (time) => {
    const [now] = rolls(time);
    const [late] = rolls(time - 0.07);
    return { ...ON_BACK, place: add(ON_BACK.place, [-0.02 * now, 0.008 * now, 0]), hips: [-88, roll * now, 0], chest: add(ON_BACK.chest, [0, roll * 0.5 * late, 0]), head: add(ON_BACK.head, [0, loll * late, 0]) };
  });
}

{
  // Two shoves with the foot against the hip, at 0.75 and 1.45 seconds, and a moment to see what happens.
  const seconds = 3;
  const [ahead, hits] = [0.76, [0.75, 1.45]];
  const place = keys([0, [0, 0.84, 0]], [0.4, [0.07, 0.82, 0.02]], [hits[0], [0.08, 0.82, 0.07]], [1.1, [0.08, 0.82, 0.02]], [hits[1], [0.08, 0.81, 0.09]], [1.85, [0.05, 0.82, 0.02]], [2.5, [0, 0.82, 0.02]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.4, [2, 5, 18, 0]], [hits[0], [-3, 6, 22, -4]], [1.1, [3, 5, 18, -4]], [hits[1], [-5, 7, 22, -4]], [1.9, [8, 8, 20, -10]], [2.4, [8, 8, 18, -16]], [seconds, [0, 1, 0, 0]]);
  const back = { at: [-0.12, 0.24, -0.16], turn: [36, -4], knee: [-0.1, 0.2, 1] };
  const on = (deep) => ({ at: [-0.1, 0.2, 0.4 + deep], turn: [4, -2], knee: [-0.1, 0.4, 1] });
  const stands = { ...RIGHT, knee: [0, 0, 1] };
  const right = track([0, stands], [0.15, stands], [0.45, back], [hits[0], on(0.02)], [0.85, on(0.03)], [1.12, back], [hits[1], on(0.05)], [1.55, on(0.06)], [1.85, { at: [-0.13, 0.2, 0.1], turn: [10, -6], knee: [0, 0.1, 1] }], [2.05, stands]);
  const gun = track([0, START], [0.4, DOWN], [2.5, DOWN], [seconds, START]);
  pushed("kick-body-kicked", seconds, [[0, 0], [hits[0] - 0.02, 0], [hits[0] + 0.1, 0.7], [hits[0] + 0.4, 0], [hits[1] - 0.02, 0], [hits[1] + 0.1, 1.2], [hits[1] + 0.5, 0], [seconds, 0]], { roll: -9, loll: -16 });
  make("kick-body", { part: "whole", seconds, next: "idle", partners: across("kick-body-kicked", -0.32, ahead) }, (time) => {
    const held = gun(time);
    return { ...body(moves(time)), place: above(place(time)), leftFoot: LEFT, rightFoot: right(time), gun: held, leftHand: under(held) };
  });
}
{
  // Comes half a step closer and leans over. The head of the body falls to the side at 1.9 seconds, which gives the soldier a start.
  const [seconds, start] = [5.6, 1.9];
  const place = keys([0, [0, 0.84, 0]], [0.6, [0, 0.8, 0.1]], [0.95, [0, 0.8, 0.09]], [1.7, [0, 0.77, 0.2]], [start + 0.03, [0, 0.77, 0.2]], [start + 0.22, [0, 0.8, -0.03]], [2.8, [0, 0.8, -0.02]], [3.5, [0, 0.75, 0.2]], [4.6, [0, 0.75, 0.2]], [5.1, [0, 0.81, 0.06]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.6, [5, 4, 8, 0]], [0.95, [1, 1, 10, 4]], [1.7, [14, 10, 2, -6]], [start + 0.03, [14, 10, 2, -6]], [start + 0.22, [-6, -5, 14, 0]], [2.3, [-4, -3, 14, 0]], [2.8, [-3, -2, 14, 2]], [3.5, [17, 13, 0, -14]], [4, [17, 13, 0, 10]], [4.5, [17, 13, 0, -4]], [seconds, [0, 1, 0, 0]]);
  const tilts = keys([0, [0]], [1.2, [0]], [1.7, [9]], [start + 0.2, [0]], [3, [0]], [3.5, [-12]], [4, [10]], [4.6, [0]]);
  const left = track([0, LEFT], [0.15, LEFT], [0.4, step(0.13, 0.12, 0.05, 2, 6)], [0.65, step(0.13, 0.28, 0, 0, 6)], [4.75, step(0.13, 0.28, 0, 0, 6)], [4.98, step(0.13, 0.1, 0.05, 4, 6)], [5.2, LEFT]);
  const right = track([0, RIGHT], [1.2, RIGHT], [1.7, step(-0.13, -0.04, 0.03, 18, -6)], [start + 0.04, step(-0.13, -0.04, 0.03, 18, -6)], [start + 0.14, step(-0.15, -0.14, 0.05, 4, -10)], [start + 0.24, step(-0.16, -0.24, 0, 0, -14)], [3.1, step(-0.16, -0.24, 0, 0, -14)], [3.5, step(-0.16, -0.23, 0.03, 18, -12)], [4.5, step(-0.16, -0.23, 0.03, 18, -12)], [4.72, step(-0.16, -0.24, 0, 0, -14)], [5.2, step(-0.16, -0.24, 0, 0, -14)], [5.35, step(-0.14, -0.14, 0.04, 2, -8)], [5.5, RIGHT]);
  const UP = { at: [-0.13, 1.25, 0.16], along: [0.1, -0.35, 0.93], up: [0, 0.93, 0.35], elbow: [-1, -0.7, -0.4] };
  const gun = track([0, START], [0.6, DOWN], [start + 0.03, DOWN], [start + 0.2, UP], [2.6, UP], [3.4, DOWN], [4.6, DOWN], [seconds, START]);
  const falls = keys([start - 0.06, [0]], [start + 0.12, [1]], [start + 0.3, [0.9]]);
  make("inspect-body-inspected", { part: "whole", seconds, next: "lying-on-back", blend: 0 }, (time) => {
    // It looks up until then.
    const [t] = falls(time);
    return { ...ON_BACK, neck: [2, 14 * t, 0], head: [2, 26 * t, 4 * t] };
  });
  make("inspect-body", { part: "whole", seconds, next: "idle", blend: 0.3, partners: across("inspect-body-inspected", 0.3, 1.3) }, (time) => {
    const held = gun(time);
    const [lean, up, head, look] = moves(time);
    return { ...body([lean, up, head, look, tilts(time)[0]]), place: above(place(time)), leftFoot: left(time), rightFoot: right(time), gun: held, leftHand: under(held) };
  });
}
{
  // The barrel pushes the chest at 0.8 and 1.25 seconds. Then the soldier looks to the left, to the right and behind.
  const [seconds, taps] = [4.6, [0.8, 1.25]];
  const place = keys([0, [0, 0.84, 0]], [0.55, [0, 0.74, 0.06]], [1.4, [0, 0.74, 0.07]], [1.9, [0, 0.78, 0]], [3.9, [0, 0.79, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.55, [20, 9, 2, 0]], [1.45, [21, 9, 2, 0]], [1.9, [6, 6, -8, 10]], [2.2, [6, 6, -8, 62]], [2.65, [6, 6, -8, 62]], [3.1, [6, 6, -8, -66]], [3.65, [6, 6, -8, -66]], [4.1, [3, 4, -4, 0]], [seconds, [0, 1, 0, 0]]);
  const left = track([0, LEFT], [0.12, LEFT], [0.3, step(0.15, 0.05, 0.05, 2, 10)], [0.48, step(0.17, 0.14, 0, 0, 14)], [4, step(0.17, 0.14, 0, 0, 14)], [4.18, step(0.15, 0.05, 0.05, 2, 10)], [4.36, LEFT]);
  const LOW = { at: [-0.12, 1.06, 0.32], along: [0.12, -0.34, 0.93], up: [0, 0.93, 0.34], elbow: [-1, -0.4, -0.6] };
  const into = { ...LOW, at: add(LOW.at, [0.012, -0.034, 0.093]) };
  const taken = { at: [-0.12, 1.15, 0.2], along: [0.2, -0.3, 0.93], up: [0, 1, 0], elbow: [-0.8, -1, -0.4] };
  const gun = track([0, START], [0.55, LOW], [taps[0], into], [1, LOW], [taps[1], into], [1.5, LOW], [1.95, taken], [4, taken], [seconds, START]);
  // The left hand comes closer to the grip, or it would be too far from the shoulder.
  const reaches = keys([0, [0.25]], [0.5, [0.13]], [1.5, [0.13]], [1.9, [0.25]]);
  pushed("tap-body-tapped", seconds, [[0, 0], [taps[0] - 0.04, 0], [taps[0] + 0.04, 0.6], [taps[0] + 0.3, 0], [taps[1] - 0.04, 0], [taps[1] + 0.04, 0.7], [taps[1] + 0.35, 0], [seconds, 0]], { roll: -4, loll: 9 });
  make("tap-body", { part: "whole", seconds, next: "idle", partners: across("tap-body-tapped", 0.3, 0.86) }, (time) => {
    const held = gun(time);
    return { ...body(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: RIGHT, gun: held, leftHand: under(held, [0, 0.02, reaches(time)[0]]) };
  });
}
