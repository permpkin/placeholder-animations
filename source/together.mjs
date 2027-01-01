// For what two or more soldiers do together: poses in one shared place, and those of somebody who can't move.
import { Euler, Vector3 } from "three";
import { placeAlong } from "../src/things.ts";
import { above, add, animations, handPose, keys, make, mix, mixHands, pointOn, rotated, step, track, vec, world } from "./rig.mjs";

/** Moves everything that is in the world. */
export function moved(pose, by) {
  const next = { ...pose, place: add(pose.place, by) };
  for (const [name, value] of Object.entries(pose)) if ((name.endsWith("Foot") && value.in !== "hips") || value?.in === "world") next[name] = { ...value, at: add(value.at, by) };
  return next;
}

/** Turns a place around the one where the body began. */
const around = ([x, z], degrees) => {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  return [x * cos + z * sin, z * cos - x * sin];
};
/** How much shorter the way of somebody is who turns all the while. */
const bend = (degrees) => (degrees === 0 ? 1 : Math.sin((degrees * Math.PI) / 360) / ((degrees * Math.PI) / 360));
/** For a body that turns and gets somewhere else at once: poses in the world, and the `travel` and `turn` that lead to `end`, which is to the left, ahead and up of the beginning. */
export function leading(seconds, end, turn, poseAt) {
  const [left, ahead] = around(end, -turn / 2).map((v) => v / bend(turn));
  return [{ travel: [left, ahead, end[2]], turn }, (time) => {
    const share = time / seconds;
    const [x, z] = around([left, ahead], (turn * share) / 2).map((v) => v * share * bend(turn * share));
    return rotated(moved(poseAt(time), [-x, -end[2] * share, -z]), -turn * share);
  }];
}

/** The gun is back for whoever goes on with nothing in the hands. */
export const gunUntil = (seconds) => [[0, "side"], [seconds - 0.25, "right"]];
/** Leans ahead at the hips, bends the back, nods, looks to the left and leans over to the right, also at the hips. */
export const trunk = ([pitch, up, nod, look = 0, side = 0]) => ({ hips: [pitch, 0, side * 0.4], spine: [up, look * 0.08, side * 0.3], chest: [up, look * 0.12, side * 0.3], neck: [nod * 0.4, look * 0.35, 0], head: [nod * 0.6, look * 0.45, 0] });

export const LOOSE = {
  leftHand: { at: [0.3, 0.95, 0.03], fingers: [0, -1, 0.1], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 25 },
  rightHand: { at: [-0.3, 0.95, 0.03], fingers: [0, -1, 0.1], palm: [1, 0, 0], elbow: [-0.6, 0, -1], fist: 25 },
};
/** A hand on its way from one place to another. Both are in the world. */
export const handOver = (from, to, t) => ({ ...from, at: mix(from.at, to.at, t), fingers: mix(from.fingers, to.fingers, t), palm: mix(from.palm, to.palm, t), elbow: mix(from.elbow, to.elbow, t) });
export const inWorld = (pose, hand) => world({ ...hand, at: pointOn(pose, "chest", hand.at) });
/** The wrist of a hand whose fist is around something there. */
export const fistAround = (m, [x, y, z], fingers, palm, elbow, fist = 68) => {
  const [f, p] = [fingers, palm].map((v) => vec(v).normalize());
  return world({ at: vec([x, y, z]).addScaledVector(f, -0.085).addScaledVector(p, -0.04).toArray(), fingers, palm, elbow, fist });
};
/** A hand at some height around a thick rope that hangs 0.2 m ahead, and the rest of whoever slides down it. */
export const onRope = (m, y, z = 0.2) => fistAround(m, [0, y, z], [-m * 0.35, 0.25, 0.9], [-m * 0.95, 0, -0.3], [m * 0.8, -0.8, 0.1], 62);
export const ROPE_FEET = { leftFoot: { at: [0.055, 0.2, 0.13], turn: [30, -6], knee: [0.8, 0, 0.8], toes: 0 }, rightFoot: { at: [-0.055, 0.16, 0.13], turn: [34, 6], knee: [-0.8, 0, 0.8], toes: 0 } };
export const ON_ROPE_AT = { place: [0, 0.88, -0.06], moves: [2, -2, 20, 12, 0], hands: [1.8, 1.56] };
/** A hand that goes from place to place and rests at each. Each is `[time, hand]`, and those that aren't in the world go along with the chest. */
export function handAt(pose, time, ...all) {
  const there = (hand) => (hand.in === "world" ? hand : inWorld(pose, hand));
  const i = all.findIndex(([at]) => at > time);
  if (i <= 0) return there(all.at(i)[1]);
  const [[from, a], [to, b]] = [all[i - 1], all[i]];
  const share = (time - from) / (to - from);
  const t = share * share * (3 - 2 * share);
  return { ...handOver(there(a), there(b), t), fist: mixHands(a.fist, b.fist, t) };
}
/** Like `inWorld`, and turned with the chest as well, so that it is exactly where the chest would have it. For bodies that lie or bend far over. */
export const carried = (pose, hand) => {
  const at = pointOn(pose, "chest", hand.at);
  const turned = (way) => pointOn(pose, "chest", add(hand.at, way)).map((v, i) => v - at[i]);
  return world({ ...hand, at, fingers: turned(hand.fingers), palm: turned(hand.palm), elbow: turned(hand.elbow) });
};
/** Lifts knees, elbows and toes that would be in the ground. For bodies on their way down or up. */
export function onGround(pose) {
  const depth = (points) => Math.max(0, ...points.map(([bone, point]) => -pointOn(pose, bone, point)[1]));
  const joints = [1, -1].flatMap((m) => [[m > 0 ? "leftLowerLeg" : "rightLowerLeg", [m * 0.09, 0.45, 0.05]], [m > 0 ? "leftLowerArm" : "rightLowerArm", [m * 0.44, 1.39, -0.08]]]);
  const lifted = { ...pose, place: add(pose.place, [0, depth(joints), 0]) };
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    const foot = pose[`${side}Foot`];
    // One that is mostly on its way to a place at the hips goes with them.
    if (foot.in === "hips" || foot.to?.[1] > 0.8) continue;
    const deep = depth([[`${side}Toes`, [m * 0.09, 0.02, 0.17]]]);
    lifted[`${side}Foot`] = { ...foot, at: add(foot.at, [0, deep / (1 - (foot.to?.[1] ?? 0)), 0]) };
  }
  return lifted;
}
export const mixed = (a, b, t) => Object.fromEntries(["place", "hips", "spine", "chest", "neck", "head"].map((name) => [name, mix(a[name] ?? [0, 0, 0], b[name] ?? [0, 0, 0], t)]));

// -- Lying still -------------------------------------------------------------

/** Around where the soldier is, so the ones who fall have to end there. */
export const ON_BACK = {
  place: above([0, 0.14, 0.1]), hips: [-88, 0, 0], spine: [0, 0, 3], chest: [2, 0, 3], neck: [2, 14, 0], head: [2, 26, 4],
  leftFoot: { at: [0.17, 0.08, 0.86], turn: [-68, 24], knee: [0.3, 1, 0] }, rightFoot: { at: [-0.2, 0.09, 0.8], turn: [-66, -34], knee: [-0.7, 1, 0] },
  leftHand: world({ at: [0.42, 0.1, -0.12], fingers: [0.5, 0, 0.9], palm: [0, 1, 0], elbow: [1, 0, -0.4], fist: 25 }), rightHand: world({ at: [-0.36, 0.1, 0.02], fingers: [-0.2, 0, 1], palm: [0, -1, 0], elbow: [-1, 0, -0.3], fist: 25 }),
};
export const ON_FRONT = {
  place: above([0, 0.15, 0.1]), hips: [88, 0, 0], spine: [0, 0, 3], chest: [-2, 0, 3], neck: [-4, 24, 0], head: [-4, 40, 0],
  leftFoot: { at: [0.16, 0.16, -0.68], turn: [112, 24], knee: [0.8, -0.3, 0.2], toes: 0 }, rightFoot: { at: [-0.24, 0.16, -0.6], turn: [112, -34], knee: [-1, 0, 0.2], toes: 0 },
  leftHand: world({ at: [0.36, 0.09, 0.86], fingers: [0.1, 0, 1], palm: [0, -1, 0], elbow: [1, 0, 0], fist: 25 }), rightHand: world({ at: [-0.36, 0.09, 0.12], fingers: [-0.2, 0, -1], palm: [0, 1, 0], elbow: [-1, 0, 0.3], fist: 25 }),
};
const STILL = { part: "whole", seconds: 1, repeats: true };
make("lying-on-back", STILL, () => ON_BACK);
make("lying-on-front", STILL, () => ON_FRONT);

// -- Whole movements from lists of moments --------------------------------------

/** Those around a time that say what happens then. Each may be worked out from the time and the pose so far. */
function around4(list, time, pose) {
  const after = list.findIndex(([at]) => at >= time);
  const i = after < 0 ? list.length - 1 : after;
  return list.slice(Math.max(0, i - 2), i + 2).map(([at, thing]) => [at, typeof thing === "function" ? thing(time, pose) : thing]);
}
const wholeFoot = ({ at, turn, knee = [0, 0, 1], toes }) => ({ at, turn: [turn[0], turn[1] ?? 0], knee, toes: [toes ?? Math.min(0, -turn[0] * 0.6)] });
const wholeHand = ({ at, fingers, palm, elbow, fist = 25 }) => ({ at, fingers, palm, elbow, fist: handPose(fist) });
function handAlong(list, time, pose) {
  const near = around4(list, time, pose);
  const [inWorld_, inChest] = [near.filter(([, it]) => it.in === "world"), near.filter(([, it]) => it.in !== "world")];
  const at = (all) => track(...all.map(([t, it]) => [t, wholeHand(it)]))(time);
  if (inWorld_.length === 0) return at(inChest);
  if (inChest.length === 0) return world(at(inWorld_));
  const [share] = keys(...near.map(([t, it]) => [t, [it.in === "world" ? 1 : 0]]))(time);
  const [own, there] = [at(inChest), at(inWorld_)];
  return { ...handOver(inWorld(pose, own), world(there), share), fist: mixHands(own.fist, there.fist, share) };
}
/** `place` is where the hips are, `moves` how the trunk is (see `trunk`), and both hands and feet are lists of `[time, thing]`. A hand goes along with the chest unless it is in the `world`. */
export function acting({ place, moves, facing = [[0, [0]]], leftFoot, rightFoot, leftHand = [[0, LOOSE.leftHand]], rightHand = [[0, LOOSE.rightHand]], more = null }) {
  const [placeAt, movesAt, facingAt] = [place, moves, facing].map((it) => (typeof it === "function" ? it : keys(...it)));
  return (time) => {
    const pose = { ...trunk(movesAt(time)), place: above(placeAt(time)), facing: facingAt(time)[0] };
    if (more) Object.assign(pose, more(time, pose));
    for (const [name, list] of [["leftFoot", leftFoot], ["rightFoot", rightFoot]]) {
      const { toes: [toes], ...foot } = track(...around4(list, time, pose).map(([t, it]) => [t, wholeFoot(it)]))(time);
      pose[name] = { ...foot, toes };
    }
    pose.leftHand = handAlong(leftHand, time, pose);
    pose.rightHand = handAlong(rightHand, time, pose);
    return pose;
  };
}
/** Moments of a foot that goes from place to place: `[time, x, z, yaw]` says when it stands there. It takes the last 0.3 seconds for that, or less. */
export function treads(m, [x, z, yaw = m * 6], ...all) {
  const on = (x_, z_, yaw_, lift = 0) => ({ ...step(x_, z_, lift, 0, yaw_), knee: [Math.sin((yaw_ * Math.PI) / 180) + m * 0.1, 0, Math.cos((yaw_ * Math.PI) / 180)] });
  const list = [[0, on(x, z, yaw)]];
  let last = [x, z, yaw];
  for (const [time, x_, z_, yaw_ = m * 6, high = 0.06] of all) {
    const leaves = Math.max(time - 0.3, list.at(-1)[0] + 0.02);
    list.push([leaves, on(...last)], [(leaves + time) / 2, on(...mix(last, [x_, z_, yaw_], 0.5), high)], [time, on(x_, z_, yaw_)]);
    last = [x_, z_, yaw_];
  }
  return list;
}
/** A foot in the air, at a place that goes along with the hips. */
export const tucked = (m, at, pitch = 30) => (_, pose) => {
  const from = pointOn(pose, "hips", [0, 0, 0]);
  return { at: pointOn(pose, "hips", at), turn: [pose.hips[0] + pitch, (pose.facing ?? 0) + m * 6], knee: pointOn(pose, "hips", [m * 0.2, 0, 1]).map((v, i) => v - from[i]), toes: 0 };
};
/** A place on a thing that moves, and a way as seen from it. */
const turnBy = (v, [x, y, z]) => new Vector3(...v).applyEuler(new Euler(...[x, y, z].map((degrees) => (degrees * Math.PI) / 180), "YXZ")).toArray();
export const pointAlong = (path, time, point) => {
  const { at, turn } = placeAlong(path, time);
  return add(at, turnBy(point, turn));
};
/** A foot or a hand that stays on a thing that moves, both as if the thing stood at 0. */
export const footOn = (path, foot) => (time) => {
  const { turn } = placeAlong(path, time);
  return { toes: 0, ...foot, at: pointAlong(path, time, foot.at), turn: [foot.turn[0] + turn[0] * Math.cos(((foot.turn[1] ?? 0) * Math.PI) / 180), (foot.turn[1] ?? 0) + turn[1]], knee: turnBy(foot.knee ?? [0, 0, 1], turn) };
};
export const handOn = (path, hand) => (time) => {
  const { turn } = placeAlong(path, time);
  return world({ ...hand, at: pointAlong(path, time, hand.at), fingers: turnBy(hand.fingers, turn), palm: turnBy(hand.palm, turn), elbow: turnBy(hand.elbow, turn) });
};
/** Another animation as it is seen in the world, from `at` on: for movements that go on with one that is there already. */
export const seenIn = (name, by = [0, 0, 0]) => {
  const { travel, seconds, poseAt } = animations[name];
  return (time) => moved(poseAt(time), [by[0] + (travel[0] * time) / seconds, by[1], by[2] + (travel[1] * time) / seconds]);
};
/** From one whole pose to another. */
export function blended(a, b, t) {
  const pose = { ...b, ...mixed(a, b, t), facing: (a.facing ?? 0) + ((b.facing ?? 0) - (a.facing ?? 0)) * t };
  for (const side of ["left", "right"]) {
    const [from, to] = [wholeFoot(a[`${side}Foot`]), wholeFoot(b[`${side}Foot`])];
    pose[`${side}Foot`] = { at: mix(from.at, to.at, t), turn: mix(from.turn, to.turn, t), knee: mix(from.knee, to.knee, t), toes: from.toes[0] + (to.toes[0] - from.toes[0]) * t };
    const [hand, other] = [a[`${side}Hand`], b[`${side}Hand`]];
    pose[`${side}Hand`] = { ...handOver(hand.in === "world" ? hand : inWorld(a, hand), other.in === "world" ? other : inWorld(b, other), t), fist: mixHands(hand.fist ?? 25, other.fist ?? 25, t) };
  }
  return pose;
}
/** One movement and then another one. They have to meet in about the same pose. */
export const oneThen = (first, at, second, blend = 0.25) => (time) => (time <= at ? first(time) : time < at + blend ? blended(first(at), second(time - at), (time - at) / blend) : second(time - at));
/** Ends lying in a pose, between two times. A body that turned over on its way there has turned a whole time more. */
export const landing = (poseAt, from, until, lies, more = 0) => {
  const settles = keys([from, [0]], [until, [1]]);
  const over = (foot) => ({ ...foot, turn: [foot.turn[0] + more, foot.turn[1]] });
  const end = { ...lies, hips: add(lies.hips, [more, 0, 0]), leftFoot: over(lies.leftFoot), rightFoot: over(lies.rightFoot) };
  return (time) => (time <= from ? poseAt(time) : blended(poseAt(time), end, settles(time)[0]));
};
/** The same list of moments again and again, for what repeats. `gains` is what is added each time. */
export const again = (seconds, list, gains = null) => [-1, 0, 1].flatMap((k) => list.map(([time, value]) => [time + k * seconds, gains ? add(value, gains.map((v) => v * k)) : value]));
/** Feet that go on for ever. `[time, x, z, yaw]` is where one lands, and `swing` the seconds that it was in the air before. */
export function strides(m, seconds, length, landings, { swing = 0.42, high = 0.09, kick = 30 } = {}) {
  const all = [-1, 0, 1, 2].flatMap((k) => landings.map(([time, x, z, yaw = m * 8]) => [time + k * seconds, x, z + k * length, yaw]));
  return all.flatMap(([time, x, z, yaw], i) => {
    const on = { ...step(x, z, 0, 0, yaw), knee: [m * 0.12, 0, 1], toes: 0 };
    if (i === 0) return [[time, on]];
    const [, bx, bz, byaw] = all[i - 1];
    const before = { ...step(bx, bz, 0, 0, byaw), knee: [m * 0.12, 0, 1], toes: 0 };
    return [[time - swing - 0.12, before], [time - swing, { ...step(bx, bz + 0.03, 0.05, kick, byaw), knee: [m * 0.12, 0, 1], toes: -kick * 0.6 }], [time - swing * 0.45, { ...step((bx + x) / 2, bz + (z - bz) * 0.55, high, kick * 0.5, yaw), knee: [m * 0.12, 0, 1], toes: 0 }], [time, on]];
  });
}
/** Hands on something long that they close around, such as a bat: which way it points, with the thumbs, and which way the fingers go. */
export const gripped = (m, at, along, fingers, elbow, fist = 65) => {
  const [d, f] = [new Vector3(...along).normalize(), new Vector3(...fingers)];
  f.addScaledVector(d, -f.dot(d)).normalize();
  const palm = m < 0 ? d.clone().cross(f) : f.clone().cross(d);
  return { at, fingers: f.toArray(), palm: palm.toArray(), elbow, fist };
};
