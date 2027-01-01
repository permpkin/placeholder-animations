// Bats, axes and the like: carried, raised, and swung from the right, from the left and from above. Swings are of the upper body alone, so that legs can go on.
// The handle goes up along +y of the weapon, and its edge looks along +z.
import { above, add, keys, make, mix, step, track, vec, wave } from "./rig.mjs";
import { gripped } from "./basics.mjs";
import { LOOSE } from "./together.mjs";

/** Metres that the left hand is below the right one. */
const BELOW = 0.12;
export const FIST = 66;
/** Where the right hand has it, which way the handle goes, and which way the edge looks, as good as the handle lets it. */
export const held = ({ at, shaft, edge, elbow, fist = FIST }) => {
  const up = vec(shaft).normalize();
  const along = vec(edge);
  along.addScaledVector(up, -along.dot(up)).normalize();
  return { at, up: up.toArray(), along: along.toArray(), elbow, fist };
};
const lowerHand = (gun) => ({ ...gripped(1, { ...gun, at: add(gun.at, gun.up.map((v) => v * -BELOW)), elbow: [0.8, -1, -0.1] }), fist: FIST });
/** The left hand of whoever needs only one: in front of the body, for balance. */
export const GUARD = { at: [0.24, 1.22, 0.27], fingers: [-0.45, 0.75, 0.5], palm: [-0.6, -0.4, 0.6], elbow: [0.9, -1, -0.1], fist: 40 };
/** Turns the trunk to the left and bends it ahead, while the eyes stay where they were. */
export const turned = ([turn, bend]) => ({ spine: [bend * 0.5, turn * 0.45, 0], chest: [bend * 0.5, turn * 0.55, 0], neck: [-bend * 0.4, -turn * 0.45, 0], head: [-bend * 0.4, -turn * 0.5, 0] });

const [OUT, DOWN] = [[-1, -0.6, -0.3], [-0.8, -1, -0.3]];
/** Over the shoulder, or down at the side. */
const CARRIED = {
  "two-handed": { at: [-0.19, 1.2, 0.17], shaft: [-0.22, 0.78, -0.58], edge: [0, 0.6, 0.8], elbow: DOWN },
  "one-handed": { at: [-0.3, 0.99, 0.13], shaft: [0.12, -0.3, 0.95], edge: [0, -0.95, -0.3], elbow: [-0.6, -0.5, -1] },
  knife: { at: [-0.29, 1.02, 0.17], shaft: [0.2, -0.15, 0.95], edge: [0, -0.95, -0.2], elbow: [-0.6, -0.6, -1] },
};
const RAISED = {
  "two-handed": { at: [-0.2, 1.36, 0.16], shaft: [-0.18, 0.9, -0.4], edge: [0.1, 0.4, 0.9], elbow: OUT },
  "one-handed": { at: [-0.3, 1.36, 0.17], shaft: [-0.02, 0.96, -0.25], edge: [0.1, 0.25, 0.95], elbow: OUT },
  knife: { at: [-0.19, 1.2, 0.28], shaft: [0.3, 0.3, 0.9], edge: [0, -0.9, 0.3], elbow: DOWN },
};
/** The seconds at which each lands. */
const SWINGS = {
  // From its right, with the palm up.
  "swing-right": { seconds: 0.85, turns: [[0, [0, 0]], [0.2, [-34, 0]], [0.36, [8, 7]], [0.5, [40, 8]], [0.85, [0, 0]]], path: [
    [0.2, { at: [-0.27, 1.36, 0.06], shaft: [-0.45, 0.6, -0.66], edge: [-0.7, 0.1, 0.5], elbow: OUT }],
    [0.29, { at: [-0.27, 1.27, 0.26], shaft: [-0.95, 0.12, 0.2], edge: [0.25, 0, 0.95], elbow: DOWN }],
    [0.36, { at: [-0.12, 1.24, 0.4], shaft: [-0.35, 0.05, 0.93], edge: [0.93, 0, 0.35], elbow: DOWN }],
    [0.44, { at: [0.06, 1.24, 0.36], shaft: [0.75, 0.08, 0.65], edge: [0.65, 0, -0.75], elbow: DOWN }],
    [0.54, { at: [0.14, 1.32, 0.27], shaft: [0.85, 0.4, -0.3], edge: [-0.3, 0, -0.95], elbow: DOWN }],
  ] },
  // Back from its left, with the palm down.
  "swing-left": { seconds: 0.85, turns: [[0, [0, 0]], [0.2, [36, 2]], [0.36, [-6, 7]], [0.5, [-36, 7]], [0.85, [0, 0]]], path: [
    [0.2, { at: [0.12, 1.33, 0.25], shaft: [0.68, 0.55, -0.48], edge: [0.5, 0.1, 0.8], elbow: OUT }],
    [0.29, { at: [0.08, 1.27, 0.34], shaft: [0.95, 0.12, 0.25], edge: [-0.25, 0, 0.95], elbow: OUT }],
    [0.36, { at: [-0.06, 1.24, 0.4], shaft: [0.35, 0.05, 0.93], edge: [-0.93, 0, 0.35], elbow: OUT }],
    [0.44, { at: [-0.2, 1.24, 0.35], shaft: [-0.7, 0.08, 0.7], edge: [-0.7, 0, -0.7], elbow: OUT }],
    [0.54, { at: [-0.29, 1.28, 0.24], shaft: [-0.95, 0.25, -0.1], edge: [0.1, 0, -0.95], elbow: OUT }],
  ] },
  // Only knives, which don't swing to the sides. Both land after 0.3 seconds.
  "stab-standing": { seconds: 0.65, turns: [[0, [0, 0]], [0.14, [-24, 0]], [0.3, [30, 12]], [0.38, [30, 12]], [0.65, [0, 0]]], path: [
    [0.14, { at: [-0.27, 1.17, 0.06], shaft: [0.1, 0.1, 1], edge: [0, -1, 0], elbow: [-0.6, -0.4, -1] }],
    [0.3, { at: [-0.11, 1.3, 0.54], shaft: [0, 0.02, 1], edge: [0, -1, 0], elbow: [-1, -0.7, 0] }],
    [0.38, { at: [-0.11, 1.29, 0.53], shaft: [0, 0.02, 1], edge: [0, -1, 0], elbow: [-1, -0.7, 0] }],
  ] },
  // From below, up into the belly of somebody who stands.
  "stab-crouching": { seconds: 0.7, turns: [[0, [0, 0]], [0.16, [-22, 10]], [0.3, [28, 4]], [0.4, [28, 4]], [0.7, [0, 0]]], path: [
    [0.16, { at: [-0.29, 1.0, 0.12], shaft: [0.1, 0.05, 1], edge: [0, -1, 0], elbow: [-0.6, -0.3, -1] }],
    [0.3, { at: [-0.1, 1.33, 0.5], shaft: [0, 0.5, 0.87], edge: [0, -0.87, 0.5], elbow: DOWN }],
    [0.4, { at: [-0.1, 1.32, 0.49], shaft: [0, 0.5, 0.87], edge: [0, -0.87, 0.5], elbow: DOWN }],
  ] },
  "swing-overhead": { seconds: 1.1, turns: [[0, [0, 0]], [0.3, [-8, -10]], [0.5, [6, 14]], [0.62, [8, 24]], [1.1, [0, 0]]], path: [
    [0.3, { at: [-0.1, 1.66, 0.06], shaft: [-0.05, 0.4, -0.9], edge: [0, 0.9, 0.4], elbow: [-1, 0, 0.4] }],
    [0.42, { at: [-0.08, 1.66, 0.28], shaft: [0, 0.95, 0.3], edge: [0, -0.3, 0.95], elbow: [-1, -0.2, 0.3] }],
    [0.5, { at: [-0.06, 1.38, 0.42], shaft: [0, 0.2, 0.98], edge: [0, -0.98, 0.2], elbow: DOWN }],
    [0.62, { at: [-0.05, 1.06, 0.36], shaft: [0.05, -0.55, 0.83], edge: [0, -0.83, -0.55], elbow: DOWN }],
  ] },
};
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);

for (const grip of ["two-handed", "one-handed", "knife"]) {
  const isTwo = grip === "two-handed";
  const carried = CARRIED[grip];
  for (const [name, place, left] of [["hold", carried, LOOSE.leftHand], ["ready", RAISED[grip], null]]) {
    make(`${name}-${grip}`, { part: "torso", seconds: 4, repeats: true }, (time) => {
      const gun = held({ ...place, at: add(place.at, [0, wave(time / 4) * 0.005, 0]) });
      return { ...turned(left ? [0, 0] : [-14, 3]), gun, leftHand: left ?? (isTwo ? lowerHand(gun) : GUARD) };
    });
  }
  /** Both hands, or the free one, as they get from how it is carried into the swing and back. */
  const swung = ({ seconds, turns, path }) => {
    const gunAt = track([0, carried], ...path, [seconds, carried]);
    const turnAt = keys(...turns);
    const on = keys([0, [0]], [path[0][0] * 0.7, [1]], [path.at(-1)[0] + 0.04, [1]], [seconds, [0]]);
    return (time) => {
      const gun = held(gunAt(time));
      const there = isTwo ? lowerHand(gun) : GUARD;
      const [t] = on(time);
      const { leftHand: loose } = LOOSE;
      return { ...turned(turnAt(time)), gun, leftHand: { at: mix(loose.at, there.at, t), fingers: mix(loose.fingers, there.fingers, t), palm: mix(loose.palm, there.palm, t), elbow: mix(loose.elbow, there.elbow, t), fist: 25 + (there.fist - 25) * t } };
    };
  };
  const isKnife = grip === "knife";
  for (const [name, swing] of Object.entries(SWINGS)) if (name === "swing-overhead" || name.startsWith("stab") === isKnife) make(name.startsWith("stab") ? name : `${name}-${grip}`, { part: "torso", seconds: swing.seconds, blend: 0.1 }, swung(swing));
  // A knife has one of its own (knives.mjs).
  if (!isKnife) {
    // The one from above with a step ahead, at somebody who stands there.
    const { seconds } = SWINGS["swing-overhead"];
    const pose = swung(SWINGS["swing-overhead"]);
    const place = keys([0, above([0, 0.84, 0])], [0.28, above([0, 0.83, -0.03])], [0.5, above([0, 0.77, 0.2])], [0.66, above([0, 0.75, 0.22])], [seconds, above([0, 0.84, 0])]);
    const left = track([0, LEFT], [0.18, LEFT], [0.33, step(0.13, 0.12, 0.06, 4, 4)], [0.47, step(0.13, 0.3, 0, 0, 4)], [0.78, step(0.13, 0.3, 0, 0, 4)], [0.92, step(0.13, 0.12, 0.05, 4, 6)], [1.04, LEFT]);
    const right = track([0, RIGHT], [0.3, RIGHT], [0.5, step(-0.13, -0.03, 0.05, 28, 4)], [0.75, step(-0.13, -0.03, 0.05, 28, 4)], [0.95, RIGHT]);
    make(`strike-${grip}`, { part: "whole", seconds, next: "idle", blend: 0.12, partners: [{ animation: "strike-pistol-other", at: [0, 0.95], turn: 180 }] }, (time) => ({ ...pose(time), hips: [0, 0, 0], place: place(time), leftFoot: left(time), rightFoot: right(time) }));
  }
}
