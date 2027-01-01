// Short ways to say what the body does at some moments, for movements made with `acting`.
import { CROUCHED } from "./basics.mjs";
import { make, step, travelling } from "./rig.mjs";
import { acting, gunUntil, LOOSE } from "./together.mjs";

export const hand = (at, fingers, palm, elbow, fist = 25) => ({ at, fingers, palm, elbow, fist });
/** For the left hand with `m` 1, and the same for the right one with -1. */
export const sided = (m, [x, y, z], [fx, fy, fz], [px, py, pz], [ex, ey, ez], fist = 25) => hand([m * x, y, z], [m * fx, fy, fz], [m * px, py, pz], [m * ex, ey, ez], fist);
export const stands = (m, x = 0.13, z = -0.05, yaw = 6) => ({ ...step(m * x, z, 0, 0, m * yaw), knee: [m * 0.1, 0, 1] });
export const KNEE = { leftFoot: CROUCHED.leftFoot, rightFoot: CROUCHED.rightFoot };
/** Hips above the ground on one knee, and how the trunk is: up, and bent down to the ground ahead. */
export const KNEELS = [0, 0.479, -0.03];
export const UPRIGHT = [8, 8, -16, 0, 0];
export const BENDS = [0, 0.42, -0.04];
export const BENT = [44, 20, -24, 0, 0];

/** Hands somewhere for some time, one after the other: `[from, until, hand]`. */
export const rests = (...all) => all.flatMap(([from, until, it]) => [[from, it], [until, it]]);
/** Down on one knee, and up again at `up` unless it stays there. */
export function kneeling(up = null) {
  const lifts = { ...KNEE.rightFoot, at: [-0.13, 0.2, -0.2], turn: [30, -4], toes: -10 };
  const down = { leftFoot: [[0, stands(1)], [0.1, stands(1)], [0.25, { ...KNEE.leftFoot, at: [0.13, 0.15, 0.1] }], [0.4, KNEE.leftFoot]], rightFoot: [[0, stands(-1)], [0.25, stands(-1)], [0.4, lifts], [0.55, KNEE.rightFoot]] };
  if (up === null) return down;
  return {
    leftFoot: [...down.leftFoot, [up + 0.3, KNEE.leftFoot], [up + 0.45, { ...KNEE.leftFoot, at: [0.13, 0.14, 0.08] }], [up + 0.6, stands(1)]],
    rightFoot: [...down.rightFoot, [up, KNEE.rightFoot], [up + 0.18, lifts], [up + 0.35, stands(-1)]],
  };
}
const STILL = [0, 1, 0, 0, 0];
/** All of the body, from standing to standing unless `facts` say otherwise. */
export function whole(name, seconds, { place = [[0, [0, 0.84, 0]]], moves = [[0, STILL]], left, right, leftFoot = [[0, stands(1)]], rightFoot = [[0, stands(-1)]], ...rest }, facts = {}) {
  const hands = { leftHand: left ?? [[0, LOOSE.leftHand]], rightHand: right ?? [[0, LOOSE.rightHand]] };
  make(name, { part: "whole", seconds, ...(facts.repeats ? {} : { next: "idle" }), blend: 0.25, gun: gunUntil(seconds), ...facts }, facts.travel ? travelling(seconds, facts.travel, acting({ place, moves, leftFoot, rightFoot, ...hands, ...rest })) : acting({ place, moves, leftFoot, rightFoot, ...hands, ...rest }));
}
/** Only from the hips up, whatever the legs do. `gun` says where a gun in the right hand is, after some seconds. */
export function upper(name, seconds, { moves = [[0, STILL]], left, right, gun = null }, facts = {}) {
  const poseAt = acting({ place: [[0, [0, 0.84, 0]]], moves, leftFoot: [[0, stands(1)]], rightFoot: [[0, stands(-1)]], leftHand: left ?? [[0, LOOSE.leftHand]], rightHand: right ?? [[0, LOOSE.rightHand]] });
  make(name, { part: "torso", seconds, blend: 0.2, gun: gun ? [[0, "right"]] : facts.repeats ? [[0, "side"]] : gunUntil(seconds), ...facts }, (time) => {
    const { place, hips, leftFoot, rightFoot, ...pose } = poseAt(time);
    return gun ? { ...pose, gun: gun(time) } : pose;
  });
}

/** Something of whoever stands opposite, as the other one sees it who is `far` ahead and looks back. */
export const opposite = (far, thing) => {
  const way = ([x, y, z]) => [-x, y, -z];
  return { ...thing, in: "world", at: [-thing.at[0], thing.at[1], far - thing.at[2]], fingers: way(thing.fingers), palm: way(thing.palm), elbow: way(thing.elbow) };
};
/** For a body that lies on its back across the way of somebody who kneels beside it, with its chest right ahead and its head to the right. */
export const beside = (animation, ahead = 0.5) => [{ animation, at: [0.28, ahead], turn: 90 }];
/** On both knees. */
export const ON_KNEES = {
  leftFoot: { at: [0.13, 0.13, -0.42], turn: [100, 4], knee: [0.15, -1, 0.5], toes: -40 }, rightFoot: { at: [-0.13, 0.13, -0.42], turn: [100, -4], knee: [-0.15, -1, 0.5], toes: -40 },
};
export function toKnees(up) {
  const [down, back] = [kneeling(), kneeling(up)];
  return {
    leftFoot: [...down.leftFoot, [0.6, KNEE.leftFoot], [0.85, ON_KNEES.leftFoot], [up - 0.35, ON_KNEES.leftFoot], [up - 0.1, KNEE.leftFoot], ...back.leftFoot.slice(down.leftFoot.length)],
    rightFoot: [...down.rightFoot, [0.85, ON_KNEES.rightFoot], [up - 0.35, ON_KNEES.rightFoot], ...back.rightFoot.slice(down.rightFoot.length)],
  };
}
