// Off a bike that tips over, to its side. The bike is under the hips at first, as in bikes.mjs and cycling.mjs, and falls by itself.
import { animations, keys, make, travelling, world } from "./rig.mjs";
import { acting, oneThen, seenIn } from "./together.mjs";

/** Seconds of getting up at which it already lies on its back, and at which it does here. */
const JOINS = 1.5;
const DOWN = 1.4;
/** Metres from the bike to where it lies. */
const [ASIDE, AHEAD] = [1.15, 0.35];
const wakes = animations["wake-up-back"];

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // The foot on that side reaches for the ground too late. It lands on the hip and the arm, and rolls onto its back.
  const foot = (k, ...all) => all.map(([time, x, y, z, pitch = 0]) => [time, { at: [m * x, y, z], turn: [pitch, k * 8], knee: [k * 0.3, 0.8, 0.7], toes: 0 }]);
  const near = foot(m, [0, 0.21, 0.42, -0.07], [0.2, 0.24, 0.4, -0.05], [0.4, 0.55, 0.1, 0.02], [0.6, 0.62, 0.11, 0.15], [0.85, 1, 0.12, 0.7], [DOWN, ASIDE + 0.17, 0.095, 0.95]);
  const far = foot(-m, [0, -0.21, 0.42, -0.07], [0.35, -0.12, 0.6, 0], [0.6, 0.4, 0.75, 0.3], [0.85, 0.75, 0.6, 0.75, -20], [1.1, ASIDE - 0.2, 0.25, 0.95, -20], [DOWN, ASIDE - 0.17, 0.095, 0.95]);
  const grip = (k) => world({ at: [k * 0.3, 1.1, 0.34], fingers: [-k * 0.1, -0.15, 1], palm: [0, -1, -0.1], elbow: [k, -0.55, -0.4], fist: 60 });
  const ground = (x, z) => world({ at: [m * x, 0.09, z], fingers: [m * 0.8, 0, 0.5], palm: [0, -1, 0], elbow: [m * 0.4, 0.6, -0.6], fist: 5 });
  const flung = world({ at: [m * 0.35, 1.05, 0.55], fingers: [m * 0.3, 0.6, 0.6], palm: [0, -0.6, 0.6], elbow: [-m, -0.3, 0], fist: 5 });
  const rests = (k) => world({ at: [m * ASIDE + k * 0.36, 0.09, 0.15], fingers: [k * 0.4, 0, 0.5], palm: [0, -1, 0], elbow: [k, 0, -0.5], fist: 10 });
  const own = { near: [[0, grip(m)], [0.25, grip(m)], [0.5, ground(1.05, 0.2)], [0.85, ground(1.3, 0.2)], [DOWN, rests(m)]], far: [[0, grip(-m)], [0.4, grip(-m)], [0.65, flung], [DOWN, rests(-m)]] };
  const rolls = keys([0, [8, 0]], [0.25, [6, -22]], [0.45, [4, -50]], [0.62, [0, -78]], [0.85, [-24, -66]], [1.1, [-60, -28]], [DOWN, [-84, 0]]);
  const falls = acting({
    place: [[0, [0, 0.9, -0.2]], [0.25, [m * 0.2, 0.84, -0.17]], [0.45, [m * 0.5, 0.55, -0.05]], [0.62, [m * 0.78, 0.2, 0.08]], [0.72, [m * 0.85, 0.22, 0.14]], [0.85, [m * 0.95, 0.17, 0.22]], [DOWN, [m * ASIDE, 0.14, AHEAD]]],
    moves: [[0, [0, 9, -20, 0, 0]], [0.25, [0, 8, -10, m * 14, m * 22]], [0.45, [0, 14, 6, m * 24, m * 26]], [0.62, [0, 18, 12, 0, m * 34]], [0.85, [0, 20, 22, 0, m * 14]], [DOWN, [0, 6, 14, 0, 0]]],
    more: (time) => { const [pitch, roll] = rolls(time); return { hips: [pitch, 0, m * roll] }; },
    leftFoot: m > 0 ? near : far, rightFoot: m > 0 ? far : near, leftHand: m > 0 ? own.near : own.far, rightHand: m > 0 ? own.far : own.near,
  });
  const seconds = DOWN + wakes.seconds - JOINS;
  const travel = [m * ASIDE + wakes.travel[0], AHEAD + wakes.travel[1]];
  make(`fall-off-bike-${side}`, { part: "whole", seconds, next: "idle", travel, blend: 0.12, gun: [[0, "side"], [seconds - 0.3, "right"]] }, travelling(seconds, travel, oneThen(falls, DOWN, (time) => seenIn("wake-up-back", [m * ASIDE, 0, AHEAD])(JOINS + time), 0.4)));
}
