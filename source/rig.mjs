// The body that all animations are worked out on, and the tools to describe them.
// All sizes are in metres, times in seconds and angles in degrees. +z is ahead, +x to the left and +y up.
import { Euler, MathUtils, Matrix4, Quaternion, Vector3 } from "three";
import { BONES, parentOf } from "../src/skeleton.ts";
import { PLACES } from "../src/rest.ts";
import { smoothly } from "../src/things.ts";

const { degToRad, clamp } = MathUtils;
export const vec = (v) => new Vector3(...v);
const turnOf = ([x, y, z]) => new Quaternion().setFromEuler(new Euler(degToRad(x), degToRad(y), degToRad(z), "XYZ"));

// -- Hands -------------------------------------------------------------------

/** Hands that have a name, as `HandPose` of src/animation.ts: the four fingers, the thumb and how far they are spread. */
const HANDS = {
  /** Fingers apart, as to stop somebody, to wave or to give up. */
  open: [-8, -10, -10, -9, -0.4, 5],
  /** Fingers together and straight, as to salute, to show the way or to chop. */
  flat: [-6, -8, -8, -8, -0.15, -1],
  fist: [82, 82, 82, 82, 1, 0],
  point: [-8, 76, 80, 82, 0.9, 0],
  "thumb-up": [82, 82, 82, 82, -1, 0],
  /** Around the grip of a gun or a tool with a trigger. */
  trigger: [25, 60, 64, 66, 0, 0],
  /** Something small between thumb and finger. */
  pinch: [48, 24, 16, 10, 0.3, 2],
  one: [-8, 80, 82, 82, 1, 0],
  two: [-8, -8, 82, 82, 1, 5],
  three: [-8, -8, -8, 82, 1, 4],
  /** A cigarette between the first two fingers. */
  smoke: [12, 14, 48, 56, 0.1, 4],
  /** Fingers bent like claws, in pain, in anger or to grab somebody. */
  claw: [30, 32, 34, 34, -0.3, 5],
};
/** Fingers bend a little more from one to the next when they are loose, and all the same from this many degrees on. */
const EVEN = 72;
const LOOSER = [0.8, 0.95, 1.1, 1.2];
/** The thumb closes around what the hand holds, and goes over the fist: from how many degrees on, and how far it has got there. */
const FOLDS = [[45, [0]], [62, [0.4]], [70, [0.5]], [78, [1]]];
/** Fingers bend back only this much as far as a number below 0 says. */
const BACK = 1 / 3;
/** How a hand is: the name of one of `HANDS`, all six numbers, or one number for how far it is closed, from -30 (flat) over 0 (loose) to 80 (a fist). */
export function handPose(fist) {
  if (typeof fist === "string") {
    if (!HANDS[fist]) throw new Error(`No hand is called ${fist}`);
    return HANDS[fist];
  }
  if (Array.isArray(fist)) {
    if (fist.length === 1) return handPose(fist[0]);
    if (fist.length === 6 && fist.every(Number.isFinite)) return fist;
  } else if (Number.isFinite(fist)) {
    if (fist < 0) return [...Array(4).fill(fist * BACK), Math.max(-0.4, fist / 50), -fist / 10];
    const even = Math.min(1, fist / EVEN);
    return [...LOOSER.map((share) => fist * (share + (1 - share) * even)), keys(...FOLDS)(fist)[0], 0];
  }
  throw new Error(`Not a hand: ${JSON.stringify(fist)}`);
}
/** A hand on its way from one pose to another. */
export const mixHands = (a, b, t) => mix(handPose(a), handPose(b), t);

// -- The body ----------------------------------------------------------------

/** Where each bone is in the T-pose. */
export const REST = Object.fromEntries(BONES.map((name) => [name, new Vector3(...PLACES[name])]));

/** Left things have 1 and right ones -1. How a gun lies in a hand: its barrel (+z) goes where the hand points, and its top (+y) to the thumb. */
const gunInHand = (m) => new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, m, 0), new Vector3(0, 0, 1), new Vector3(m, 0, 0)));
/** From the wrist to the grip, in the axes of the hand. */
export const GRIP = (m) => new Vector3(m * 0.085, -0.035, 0.03);
/** How the hand is turned that holds a gun lying like this. */
export const holding = (m, gun) => gunTurn(gun.along, gun.up).multiply(gunInHand(m).invert());

/** The turn that lays the x axis along one direction, and z as close as it can to another. */
function basis(x, z) {
  const y = new Vector3().crossVectors(z, x).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x.clone().normalize(), y, new Vector3().crossVectors(x, y).normalize()));
}

/** Bends two bones so that the third begins at `target`, with the joint between them towards `pole`. Returns their turns in the world. */
function reach([first, second, third], from, target, pole, restAxis) {
  const upper = REST[second].clone().sub(REST[first]);
  const lower = REST[third].clone().sub(REST[second]);
  const [a, b] = [upper.length(), lower.length()];
  const way = target.clone().sub(from);
  const far = clamp(way.length(), Math.abs(a - b) + 0.01, (a + b) * 0.998);
  way.normalize();
  const axis = new Vector3().crossVectors(pole, way).normalize();
  const side = new Vector3().crossVectors(way, axis);
  const cos = clamp((a * a + far * far - b * b) / (2 * a * far), -1, 1);
  const along = way.clone().multiplyScalar(cos).addScaledVector(side, Math.sqrt(1 - cos * cos));
  const joint = from.clone().addScaledVector(along, a);
  const rest = way.clone().multiplyScalar(far).add(from).sub(joint).normalize();
  const turn = (to, was) => basis(to, axis).multiply(basis(was.normalize(), restAxis).invert());
  return [turn(along, upper), turn(rest, lower), rest];
}

/** The part of a turn that goes around an axis. */
function twistAround(turn, axis) {
  const along = axis.dot(turn);
  return new Quaternion(axis.x * along, axis.y * along, axis.z * along, turn.w).normalize();
}

/** A hand whose fingers go along `fingers` and whose palm faces `palm`. */
const handTurn = (m, fingers, palm) => {
  const x = vec(fingers).multiplyScalar(m).normalize();
  return basis(x, new Vector3().crossVectors(x, vec(palm).negate()));
};
export const gunTurn = (along, up = [0, 1, 0]) => {
  const z = vec(along).normalize();
  const x = new Vector3().crossVectors(vec(up), z).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, new Vector3().crossVectors(z, x), z));
};

/** Turns of all bones, in the axes of their parents, for one moment of a movement. */
export function solve(pose) {
  const world = {};
  const hands = {};
  const place = {};
  const turns = {};
  const set = (bone, inWorld) => {
    const parent = parentOf(bone);
    const under = parent ? world[parent] : new Quaternion();
    place[bone] = parent ? REST[bone].clone().sub(REST[parent]).applyQuaternion(under).add(place[parent]) : REST.hips.clone().add(vec(pose.place));
    world[bone] = inWorld;
    turns[bone] = under.clone().invert().multiply(inWorld);
  };
  const turn = (bone, by = [0, 0, 0]) => set(bone, (parentOf(bone) ? world[parentOf(bone)].clone() : new Quaternion()).multiply(turnOf(by)));
  const at = (bone) => REST[bone].clone().sub(REST[parentOf(bone)]).applyQuaternion(world[parentOf(bone)]).add(place[parentOf(bone)]);
  /** From where something is while the body is in its T-pose to where its bone takes it. */
  const with_ = (bone, point) => vec(point).sub(REST[bone]).applyQuaternion(world[bone]).add(place[bone]);

  // `facing` turns the whole body around, before it leans.
  set("hips", turnOf([0, pose.facing ?? 0, 0]).multiply(turnOf(pose.hips ?? [0, 0, 0])));
  for (const bone of ["spine", "chest", "neck", "head"]) turn(bone, pose[bone]);
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    /** Where a foot is and how it is turned. With `to: [foot, t]` it is on its way to another one, also between the ground and the hips. */
    const footing = (foot) => {
      const inHips = foot.in === "hips";
      const target = inHips ? with_("hips", foot.at) : vec(foot.at);
      const pole = vec(foot.knee ?? [0, 0, 1]);
      const [pitch, yaw = 0] = foot.turn;
      const flat = turnOf([0, yaw, 0]).multiply(turnOf([pitch, 0, 0]));
      if (inHips) {
        pole.applyQuaternion(world.hips);
        flat.premultiply(world.hips);
      }
      const it = { target, pole: pole.normalize(), flat, toes: foot.toes ?? Math.min(0, -pitch * 0.6) };
      if (!foot.to) return it;
      const [next, t] = [footing(foot.to[0]), foot.to[1]];
      return { target: target.lerp(next.target, t), pole: pole.lerp(next.pole, t), flat: flat.slerp(next.flat, t), toes: it.toes + (next.toes - it.toes) * t };
    };
    const foot = pose[`${side}Foot`];
    if (foot) {
      const { target, pole, flat, toes } = footing(foot);
      const [thigh, calf] = reach([`${side}UpperLeg`, `${side}LowerLeg`, `${side}Foot`], at(`${side}UpperLeg`), target, pole, new Vector3(1, 0, 0));
      set(`${side}UpperLeg`, thigh);
      set(`${side}LowerLeg`, calf);
      set(`${side}Foot`, flat);
      turn(`${side}Toes`, [toes, 0, 0]);
    } else for (const bone of ["UpperLeg", "LowerLeg"]) turn(side + bone, pose[side + bone]);
    turn(`${side}Shoulder`, pose[`${side}Shoulder`]);
    const gun = side === "right" && pose.gun;
    let hand = pose[`${side}Hand`];
    if (gun) {
      const holds = holding(m, gun);
      hand = { in: gun.in, at: vec(gun.at).sub(GRIP(m).applyQuaternion(holds)).toArray(), holds, elbow: gun.elbow };
    }
    if (hand) {
      const inChest = hand.in !== "world";
      const target = inChest ? with_("chest", hand.at) : vec(hand.at);
      const pole = vec(hand.elbow ?? [m * 0.6, -1, -0.4]);
      const holds = hand.holds ?? handTurn(m, hand.fingers, hand.palm);
      if (inChest) {
        pole.applyQuaternion(world.chest);
        holds.premultiply(world.chest);
      }
      const [upper, lower, along] = reach([`${side}UpperArm`, `${side}LowerArm`, `${side}Hand`], at(`${side}UpperArm`), target, pole, new Vector3(0, -m, 0));
      // Half of the twist of the hand is in the arm below the elbow.
      const twist = twistAround(holds.clone().multiply(lower.clone().invert()), along);
      set(`${side}UpperArm`, upper);
      set(`${side}LowerArm`, new Quaternion().slerp(twist, 0.5).multiply(lower));
      set(`${side}Hand`, holds);
    } else {
      turn(`${side}UpperArm`, pose[`${side}UpperArm`]);
      turn(`${side}LowerArm`, pose[`${side}LowerArm`]);
      turn(`${side}Hand`, [0, 0, -m * 4]);
    }
    hands[side] = handPose(gun ? (gun.fist ?? "trigger") : (hand?.fist ?? pose.fist ?? 22));
  }
  return { turns, hands, on: with_ };
}

/** Where a point of a body in its T-pose is while it has this pose. It goes along with a bone. */
export const pointOn = (pose, bone, point) => solve(pose).on(bone, point).toArray();
/** The same movement with left and right swapped. */
export function mirrored(pose) {
  const place = ([x, y, z]) => [-x, y, z];
  const turn = ([x, y, z]) => [x, -y, -z];
  const limb = (thing) => Object.fromEntries(Object.entries(thing).map(([key, value]) => [key, key === "fist" ? value : key === "to" ? [limb(value[0]), value[1]] : key === "turn" ? [value[0], -(value[1] ?? 0)] : Array.isArray(value) ? place(value) : value]));
  const swap = (name) => (name.startsWith("left") ? `right${name.slice(4)}` : name.startsWith("right") ? `left${name.slice(5)}` : name);
  return Object.fromEntries(Object.entries(pose).map(([name, value]) => [swap(name), name === "facing" ? -value : name === "fist" ? value : name === "place" ? place(value) : Array.isArray(value) ? turn(value) : typeof value === "object" ? limb(value) : value]));
}

// -- Moments -----------------------------------------------------------------

/** Goes smoothly through values at certain times, and never past them. Each is `[time, value]`, where a value is a list of numbers. */
export const keys = smoothly;
/** The same for things with several values, such as a foot. Names whose value isn't a list of numbers stay as they are at first, but for `fist`, which takes everything that `handPose` does. */
export function track(...moments) {
  const all = moments.map(([time, it]) => [time, it.fist === undefined ? it : { ...it, fist: handPose(it.fist) }]);
  const names = Object.keys(all[0][1]);
  const parts = names.map((name) => (Array.isArray(all[0][1][name]) ? keys(...all.map(([time, value]) => [time, value[name] ?? all[0][1][name]])) : () => all[0][1][name]));
  return (time) => Object.fromEntries(names.map((name, i) => [name, parts[i](time)]));
}
export const add = (a, b) => a.map((v, i) => v + b[i]);
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Goes from 0 to 1 between two times. */
export const smooth = (from, to) => {
  const go = keys([from, [0]], [to, [1]]);
  return (time) => go(time)[0];
};
export const wave = (t, shift = 0) => Math.sin(2 * Math.PI * (t + shift));

export const animations = {};
/**
 * `poseAt` says what the body is like after some seconds. `travel` is how far it gets to the left, ahead and maybe up, evenly, and the pose is without it. The same goes for `turn`.
 * Everything else is as in src/animation.ts.
 */
export function make(name, { part, seconds, repeats = false, next = null, travel = [0, 0], turn = 0, blend = 0.2, gun = [[0, "right"]], torso = null, partners = [] }, poseAt) {
  animations[name] = { part, seconds, repeats, next, travel: [...travel, 0].slice(0, 3), turn, blend, gun, torso, partners, poseAt };
}

/** Leaves out how far the body has got by itself, from something that stays where it is on the ground. */
const stays = (value, time, speed) => add(value, [-speed[0] * time, -(speed[2] ?? 0) * time, -speed[1] * time]);
/** Feet and hands in the places where they really are, for a body that travels. */
export const travelling = (seconds, travel, poseAt) => (time) => {
  const speed = travel.map((v) => v / seconds);
  const pose = poseAt(time);
  for (const [name, value] of Object.entries(pose)) {
    if (name === "place") pose.place = stays(value, time, speed);
    else if (/Foot$/.test(name) ? value.in !== "hips" : value.in === "world") pose[name] = { ...value, at: stays(value.at, time, speed) };
  }
  return pose;
};
/** The same pose with everything turned to the left on the spot. */
export function rotated(pose, degrees) {
  const by = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), degToRad(degrees));
  const around = (v) => vec(v).applyQuaternion(by).toArray();
  const next = { ...pose, place: around(pose.place), facing: (pose.facing ?? 0) + degrees };
  for (const [name, value] of Object.entries(pose)) {
    if (name.endsWith("Foot") && value.in !== "hips") next[name] = { ...value, at: around(value.at), turn: [value.turn[0], (value.turn[1] ?? 0) + degrees], knee: around(value.knee ?? [0, 0, 1]) };
    else if (value?.in === "world") next[name] = Object.fromEntries(Object.entries(value).map(([key, v]) => [key, Array.isArray(v) && key !== "fist" ? around(v) : v]));
  }
  return next;
}
/** Leaves out how far a body has turned by itself. */
export const turning = (seconds, turn, poseAt) => (time) => rotated(poseAt(time), (-turn * time) / seconds);
/** Turns the height of the hips above the ground into how far they are from where they rest. */
const HIPS = REST.hips.y;
export const above = ([x, y, z]) => [x, y - HIPS, z];
/** Metres from the ground to the ankle of a foot that stands. */
export const ANKLE = 0.095;
/** A foot, on the ground unless it is lifted. */
export const step = (x, z, lift = 0, pitch = 0, yaw = 0) => ({ at: [x, ANKLE + lift, z], turn: [pitch, yaw] });
/** A hand or a gun in a place of the world, instead of one that goes along with the chest. */
export const world = (thing) => ({ ...thing, in: "world" });
