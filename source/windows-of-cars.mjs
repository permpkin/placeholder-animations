// Whoever sits beside the driver leans out of the window with a gun, and gets back in. The torso aims by itself there.
// The body turns towards the window, so the way out is almost straight ahead. Names say the side of the vehicle.
import { above, ANKLE, animations, keys, make, mirrored, rotated, track, wave, world } from "./rig.mjs";
import { leading, trunk } from "./together.mjs";

/** Degrees from where the vehicle looks to where the body does then. */
const TURNS = 75;
/** From the middle of the seat: how far out and how high the hips are of somebody who kneels on it, how far they bend out, the height of the seat and of the sill, how far out the window is, and how far ahead its middle. */
const KNEELS = {
  car: { out: 0.2, hips: 0.86, pitch: 28, seat: 0.36, sill: 0.95, plane: 0.36, ahead: 0 },
  vehicle: { out: 0.32, hips: 1.17, pitch: 36, seat: 0.7, sill: 1.3, plane: 0.5, ahead: 0.26 },
};
const SECONDS = { out: 0.9, in: 0.8 };
/** To the right side of the vehicle, for places that say how far out, how high and how far ahead. */
const right = (out, y, ahead) => [-out, y, ahead];

for (const [fit, { out, hips: high, pitch, seat, sill, plane, ahead }] of Object.entries(KNEELS)) {
  const sits = animations[`ride-${fit}`].poseAt(0);
  const [, low] = sits.place;
  /** Kneels with the feet behind it, seen as the vehicle looks. */
  const kneel = (m) => ({ at: right(out - 0.52, seat + ANKLE + 0.02, ahead + m * 0.13 - 0.06), turn: [62, -TURNS], knee: right(0.6, -1, 0) });
  const onSill = (m, lift = 0) => ({ at: right(plane - 0.05, sill + 0.07 + lift, ahead + m * 0.24), fingers: right(1, -0.1, 0), palm: [0, -1, 0], elbow: right(-0.3, 0.2, m), fist: 25 });
  /** Where the gun is before the torso takes over. */
  const front = (m) => ({ at: right(out + 0.55, high + 0.42, ahead + m * 0.08 + 0.05), fingers: right(1, 0.1, 0.2), palm: [0, m > 0 ? 1 : 0, m > 0 ? 0 : 1], elbow: right(-0.2, -1, m * 0.6), fist: 50 });
  const { in: _l, ...leftLap } = sits.leftHand;
  const { in: _r, ...rightLap } = sits.rightHand;
  const place = (at, y) => above(right(at, y, ahead));

  const seconds = SECONDS.out;
  const hips = keys([0, sits.place], [0.3, above(right(0.02, (low + 0.94) + 0.12, 0.02))], [0.55, place(out * 0.55, high - 0.1)], [seconds, place(out, high)]);
  const facing = keys([0, [0]], [0.5, [-TURNS * 0.8]], [seconds, [-TURNS]]);
  const body = keys([0, [-10, 2, 4]], [0.3, [16, 6, 4]], [0.55, [pitch + 14, 6, -14]], [seconds, [pitch, 2, -26]]);
  const foot = (m, from, starts) => track([0, { ...from, turn: from.turn, knee: from.knee }], [starts, from], [starts + 0.2, { at: right(out - 0.3, seat + ANKLE + 0.16, ahead + m * 0.15), turn: [30, -TURNS * 0.6], knee: right(0.7, 0.2, 0.6) }], [starts + 0.42, kneel(m)]);
  // The feet cross over from the floor to the seat, the one that is farther from the window first.
  const [leftFoot, rightFoot] = [foot(1, sits.leftFoot, 0.08), foot(-1, sits.rightFoot, 0.22)];
  const leftHand = track([0, leftLap], [0.28, onSill(1)], [0.62, onSill(1)], [seconds, front(1)]);
  const rightHand = track([0, rightLap], [0.24, onSill(-1)], [0.5, onSill(-1)], [seconds, front(-1)]);
  const leansOut = (time) => ({ ...trunk(body(time)), facing: facing(time)[0], place: hips(time), leftFoot: leftFoot(time), rightFoot: rightFoot(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) });

  const [way, poseOut] = leading(seconds, [0, 0, 0], -TURNS, leansOut);
  const [back, poseIn] = leading(SECONDS.in, [0, 0, 0], TURNS, (time) => rotated(leansOut(seconds * (1 - time / SECONDS.in)), TURNS));
  const { leftHand: _a, rightHand: _b, ...still } = rotated(leansOut(seconds), TURNS);
  const both = (name, { turn = 0, next, ...options }, poseAt) => {
    make(`${name}-right`, { ...options, turn, ...(next && { next: next.endsWith("-") ? `${next}right` : next }) }, poseAt);
    make(`${name}-left`, { ...options, turn: -turn, ...(next && { next: next.endsWith("-") ? `${next}left` : next }) }, (time) => mirrored(poseAt(time)));
  };
  both(`lean-out-of-${fit}`, { part: "whole", seconds, turn: way.turn, next: `aim-from-${fit}-`, gun: [[0, "side"], [0.5, "right"]] }, poseOut);
  both(`aim-from-${fit}`, { part: "legs", seconds: 5, repeats: true, blend: 0.25, torso: "aim" }, (time) => ({
    ...still, chest: [still.chest[0] - wave(time / 2.5), still.chest[1], 0], leftUpperArm: [-10, 0, -68], rightUpperArm: [-10, 0, 68], leftLowerArm: [0, -40, 0], rightLowerArm: [0, 40, 0],
  }));
  both(`lean-into-${fit}`, { part: "whole", seconds: SECONDS.in, turn: back.turn, next: `ride-${fit}`, gun: [[0, "right"], [0.3, "side"]] }, poseIn);
}
