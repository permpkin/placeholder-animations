// At a window, just to see what is going on out there. The page with the animations has the same one.
import { WINDOW_HURRY } from "../src/things.ts";
import { above, add, animations, keys, make, step, track, wave, world } from "./rig.mjs";
import { gunUntil, handAt, handOver, inWorld, LOOSE, trunk } from "./together.mjs";

/** Metres from the soldier to the glass, in the middle of the wall, and from the ground to the sill. The same distance is in gaze.ts of the simulation. */
const GLASS = 0.5;
const SILL = 0.9;
const SIDES = [["left", 1], ["right", -1]];
const on = (m, z = -0.05, lift = 0) => ({ ...step(m * 0.13, z, lift, 0, m * 6), knee: [0, 0, 1] });
const feet = (seconds, z) => Object.fromEntries(SIDES.map(([side, m]) => {
  const from = m > 0 ? 0.1 : 0.4;
  const back = seconds - (m > 0 ? 0.8 : 0.45);
  return [`${side}Foot`, track([0, on(m)], [from, on(m)], [from + 0.13, on(m, (z - 0.05) / 2, 0.04)], [from + 0.26, on(m, z)], [back, on(m, z)], [back + 0.13, on(m, (z - 0.05) / 2, 0.04)], [back + 0.26, on(m)])];
}));

{
  // Open: both hands on the sill, and the head goes out. A long look to each side, one up, and one straight down.
  const seconds = 8;
  const { leftFoot, rightFoot } = feet(seconds, 0.03);
  const place = keys([0, [0, 0.84, 0]], [0.7, [0, 0.83, 0.05]], [1.2, [0, 0.82, 0.08]], [2.2, [0.03, 0.82, 0.09]], [3.9, [-0.03, 0.82, 0.09]], [5.6, [0, 0.8, 0.1]], [6.6, [0, 0.83, 0.05]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.7, [12, 5, -12, 0, 0]], [1.2, [34, 10, -40, 0, 0]], [1.7, [36, 11, -40, 62, 0]], [2.5, [37, 11, -36, 68, 3]], [2.9, [35, 10, -42, 10, 0]], [3.4, [36, 11, -40, -60, 0]], [4.2, [37, 11, -36, -68, -3]], [4.7, [34, 9, -66, 0, 0]], [5.2, [34, 9, -68, 10, 0]], [5.6, [40, 13, 4, 0, 0]], [6.1, [40, 13, 2, -10, 0]], [6.8, [8, 4, -8, 0, 0]], [7.3, [0, 2, -4, 16, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const holds = keys([0.35, [0]], [0.9, [1]], [6.5, [1]], [7.2, [0]]);
  const sill = (m) => world({ at: [m * 0.27, SILL + 0.05, GLASS - 0.07], fingers: [-m * 0.25, -0.05, 1], palm: [0, -1, 0], elbow: [m, 0.1, -0.7], fist: 10 });
  make("look-out-window", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    for (const [side, m] of SIDES) pose[`${side}Hand`] = handOver(inWorld(pose, LOOSE[`${side}Hand`]), sill(m), holds(time)[0]);
    return pose;
  });
}
{
  // Shut: wipes the glass with a sleeve, and peers through with a hand on each side of the eyes, here and a little further on.
  const seconds = 8;
  const { leftFoot, rightFoot } = feet(seconds, 0.05);
  const place = keys([0, [0, 0.84, 0]], [0.7, [0, 0.83, 0.05]], [2.2, [0, 0.82, 0.09]], [3.8, [0.06, 0.815, 0.09]], [4.4, [0.05, 0.82, 0.07]], [5, [-0.06, 0.815, 0.09]], [6.3, [-0.06, 0.815, 0.09]], [7, [0, 0.83, 0.03]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.7, [5, 4, 2, 0, 0]], [1.8, [6, 4, 0, 0, 0]], [2.3, [11, 7, -10, 0, 0]], [3, [11, 7, -8, 22, 4]], [3.8, [11, 7, -6, 26, 5]], [4.4, [6, 4, -8, 0, 0]], [5, [11, 7, -8, -22, -4]], [5.6, [11, 7, 0, -26, -5]], [6.3, [11, 7, -8, -20, -4]], [6.8, [0, -2, -4, 0, 0]], [7.3, [0, 2, 4, 18, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const wipes = keys([0.4, [0]], [0.75, [1]], [1.75, [1]], [2.2, [0]]);
  const peers = keys([1.8, [0]], [2.3, [1]], [6.3, [1]], [6.9, [0]]);
  const cups = (m) => ({ at: [m * 0.115, 1.45, 0.17], fingers: [-m * 0.05, 1, 0.25], palm: [-m, 0, -0.15], elbow: [m * 0.9, -1, 0.1], fist: 2 });
  make("look-through-window", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    const wiping = world({ at: [0.12 + wave(time * 1.6) * 0.1, 1.42 + wave(time * 1.6, 0.25) * 0.08, GLASS - 0.09], fingers: [-0.3, 0.9, 0.1], palm: [0, 0, 1], elbow: [1, -0.6, 0], fist: 0 });
    for (const [side, m] of SIDES) pose[`${side}Hand`] = inWorld(pose, handOver(LOOSE[`${side}Hand`], cups(m), peers(time)[0]));
    pose.leftHand = handOver(pose.leftHand, wiping, wipes(time)[0]);
    return pose;
  });
}

// -- Windows that open -------------------------------------------------------

/** Metres that the hands keep from the glass, and up to the grip. */
const NEAR = 0.075;
const GRIP_AT = 1.32;
/** Fingers around an upright edge, with the palm to the right (-1) or left (1). */
const edge = (x, palm, y = GRIP_AT, z = GLASS - NEAR) => world({ at: [x, y, z], fingers: [palm * 0.15, 0.55, 0.8], palm: [palm, 0, 0.3], elbow: [0.8, -1, -0.3], fist: 35 });
/** The hands go from place to place, as in `handAt`. The body leans, bends, turns, nods and looks. */
function atWindow(name, seconds, place, moves, left, right = [[0, LOOSE.rightHand]]) {
  const { leftFoot, rightFoot } = feet(seconds, 0.05);
  make(name, { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => {
    const [pitch, up, turn, nod, look] = moves(time);
    const pose = { ...trunk([pitch, up, nod, look]), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    pose.hips = add(pose.hips, [0, turn * 0.3, 0]);
    pose.spine = add(pose.spine, [0, turn * 0.35, 0]);
    pose.chest = add(pose.chest, [0, turn * 0.35, 0]);
    pose.neck = add(pose.neck, [0, -turn * 0.4, 0]);
    return { ...pose, leftHand: handAt(pose, time, ...left), rightHand: handAt(pose, time, ...right) };
  });
}
{
  // The left pane goes to the right, behind the other one. It sticks at first, and the second pull has the whole body in it.
  const seconds = 3.6;
  const [shut, open] = [0.5, -0.06];
  const place = keys([0, [0, 0.84, 0]], [0.6, [0.06, 0.83, 0.07]], [1.25, [0.09, 0.81, 0.08]], [1.9, [-0.08, 0.82, 0.08]], [2.5, [-0.05, 0.83, 0.08]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.6, [4, 4, 8, 6, 10]], [0.85, [4, 4, 0, 8, 10]], [1.25, [6, 5, 14, 12, 8]], [1.9, [4, 4, -26, 0, 0]], [2.3, [10, 8, -10, -8, 20]], [2.8, [6, 5, 0, -10, -24]], [seconds, [0, 1, 0, 0, 0]]);
  atWindow("open-sliding-window", seconds, place, moves, [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.6, edge(shut, -1)], [0.72, edge(shut, -1)], [0.85, edge(shut - 0.03, -1)], [1.3, edge(shut - 0.03, -1)], [1.85, edge(open, -1)], [2.1, edge(open, -1)], [2.7, LOOSE.leftHand]]);
}
{
  // Back to the left with the palm, and a last shove until it is in its frame.
  const seconds = 3.4;
  const [open, shut] = [-0.1, 0.46];
  const palm = (x) => edge(x, 1);
  const place = keys([0, [0, 0.84, 0]], [0.7, [-0.08, 0.82, 0.08]], [1.4, [0.07, 0.82, 0.08]], [1.7, [0.04, 0.81, 0.08]], [1.88, [0.1, 0.82, 0.08]], [2.4, [0.02, 0.83, 0.07]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.4, [6, 5, 0, -6, 20]], [0.75, [4, 4, -26, 0, 4]], [1.4, [4, 4, 6, 4, 8]], [1.68, [6, 6, -4, 8, 8]], [1.88, [4, 3, 14, 6, 6]], [2.4, [2, 2, 0, 6, 0]], [2.7, [0, 1, 0, 10, 0]], [seconds, [0, 1, 0, 0, 0]]);
  atWindow("close-sliding-window", seconds, place, moves, [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.7, palm(open)], [0.85, palm(open)], [1.4, palm(shut - 0.05)], [1.55, palm(shut - 0.05)], [1.68, palm(shut - 0.13)], [1.8, palm(shut - 0.05)], [1.88, palm(shut)], [2.1, palm(shut)], [2.7, LOOSE.leftHand]]);
}
{
  // Two leaves with a hinge between them, which goes out while the left end follows its track to the right.
  const HALF = 0.6;
  const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
  const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
  const grips = (folded) => edge(-HALF + 2 * HALF * cos(folded) - 0.07, folded > 40 ? -0.8 : -1);
  const pushes = (folded) => world({ at: [-HALF + HALF * cos(folded) - 0.03, 1.36, GLASS - 0.06 + HALF * sin(folded)], fingers: [0.15, 0.95, 0.25], palm: [0, 0, 1], elbow: [-0.9, -1, -0.1], fist: 0 });
  {
    const seconds = 4;
    const place = keys([0, [0, 0.84, 0]], [0.7, [0.03, 0.83, 0.08]], [1.2, [0.01, 0.81, 0.13]], [2.1, [-0.2, 0.82, 0.09]], [2.4, [-0.2, 0.82, 0.09]], [3, [-0.06, 0.83, 0.07]], [seconds, [0, 0.84, 0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.7, [4, 4, 0, 8, 4]], [1.2, [9, 7, 4, 4, 0]], [2.1, [5, 5, -36, 0, -6]], [2.4, [5, 5, -36, 0, -6]], [2.9, [10, 8, -6, -14, 24]], [3.3, [4, 3, 0, -10, 0]], [seconds, [0, 1, 0, 0, 0]]);
    const steps = Array.from({ length: 7 }, (_, i) => [1.2 + i * 0.15, grips(20 + i * 10)]);
    atWindow("open-bifold-window", seconds, place, moves, [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.65, grips(0)], [0.8, grips(0)], ...steps, [2.35, grips(80)], [3, LOOSE.leftHand]], [[0, LOOSE.rightHand], [0.2, LOOSE.rightHand], [0.7, pushes(0)], [0.8, pushes(0)], [1.2, pushes(20)], [1.7, LOOSE.rightHand]]);
  }
  {
    const seconds = 4;
    const place = keys([0, [0, 0.84, 0]], [0.75, [-0.2, 0.82, 0.09]], [1.05, [-0.2, 0.82, 0.09]], [1.95, [0.03, 0.82, 0.08]], [2.2, [0.06, 0.81, 0.06]], [3, [0.03, 0.83, 0.07]], [seconds, [0, 0.84, 0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.35, [6, 5, 0, -8, 16]], [0.75, [5, 5, -36, 0, -6]], [1.05, [5, 5, -36, 0, -6]], [1.95, [5, 5, 6, 4, 6]], [2.2, [3, 2, 12, 8, 6]], [2.6, [4, 4, 4, 12, 4]], [3, [2, 2, 0, 6, 0]], [seconds, [0, 1, 0, 0, 0]]);
    const steps = Array.from({ length: 9 }, (_, i) => [1 + i * 0.15, grips(80 - i * 10)]);
    // The latch goes down once it is shut.
    const latch = (down) => ({ ...grips(0), at: add(grips(0).at, [0, -down, 0]) });
    atWindow("close-bifold-window", seconds, place, moves, [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.75, grips(80)], ...steps, [2.5, latch(0)], [2.65, latch(0.07)], [2.8, latch(0.07)], [3.3, LOOSE.leftHand]]);
  }
}

// Torn open by somebody who has no time, with the gun back in the hands at the end.
for (const how of ["sliding", "bifold"]) {
  const { seconds, poseAt, ...facts } = animations[`open-${how}-window`];
  make(`open-${how}-window-fast`, { ...facts, seconds: seconds / WINDOW_HURRY, blend: 0.15, gun: gunUntil(seconds / WINDOW_HURRY) }, (time) => poseAt(time * WINDOW_HURRY));
}
