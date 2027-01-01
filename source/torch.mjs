// A torch in the left hand, held like a knife that points down, with the light out below the little finger. So the right hand still has the gun.
import { CROUCHED } from "./basics.mjs";
import { above, add, keys, make, mix, step, track, vec, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, trunk } from "./together.mjs";

const on = (m, z = -0.05, lift = 0) => ({ ...step(m * 0.13, z, lift, 0, m * 6), knee: [0, 0, 1] });
/** The gun low in one hand. */
const GUN = { at: [-0.22, 1.08, 0.1], along: [0.25, -0.75, 0.6], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] };
/** The left hand with a torch whose light goes along `beam`. The palm is towards the body. */
export function lit(at, beam, elbow = [0.8, -1, 0], palm = [-1, 0, 0]) {
  const way = vec(beam).normalize();
  const inner = vec(palm).addScaledVector(way, -vec(palm).dot(way)).normalize();
  return { at, fingers: inner.clone().cross(way).toArray(), palm: inner.toArray(), elbow, fist: 62 };
}
/** Beside the head, where the light goes along with the eyes. */
const READY = lit([0.27, 1.52, 0.24], [0, -0.12, 1]);
/** A light that goes to the left by some degrees and down by others. */
const beam = (left, down) => [Math.sin((left * Math.PI) / 180), -Math.tan((down * Math.PI) / 180), Math.cos((left * Math.PI) / 180)];
/** Without the hips, which belong to the legs. */
const torso = (moves) => {
  const { hips, ...rest } = trunk(moves);
  return rest;
};

{
  // From the belt at the left, up beside the head, and on at 0.95 seconds, with a knock because it flickers.
  const seconds = 1.7;
  const belt = { at: [0.24, 0.98, 0.02], fingers: [-0.15, -0.95, 0.15], palm: [-1, 0, 0], elbow: [0.8, 0, -1], fist: 45 };
  const pulled = { ...belt, at: [0.29, 1.1, 0.08], fingers: [-0.1, -0.7, 0.7], fist: 62 };
  const drawn = track([0, LOOSE.leftHand], [0.3, belt], [0.42, belt], [0.6, pulled], [0.9, READY], [1.05, READY], [1.12, { ...READY, at: add(READY.at, [0, 0.03, -0.02]) }], [1.2, READY], [seconds, READY]);
  const head = keys([0, [0, 0]], [0.3, [14, 20]], [0.45, [14, 20]], [0.9, [2, 8]], [1.1, [6, 14]], [seconds, [0, 0]]);
  const moves = (time) => {
    const [nod, look] = head(time);
    return { ...torso([0, 1, nod, look, 0]), gun: GUN, leftHand: drawn(time) };
  };
  make("torch-out", { part: "torso", seconds }, moves);
  // The same backwards, a little faster, and off before it goes down.
  const quick = 1.4;
  make("torch-away", { part: "torso", seconds: quick }, (time) => moves(Math.max(0, 1 - time / quick) * 1.05));
}
{
  const seconds = 6;
  make("torch-high", { part: "torso", seconds, repeats: true, blend: 0.3 }, (time) => {
    const look = wave(time / seconds) * 16;
    const breath = wave(time / 3);
    return { ...torso([0, -1 + breath * 0.6, -2, look, -2]), leftShoulder: [0, 0, 14], gun: GUN, leftHand: lit([0.25 + look * 0.0012, 1.9 + breath * 0.006, 0.2], beam(look * 0.8, 24), [1, -0.3, 0.2]) };
  });
}
{
  // Into one corner, along the wall to the other one, up to the ceiling, and across the ground on the way back. The eyes are a little ahead of the light.
  const seconds = 9;
  const goes = keys([0, [0, 6]], [1.2, [48, 4]], [2, [52, 10]], [3.6, [-10, 2]], [4.6, [-50, 6]], [5.3, [-52, 12]], [6.2, [-14, -24]], [6.9, [6, -26]], [7.9, [14, 30]], [seconds, [0, 6]]);
  const at = (time) => goes(((time % seconds) + seconds) % seconds);
  make("torch-around-room", { part: "torso", seconds, repeats: true, blend: 0.3 }, (time) => {
    const [[look, down], [ahead, nod]] = [at(time), at(time + 0.18)];
    return { ...torso([0, 2, 0, 0, 0]), spine: [2, ahead * 0.16, 0], chest: [2 + down * 0.08, ahead * 0.28, 0], neck: [nod * 0.25, ahead * 0.2, 0], head: [nod * 0.45, ahead * 0.28, 0], gun: GUN, leftHand: lit([0.27 + look * 0.0008, 1.5 - down * 0.0015, 0.3], beam(look * 0.55, down * 0.85)) };
  });
}
{
  // Behind a wall 1 m high, whose middle is 0.55 m ahead. The light comes up first, and the eyes after it.
  const seconds = 7;
  const rises = keys([0, [0]], [0.9, [0.35]], [1.3, [1]], [5.7, [1]], [6.4, [0]]);
  const reaches = keys([0.1, [0]], [0.8, [1]], [5.8, [1]], [6.6, [0]]);
  const looks = keys([1.2, [0, 12]], [2, [46, 14]], [2.7, [50, 24]], [3.9, [-42, 16]], [4.6, [-48, 24]], [5.5, [0, 14]]);
  const { leftUpperArm, rightUpperArm, leftLowerArm, rightLowerArm, ...crouched } = CROUCHED;
  const down = { at: [0.27, 1.12, 0.2], fingers: [-0.3, 0.2, 0.9], palm: [-0.9, -0.4, 0], elbow: [0.8, -0.8, -0.4], fist: 50 };
  make("torch-over-wall", { part: "whole", seconds, next: "crouch-idle", blend: 0.3 }, (time) => {
    const [[up], [t], [look, low]] = [rises(time), reaches(time), looks(time)];
    const pose = { ...crouched, place: add(CROUCHED.place, [0, 0.1 * up, 0.04 * up]), hips: mix(CROUCHED.hips, [4, -4, 0], up), spine: mix(CROUCHED.spine, [2, look * 0.1, 0], up), chest: mix(CROUCHED.chest, [2, look * 0.18, 0], up), neck: mix(CROUCHED.neck, [-4, look * 0.3, 0], up), head: mix(CROUCHED.head, [-2 + low * 0.2, look * 0.42, 0], up), gun: { ...GUN, at: [-0.2, 1.1, 0.14] } };
    const over = world(lit([0.3 + look * 0.0014, 1.32, 0.4], beam(look * 0.9, low), [1, -0.6, -0.2]));
    pose.leftHand = { ...handOver(inWorld(pose, down), over, t), fist: 60 };
    return pose;
  });
}
{
  // The wall is where it is for "look-out-window", and so is the sill. The arm goes out with the light, down along the wall, to both sides and up to the street.
  const seconds = 7.5;
  const GLASS = 0.5;
  const foot = (m) => {
    const [from, back] = m > 0 ? [0.1, 6.6] : [0.4, 6.95];
    return track([0, on(m)], [from, on(m)], [from + 0.13, on(m, 0, 0.04)], [from + 0.26, on(m, 0.04)], [back, on(m, 0.04)], [back + 0.13, on(m, 0, 0.04)], [back + 0.26, on(m)]);
  };
  const [leftFoot, rightFoot] = [foot(1), foot(-1)];
  const leans = keys([0, [0]], [1, [1]], [6.2, [1]], [7.2, [0]]);
  const reaches = keys([0.3, [0]], [1, [1]], [6.2, [1]], [6.9, [0]]);
  const goes = keys([0.8, [0, 20]], [1.6, [0, 62]], [2.3, [20, 58]], [3, [56, 26]], [3.7, [58, 20]], [4.6, [-40, 24]], [5.2, [-44, 34]], [6, [0, 8]]);
  make("torch-out-window", { part: "whole", seconds, next: "idle", blend: 0.3 }, (time) => {
    const [[t], [out], [look, down]] = [leans(time), reaches(time), goes(time)];
    const pose = { ...trunk([24 * t, 1 + 7 * t, (down * 0.5 - 24) * t, look * t, 0]), place: above([0, 0.84 - 0.03 * t, 0.09 * t]), leftFoot: leftFoot(time), rightFoot: rightFoot(time), gun: { ...GUN, at: [-0.24, 1.1, 0.02], along: [0.15, -0.9, 0.3] } };
    const light = world(lit([0.24 + look * 0.0015, 1.34 - down * 0.0012, GLASS + 0.24], beam(look, down), [1, -0.7, -0.3]));
    pose.leftHand = { ...handOver(inWorld(pose, READY), light, out), fist: 62 };
    return pose;
  });
}
