// In front of a car: its bonnet, and what is below it. The lid turns as BONNETS says, which is that of the saloon car.
import { BONNETS } from "../src/things.ts";
import { add, make, wave, world } from "./rig.mjs";
import { acting, gunUntil, handOn, LOOSE, treads } from "./together.mjs";

const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
const [FOOT_LEFT, FOOT_RIGHT] = [[0.13, -0.05], [-0.13, -0.05]];
const once = (seconds) => ({ part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) });
const SIDES = [[1, "leftHand"], [-1, "rightHand"]];
/** Fingers under the free edge of the lid, and hands on top of it, in the axes of the lid. */
const under = (m, x, fist = 35) => ({ at: [m * x, -0.05, -1.36], fingers: [-m * 0.1, 0.1, 1], palm: [0, 1, -0.1], elbow: [m, -0.6, -0.4], fist });
const hooks = (m, x) => ({ at: [m * x, 0.03, -1.36], fingers: [0, 0.1, 1], palm: [0, -1, 0.1], elbow: [m, -0.6, 0], fist: 40 });
const presses = (m, x, up = 0) => ({ at: [m * x, 0.09 + up, -1.22], fingers: [-m * 0.1, 0.05, 1], palm: [0, -1, 0.05], elbow: [m, 0.3, -0.6], fist: -5 });
/** On the front edge of the car, and somewhere on the engine. */
const leansOn = (m, x = 0.42) => world({ at: [m * x, 0.88, 0.62], fingers: [-m * 0.1, -0.2, 1], palm: [0, -1, -0.1], elbow: [m, 0.1, -0.6], fist: 20 });
const at = (m, [x, y, z], fist = 40, turned = 0) => world({ at: [x, y, z], fingers: [-m * 0.2, -0.65, 0.8], palm: [-m * (0.9 - turned), -0.5, -0.3 - turned * 0.5], elbow: [m, 0.2 + turned * 0.5, -0.5], fist });
const hip = (m) => ({ at: [m * 0.23, 1.0, 0.04], fingers: [-m * 0.4, -0.5, 0.7], palm: [-m, 0, -0.3], elbow: [m, 0, -0.7], fist: 30 });
{
  // Finds the catch at 0.85 seconds and lifts. The steam comes out into its face at 1.6: a step back, an arm before the eyes, and it fans the air until it can look.
  const seconds = 4.6;
  const lid = BONNETS["open-bonnet"];
  const shield = { at: [0.02, 1.62, 0.3], fingers: [-0.9, 0.3, 0.2], palm: [0, 0, 1], elbow: [1, -0.3, 0.4], fist: "open" };
  const fans = (x) => ({ at: [x, 1.52, 0.42], fingers: [0.3, 0.9, 0.2], palm: [0.3, 0, 1], elbow: [-1, -0.6, 0], fist: "flat" });
  make("open-bonnet", once(seconds), acting({
    place: [[0, UP], [0.5, [0, 0.76, 0.02]], [1.05, [0, 0.75, 0.02]], [1.55, [0, 0.83, 0.08]], [1.72, [0, 0.83, 0.02]], [2.05, [0, 0.79, -0.24]], [3, [0, 0.82, -0.24]], [3.7, [0, 0.82, -0.12]], [seconds, UP]],
    moves: [[0, STANDS], [0.5, [28, 13, 2, 0, 0]], [1.05, [29, 13, 6, 0, 4]], [1.55, [4, 2, 2, 0, 0]], [1.72, [2, 0, 6, 0, 0]], [2.05, [-10, -4, 4, 44, -6]], [2.5, [-6, -1, 10, 38, -4]], [2.62, [-2, 8, 18, 30, 0]], [2.75, [-6, 0, 8, 34, -3]], [3, [-4, 0, 2, 16, 0]], [3.7, [12, 9, 6, 0, 3]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [2.05, 0.16, -0.42], [4, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT, [2.3, -0.17, -0.3], [4.4, ...FOOT_RIGHT]),
    leftHand: [[0, LOOSE.leftHand], [0.95, LOOSE.leftHand], [1.35, handOn(lid, under(1, 0.24, 10))], [1.65, handOn(lid, under(1, 0.24, 5))], [1.95, shield], [2.9, shield], [3.5, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.5, handOn(lid, under(-1, 0.02, 10))], [0.68, handOn(lid, under(-1, 0.12, 10))], [0.85, handOn(lid, under(-1, 0.04))], [1.65, handOn(lid, under(-1, 0.04))], [2, fans(-0.3)], ...[2.2, 2.4, 2.6, 2.8, 3, 3.2].map((time, i) => [time, fans(i % 2 ? -0.32 : 0.02)]), [3.8, LOOSE.rightHand]],
  }));
}
{
  // Both hands on the edge, a look at one side and the other, a finger on something that is hot at 2.6 seconds, and it scratches its head.
  const seconds = 6;
  const scratch = (z) => ({ at: [-0.12, 1.76, z], fingers: [0.7, 0.6, -0.2], palm: [0.6, -0.6, 0.2], elbow: [-1, 0.2, 0.2], fist: 40 });
  const shakes = (y) => ({ at: [-0.36, y, 0.24], fingers: [-0.1, -0.7, 0.6], palm: [0.3, -0.5, -0.7], elbow: [-1, -0.2, -0.6], fist: 5 });
  make("inspect-engine", once(seconds), acting({
    place: [[0, UP], [0.7, [0, 0.78, 0.02]], [1.4, [0.07, 0.75, 0.04]], [2.1, [-0.06, 0.74, 0.05]], [2.55, [-0.02, 0.74, 0.06]], [2.75, [0, 0.79, -0.02]], [3.4, [0, 0.78, 0]], [4.1, [0, 0.83, -0.03]], [5.3, [0, 0.84, -0.02]], [seconds, UP]],
    moves: [[0, STANDS], [0.7, [32, 13, 2, 0, 0]], [1.4, [38, 15, 4, 28, 6]], [2.1, [40, 16, 4, -24, -6]], [2.55, [42, 17, 2, -10, 0]], [2.75, [20, 8, 8, -14, 0]], [3.4, [26, 11, 8, 0, 0]], [4.1, [4, 2, 14, 10, 6]], [4.7, [4, 2, 12, -8, 8]], [5.3, [2, 1, 10, 0, 2]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [0.6, 0.17, 0.08], [5.6, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT),
    leftHand: [[0, LOOSE.leftHand], [0.6, leansOn(1)], [3.5, leansOn(1)], [4.2, hip(1)], [5.3, hip(1)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.7, leansOn(-1)], [2, leansOn(-1)], [2.45, at(-1, [-0.1, 0.84, 0.92], "point")], [2.58, at(-1, [-0.1, 0.8, 0.95], "point")], [2.75, shakes(1.16)], [2.88, shakes(1.04)], [3.01, shakes(1.16)], [3.14, shakes(1.04)], [3.27, shakes(1.14)], [3.9, scratch(0.02)], [4.1, scratch(-0.04)], [4.3, scratch(0.02)], [4.5, scratch(-0.04)], [4.7, scratch(0.02)], [5.5, LOOSE.rightHand]],
  }));
}
{
  // Deep in the engine: the left hand holds something, while the right one turns it three times, wipes the brow, pulls hard twice, and pushes it home at 6.35 seconds.
  const seconds = 8;
  const nut = [-0.08, 0.82, 0.95];
  const turns = [0.95, 1.55, 2.15].flatMap((from) => [[from, at(-1, nut, 55)], [from + 0.32, at(-1, add(nut, [-0.06, 0.03, 0.01]), 55, 0.8)], [from + 0.45, at(-1, add(nut, [-0.05, 0.05, 0]), 25, 0.4)]]);
  const brow = (x) => ({ at: [x, 1.62, 0.16], fingers: [0.95, 0.2, 0], palm: [0, 0, -1], elbow: [-1, -0.3, 0.2], fist: 50 });
  const hose = (z, y = 0) => at(-1, [0.05, 0.8 + y, z], 65);
  const holds = at(1, [0.14, 0.8, 0.97], 55);
  const poseAt = acting({
    place: [[0, UP], [0.8, [0, 0.73, 0.06]], [2.7, [0, 0.73, 0.06]], [3.15, [0, 0.79, 0]], [3.7, [0, 0.78, 0]], [4.2, [0, 0.72, 0.07]], [4.6, [0, 0.72, -0.04]], [4.85, [0, 0.72, 0.05]], [5.2, [0, 0.71, -0.1]], [5.6, [0, 0.73, 0.03]], [6.1, [0, 0.76, 0.03]], [6.35, [0, 0.7, 0.09]], [6.8, [0, 0.74, 0.03]], [7.4, [0, 0.83, 0]], [seconds, UP]],
    moves: [[0, STANDS], [0.8, [45, 17, 0, -6, 0]], ...[0.95, 1.55, 2.15].flatMap((from) => [[from, [45, 17, 0, -6, 0]], [from + 0.32, [45, 18, 3, -4, 5]]]), [2.7, [44, 17, 0, 0, 0]], [3.15, [22, 9, 4, 0, 0]], [3.7, [24, 10, 6, 0, 0]], [4.2, [45, 18, 0, 0, 0]], [4.6, [36, 12, -6, 0, 0]], [4.85, [45, 18, 0, 0, 0]], [5.2, [33, 10, -8, 0, 0]], [5.6, [42, 16, 4, 6, 0]], [6.1, [38, 15, 2, 0, 0]], [6.35, [48, 19, 0, 0, 0]], [6.8, [38, 14, 4, 0, 4]], [7.4, [4, 2, 14, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [0.6, 0.18, 0.1], [7.7, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT, [4.2, -0.19, -0.18], [7.4, ...FOOT_RIGHT]),
    leftHand: [[0, LOOSE.leftHand], [0.75, holds], [2.75, holds], [3.15, leansOn(1)], [3.7, leansOn(1)], [4.15, holds], [5.4, holds], [5.9, at(1, [0.2, 0.83, 0.92], 30)], [6.35, at(1, [0.18, 0.78, 0.98], 10)], [6.8, leansOn(1)], [7.6, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], ...turns, [3.05, brow(-0.12)], [3.45, brow(0.05)], [4.1, hose(0.96)], [4.35, hose(0.96)], [4.6, hose(0.9, 0.05)], [4.85, hose(0.96)], [5.2, hose(0.86, 0.08)], [5.6, hose(0.9, 0.06)], [6.1, at(-1, [-0.06, 0.94, 0.9], "flat")], [6.35, at(-1, [-0.06, 0.8, 0.96], "flat")], [6.6, at(-1, [-0.06, 0.8, 0.96], "flat")], [7.1, brow(-0.1)], [7.35, brow(0.05)], [seconds, LOOSE.rightHand]],
  });
  make("repair-engine", once(seconds), (time) => {
    const pose = poseAt(time);
    // It strains while it pulls.
    const t = time > 4.3 && time < 5.3 ? Math.sin(((time - 4.3) / 1) * Math.PI) : 0;
    return { ...pose, head: add(pose.head, [wave(time * 8) * 1.5 * t, 0, wave(time * 7) * 1.5 * t]) };
  });
}
{
  // Pulls it down by the edge, lets it fall the last bit at 1.36 seconds, leans on it with both hands, and claps the dirt off them four times from 2.35 on. A last nod.
  const seconds = 4.4;
  const lid = BONNETS["close-bonnet"];
  const claps = (m, up, apart = 0) => ({ at: [m * (0.035 + apart), 1.18 + m * up, 0.34], fingers: [-m * 0.15, 0.35, 0.9], palm: [-m, 0, 0], elbow: [m, -0.7, -0.2], fist: "flat" });
  const brushes = (m) => [2.35, 2.62, 2.89, 3.16].flatMap((time, i) => [[time - 0.12, claps(m, i % 2 ? -0.07 : 0.07, 0.05)], [time, claps(m, i % 2 ? -0.04 : 0.04)], [time + 0.1, claps(m, i % 2 ? 0.08 : -0.08)]]);
  const hands = Object.fromEntries(SIDES.map(([m, hand]) => [hand, [
    [0, LOOSE[hand]], ...(m < 0 ? [[0.55, handOn(lid, hooks(m, 0.14))], [1.05, handOn(lid, hooks(m, 0.14))]] : [[0.95, LOOSE[hand]]]), [1.4, handOn(lid, presses(m, 0.2, 0.06))], [1.52, handOn(lid, presses(m, 0.2))], [1.8, handOn(lid, presses(m, 0.2))], ...brushes(m), [3.9, LOOSE[hand]],
  ]]));
  make("close-bonnet", once(seconds), acting({
    place: [[0, UP], [0.55, [0, 0.86, 0.12]], [0.75, [0, 0.85, 0.1]], [1.15, [0, 0.77, -0.02]], [1.4, [0, 0.78, 0]], [1.52, [0, 0.74, 0.04]], [1.8, [0, 0.75, 0.04]], [2.3, [0, 0.84, -0.02]], [3.3, [0, 0.84, -0.02]], [seconds, UP]],
    moves: [[0, STANDS], [0.55, [8, 0, -16, 0, 0]], [0.75, [8, 1, -10, 0, 0]], [1.15, [22, 10, 2, 0, 0]], [1.4, [20, 9, 4, 0, 0]], [1.52, [31, 14, 2, 0, 0]], [1.8, [29, 13, 2, 0, 0]], [2.3, [2, 3, 16, 0, 0]], [3.2, [0, 2, 14, 0, 0]], [3.5, [-2, -2, -8, 0, 4]], [3.7, [0, 1, 6, 0, 4]], [3.9, [0, 0, -4, 0, 2]], [seconds, STANDS]],
    leftFoot: treads(1, FOOT_LEFT, [0.45, 0.16, 0.12], [2.2, ...FOOT_LEFT]), rightFoot: treads(-1, FOOT_RIGHT), ...hands,
  }));
}
