// Doors and windows. The soldier faces them.
import { MathUtils } from "three";
import { GLIDES_FROM, PANEL } from "../src/things.ts";
import { CROUCHED } from "./basics.mjs";
import { above, add, keys, make, mirrored, mix, pointOn, step, track, travelling, vec, world } from "./rig.mjs";
import { gunUntil, handAt, LOOSE, trunk } from "./together.mjs";

/** Metres to the door when it is shut. Its hinges are on the right and the handle on the left, seen from the soldier. The page with the animations has the same door. */
const DOOR_Z = 0.75;
const HINGE_X = -0.55;
const HANDLE = { along: 0.82, height: 1.03 };
/** Where the handle is while the door is open by some degrees, away from the soldier. */
const handleAt = (open, z = DOOR_Z, near = 0.1) => {
  const a = MathUtils.degToRad(open);
  return [HINGE_X + HANDLE.along * Math.cos(a) + near * Math.sin(a), HANDLE.height, z + HANDLE.along * Math.sin(a) - near * Math.cos(a)];
};
/** The barrel is down, because it would go through the door. */
const GUN = { at: [-0.22, 1.08, 0.08], along: [0.3, -0.94, 0.14], elbow: [-0.8, -0.8, -0.8] };
const STAND = { place: [0, -0.014, 0], hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const HANGS = { at: [0.27, 0.93, 0.05], fingers: [0, -1, 0.15], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 22 };
/** The palm on the handle, with the fingers around it. */
const grip = (at, down = 0) => ({ at: add(at, [0.03, -down, -0.06]), fingers: [-0.55, -0.1 - down * 6, 0.75], palm: [0, -0.9, 0.4], elbow: [0.7, -1, -0.2], fist: 45 });

{
  const [seconds, travel] = [1.7, [0, 0.55]];
  const lean = keys([0, [0]], [0.4, [1]], [1.1, [1]], [seconds, [0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.4, [0.02, 0.82, 0.2]], [0.7, [0.02, 0.82, 0.26]], [1.1, [0, 0.81, 0.52]], [seconds, [0, 0.84, 0.55]]);
  const shoved = { at: add(handleAt(48), [0.02, 0.12, -0.05]), fingers: [0, 0.75, 0.65], palm: [-0.45, -0.1, 0.85], elbow: [0.8, -1, -0.2], fist: 5 };
  const hand = track([0, HANGS], [0.42, grip(handleAt(0))], [0.55, grip(handleAt(0))], [0.68, grip(handleAt(0), 0.05)], [0.8, grip(handleAt(8), 0.05)], [0.95, { ...grip(handleAt(26)), palm: [-0.2, -0.4, 0.9] }], [1.12, shoved], [1.24, shoved], [seconds, { ...HANGS, at: add(HANGS.at, [0, 0, 0.55]) }]);
  const left = track([0, step(0.13, -0.05, 0, 0, 6)], [0.08, step(0.13, -0.05, 0.02, 12, 6)], [0.22, step(0.13, 0.12, 0.07, 4, 6)], [0.38, step(0.13, 0.3, 0, 0, 6)], [1.2, step(0.13, 0.3, 0, 0, 6)], [1.4, step(0.13, 0.42, 0.06, 6, 6)], [1.58, step(0.13, 0.5, 0, 0, 6)]);
  const right = track([0, step(-0.13, -0.05, 0, 0, -6)], [0.75, step(-0.13, -0.05, 0.03, 16, -6)], [0.92, step(-0.13, 0.25, 0.09, 8, -6)], [1.1, step(-0.13, 0.66, 0, 0, -6)], [1.42, step(-0.13, 0.66, 0, 0, -6)], [seconds, step(-0.13, 0.5, 0, 0, -6)]);
  make("open-door", { part: "whole", seconds, travel, next: "idle" }, travelling(seconds, travel, (time) => {
    const [t] = lean(time);
    return { ...STAND, place: above(hips(time)), hips: [4 * t, -6 * t, 0], spine: [4 * t, -8 * t, 0], chest: [5 * t, -10 * t, 0], neck: [2 * t, 8 * t, 0], head: [2 * t, 12 * t, 0], leftFoot: left(time), rightFoot: right(time), gun: GUN, leftHand: world(hand(time)) };
  }));
}
{
  // It is half open, and gets pulled shut on a step back.
  const [seconds, travel] = [1.7, [0, -0.5]];
  const z = DOOR_Z + travel[1];
  const lean = keys([0, [0]], [0.45, [1]], [0.75, [1]], [1.25, [0.45]], [seconds, [0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.45, [0, 0.8, 0.22]], [0.75, [0, 0.8, 0.18]], [1.25, [0, 0.82, -0.35]], [seconds, [0, 0.84, -0.5]]);
  const hand = track([0, HANGS], [0.45, grip(handleAt(45, z))], [0.6, grip(handleAt(45, z))], [0.8, grip(handleAt(34, z))], [1.0, grip(handleAt(16, z))], [1.2, grip(handleAt(0, z))], [1.32, grip(handleAt(0, z), 0.02)], [seconds, { ...HANGS, at: add(HANGS.at, [0, 0, -0.5]) }]);
  const left = track([0, step(0.13, -0.05, 0, 0, 6)], [0.2, step(0.13, 0.14, 0.07, 4, 6)], [0.38, step(0.13, 0.3, 0, 0, 6)], [0.82, step(0.13, 0.3, 0, 0, 6)], [1.0, step(0.13, -0.1, 0.08, 10, 6)], [1.2, step(0.13, -0.55, 0, 0, 6)]);
  const right = track([0, step(-0.13, -0.05, 0, 0, -6)], [0.4, step(-0.13, -0.05, 0.04, 20, -6)], [0.75, step(-0.13, -0.05, 0, 0, -6)], [1.2, step(-0.13, -0.05, 0.02, 0, -6)], [1.38, step(-0.13, -0.3, 0.06, 6, -6)], [1.55, step(-0.13, -0.55, 0, 0, -6)]);
  make("close-door", { part: "whole", seconds, travel, next: "idle" }, travelling(seconds, travel, (time) => {
    const [t] = lean(time);
    return { ...STAND, place: above(hips(time)), hips: [10 * t, -8 * t, 0], spine: [6 * t, -8 * t, 0], chest: [6 * t, -10 * t, 0], neck: [-6 * t, 10 * t, 0], head: [-6 * t, 12 * t, 0], leftFoot: left(time), rightFoot: right(time), gun: GUN, leftHand: world(hand(time)) };
  }));
}
{
  // The sole hits the door after 0.45 seconds.
  const seconds = 1.2;
  const hips = keys([0, [0, 0.84, 0]], [0.25, [0.05, 0.81, 0.02]], [0.45, [0.05, 0.83, 0.12]], [0.55, [0.05, 0.83, 0.12]], [0.85, [0, 0.8, 0.06]], [seconds, [0, 0.84, 0]]);
  const body = keys([0, [0, 0, 0]], [0.25, [4, 0, 0]], [0.45, [-16, 8, 6]], [0.55, [-16, 8, 6]], [0.85, [6, 0, 0]], [seconds, [0, 0, 0]]);
  const right = track([0, step(-0.13, -0.05, 0, 0, -6)], [0.1, step(-0.13, -0.1, 0.05, 30, -6)], [0.28, step(-0.08, 0.22, 0.5, -10, 0)], [0.45, step(-0.04, 0.64, 0.68, -78, 0)], [0.54, step(-0.04, 0.63, 0.67, -78, 0)], [0.7, step(-0.08, 0.32, 0.4, -20, 0)], [0.9, step(-0.13, 0.15, 0, 0, -6)], [0.95, step(-0.13, 0.15, 0, 0, -6)], [1.08, step(-0.13, 0.05, 0.05, 6, -6)], [seconds, step(-0.13, -0.05, 0, 0, -6)]);
  make("kick-door", { part: "legs", seconds, next: "idle" }, (time) => {
    const turn = body(time);
    return { ...STAND, place: above(hips(time)), hips: turn, spine: [2 - turn[0] * 0.5, -turn[1], 0], chest: [2 - turn[0] * 0.5, 0, -turn[2] * 0.6], neck: [turn[0] * 0.1, 0, 0], leftFoot: step(0.11, -0.04, 0, 0, 14), rightFoot: right(time), leftUpperArm: [-28, 0, -52], rightUpperArm: [-22, 0, 52], leftLowerArm: [0, -60, 0], rightLowerArm: [0, 60, 0], fist: 50 };
  });
}
{
  // Head first through an opening from 0.9 to 2.1 m high, whose middle is 1.3 m ahead. Then over one shoulder and up.
  const [seconds, travel] = [1.8, [0, 3.9]];
  const place = keys([0, [0, 0.79, 0]], [0.18, [0, 0.64, 0.45]], [0.4, [0, 1.38, 1.05]], [0.58, [0, 1.4, 1.6]], [0.78, [0, 0.95, 2.15]], [0.92, [0, 0.62, 2.45]], [1.06, [0, 0.42, 2.75]], [1.2, [0, 0.24, 3.05]], [1.36, [0, 0.27, 3.4]], [1.55, [0, 0.42, 3.72]], [seconds, [0, 0.478, 3.87]]);
  const body = keys([0, [8, 4, 4, -5]], [0.18, [32, 8, 8, -14]], [0.4, [80, -2, -4, -20]], [0.58, [96, -2, -2, -10]], [0.78, [130, 12, 14, 18]], [0.92, [168, 22, 24, 30]], [1.06, [226, 24, 26, 32]], [1.2, [280, 22, 24, 28]], [1.36, [322, 18, 20, 10]], [1.55, [352, 12, 12, -4]], [seconds, [368, 8, 8, -8]]);
  // How much the feet belong to the body in the air instead of to the ground, and how much the legs are pulled in.
  const free = keys([0, [0]], [0.2, [0]], [0.4, [1]], [1.28, [1]], [1.5, [0]]);
  const tuck = keys([0.45, [0]], [0.85, [1]], [1.3, [1]]);
  const ground = {
    left: track([0, step(0.1, -0.3, 0.3, 60)], [0.2, step(0.1, 0.1, 0.4, 60)], [0.45, step(0.1, 0.4, 0.8, 90)], [1.3, step(0.13, 3.9, 0.12, -20, 8)], [1.5, { ...CROUCHED.leftFoot, at: add(CROUCHED.leftFoot.at, [0, 0, 3.9]) }]),
    right: track([0, step(-0.1, 0.2)], [0.18, step(-0.1, 0.22, 0.04, 30)], [0.45, step(-0.1, 0.5, 0.7, 80)], [1.3, step(-0.13, 3.6, 0.1, 20, -4)], [1.5, { ...CROUCHED.rightFoot, at: add(CROUCHED.rightFoot.at, [0, 0, 3.9]) }]),
  };
  const hand = track([0, { at: [0.22, 1.05, 0.36], fingers: [-0.3, 0, 1], palm: [-0.7, -0.7, 0], elbow: [0.6, -1, -0.4] }], [0.18, { at: [0.2, 1.1, 0.95], fingers: [0, 0.3, 1], palm: [0, -1, 0], elbow: [0.8, -1, 0] }], [0.42, { at: [0.12, 1.5, 1.95], fingers: [0, 0.1, 1], palm: [0, -1, 0], elbow: [1, 0, 0] }],
    [0.62, { at: [0.14, 0.9, 2.4], fingers: [0, -0.6, 0.8], palm: [0, -0.8, -0.4], elbow: [1, 0, 0] }], [0.78, { at: [0.2, 0.1, 2.55], fingers: [-0.3, 0, 1], palm: [0, -1, 0], elbow: [1, 0, 0] }], [0.95, { at: [0.26, 0.1, 2.6], fingers: [-0.3, 0, 1], palm: [0, -1, 0], elbow: [1, 0.2, 0] }],
    [1.15, { at: [0.36, 0.3, 2.95], fingers: [0, 0.4, 1], palm: [-1, 0, 0], elbow: [1, 0, -0.4] }], [1.4, { at: [0.24, 0.62, 3.75], fingers: [0, 0, 1], palm: [-0.4, -1, 0], elbow: [1, -0.4, -0.4] }], [seconds, { at: [0.2, 0.78, 4.2], fingers: [-0.2, -0.2, 1], palm: [-0.5, -1, 0], elbow: [0.8, -1, -0.4] }]);
  make("window-dive", { part: "whole", seconds, next: "crouch-idle", travel }, travelling(seconds, travel, (time) => {
    const [pitch, spine, chest, head] = body(time);
    const pose = { place: above(place(time)), hips: [pitch, 0, 0] };
    const [[f], [t]] = [free(time), tuck(time)];
    const foot = (side, m) => {
      const on = ground[side](time);
      const flies = pointOn(pose, "hips", [m * 0.1, 0.13 + 0.42 * t, 0.02 + 0.2 * t]);
      const towards = vec(pointOn(pose, "hips", [m * 0.2, 0, 1])).sub(vec(pointOn(pose, "hips", [0, 0, 0]))).toArray();
      return { at: mix(on.at, flies, f), turn: [mix([on.turn[0]], [(pitch % 360) + 40 - 30 * t], f)[0], on.turn[1] ?? 0], knee: mix(on.knee ?? [0, 0, 1], towards, f), toes: 0 };
    };
    return { ...pose, spine: [spine, 0, 0], chest: [chest, 0, 0], neck: [head, 0, 0], head: [head, 0, 0], leftFoot: foot("left", 1), rightFoot: foot("right", -1), gun: { at: [-0.14, 1.2, 0.18], along: [0.45, 0.8, 0.35], elbow: [-0.8, -0.8, -0.2] }, leftHand: world(hand(time)) };
  }));
}

// -- At a door that stays shut -----------------------------------------------

/** Metres from the soldier to the side of the door that it sees, and up to the lock below the handle. */
const FACE = DOOR_Z - 0.005;
const LOCK = { x: HINGE_X + HANDLE.along, height: HANDLE.height - 0.1 };
/** The left foot is in front from the first of these seconds until the last. */
const closer = (from, until) => ({
  leftFoot: track([0, step(0.13, -0.05, 0, 0, 6)], [from, step(0.13, -0.05, 0, 0, 6)], [from + 0.15, step(0.13, 0.1, 0.05, 6, 6)], [from + 0.3, step(0.13, 0.24, 0, 0, 6)], [until - 0.3, step(0.13, 0.24, 0, 0, 6)], [until - 0.15, step(0.13, 0.1, 0.05, 6, 6)], [until, step(0.13, -0.05, 0, 0, 6)]),
  rightFoot: () => step(-0.13, -0.05, 0, 0, -8),
});
const atDoor = (seconds, { leftFoot, rightFoot }, place, moves, gun, hands) => (time) => {
  const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time), ...(gun && { gun }) };
  for (const [name, all] of Object.entries(hands)) pose[name] = handAt(pose, time, ...all);
  return pose;
};
{
  // Three polite raps, an ear for whoever may come, and two more. The knuckles hit after `raps` seconds.
  const seconds = 4.4;
  const raps = [0.8, 1.02, 1.24, 3, 3.22];
  const on = world({ at: [0.1, 1.42, FACE - 0.115], fingers: [-0.25, 0.35, 1], palm: [-0.5, -0.8, 0.2], elbow: [0.8, -1, -0.2], fist: 70 });
  const off = { ...on, at: add(on.at, [0.01, 0.03, -0.1]), fingers: [-0.25, 0.75, 0.8] };
  const waits = { at: [0.16, 1.22, 0.24], fingers: [-0.4, 0.6, 0.6], palm: [-0.8, -0.3, -0.2], elbow: [0.7, -1, -0.3], fist: 55 };
  const hits = (all) => all.flatMap((time) => [[time - 0.11, off], [time, on]]);
  const left = [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.55, off], ...hits(raps.slice(0, 3)), [1.36, off], [1.75, waits], [2.6, waits], ...hits(raps.slice(3)), [3.34, off], [3.95, LOOSE.leftHand]];
  const place = keys([0, [0, 0.84, 0]], [0.55, [0.01, 0.83, 0.17]], [1.3, [0.01, 0.83, 0.18]], [1.8, [0.02, 0.83, 0.15]], [2.6, [0.02, 0.83, 0.15]], [2.9, [0.01, 0.83, 0.18]], [3.3, [0.01, 0.83, 0.18]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.6, [3, 3, -2, -6, 0]], [1.3, [3, 3, 0, -6, 0]], [1.8, [6, 5, 4, -42, 6]], [2.5, [6, 5, 6, -46, 7]], [2.9, [3, 3, -2, -6, 0]], [3.3, [3, 3, 0, -6, 0]], [3.8, [-1, 0, -4, 10, 0]], [seconds, [0, 1, 0, 0, 0]]);
  make("knock-door", { part: "whole", seconds, next: "idle" }, atDoor(seconds, closer(0.1, 4.1), place, moves, GUN, { leftHand: left }));
}
{
  // The side of the fist, with the whole body behind it. Steps back to look for a light, and then both fists at once.
  const seconds = 5.2;
  const [first, second] = [[0.75, 1.02, 1.29, 1.56], [3.05, 3.3, 3.55, 3.8, 4.05]];
  const on = (m, y = 1.5) => world({ at: [m * 0.13, y, FACE - 0.07], fingers: [-m * 0.25, 1, 0.1], palm: [-m * 0.2, 0, 1], elbow: [m * 0.9, -1, -0.1], fist: 78 });
  const off = (m) => ({ ...on(m), at: [m * 0.16, 1.64, FACE - 0.33], fingers: [-m * 0.15, 1, -0.35] });
  const pounds = (m, all) => all.flatMap((time) => [[time - 0.13, off(m)], [time, on(m)], [time + 0.03, on(m)]]);
  const down = { ...LOOSE.leftHand, at: [0.32, 0.98, 0.06], fist: 78 };
  const left = [[0, LOOSE.leftHand], [0.1, LOOSE.leftHand], ...pounds(1, first), [2, down], [2.55, down], ...pounds(1, second), [4.75, LOOSE.leftHand]];
  const right = [[0, LOOSE.rightHand], [2.55, LOOSE.rightHand], ...pounds(-1, second), [4.75, LOOSE.rightHand]];
  const jolt = keys([0, [0]], ...[...first, ...second].flatMap((time) => [[time - 0.13, [-1]], [time, [1]]]), [4.4, [0]]);
  const place = keys([0, [0, 0.84, 0]], [0.6, [0, 0.82, 0.2]], [1.6, [0, 0.82, 0.2]], [2.1, [0, 0.84, 0.05]], [2.6, [0, 0.84, 0.05]], [2.95, [0, 0.82, 0.21]], [4.1, [0, 0.82, 0.21]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.6, [4, 4, -4, 0, 0]], [1.6, [4, 4, -4, 0, 0]], [2.05, [-3, -5, -24, 24, 0]], [2.55, [-3, -5, -24, -22, 0]], [2.95, [5, 5, -2, 0, 0]], [4.1, [5, 5, 2, 0, 0]], [4.6, [0, 2, 8, 14, 0]], [seconds, [0, 1, 0, 0, 0]]);
  make("knock-door-hard", { part: "whole", seconds, next: "idle", gun: gunUntil(seconds) }, atDoor(seconds, closer(0.05, 4.9), place, (time) => add(moves(time), [jolt(time)[0] * 2.5, jolt(time)[0] * 2.5, 0, 0, 0]), null, { leftHand: left, rightHand: right }));
}
// A sliding door has its lock on the right from outside, further aside and further away, so that one is made on the left and mirrored.
for (const [suffix, aside, FAR] of [["", 0, FACE], ["-sliding", PANEL.at - LOCK.x - 0.01, GLIDES_FROM.usual + PANEL.across - 0.02]]) {
  const isSliding = suffix !== "";
  // The page with the animations has a key in the hand for as long as it is out of the pocket.
  const pocket = { at: [0.21, 0.97, 0.06], fingers: [-0.1, -1, 0.1], palm: [-0.9, 0, -0.2], elbow: [0.9, 0.1, -0.9], fist: 40 };
  const key = (z, palm, dx = 0, dy = 0) => world({ at: [LOCK.x + 0.01 + aside + dx, LOCK.height + dy, FAR - z], fingers: [-0.05, 0, 1], palm, elbow: [0.9, -0.8, -0.3], fist: "pinch" });
  const [UPRIGHT, TURNED] = [[-1, -0.1, 0], [-0.1, -1, 0]];
  const [before, inside, turned] = [key(0.25, UPRIGHT), key(0.13, UPRIGHT), key(0.13, TURNED)];
  /** There is no handle outside of a sliding door, so the palm goes flat on it. */
  const handle = isSliding ? world({ at: [PANEL.at - 0.02, 1.1, FAR - 0.07], fingers: [-0.25, 0.8, 0.5], palm: [-0.35, -0.2, 0.95], elbow: [0.9, -1, -0.2], fist: 5 }) : world(grip(handleAt(0)));
  const pulled = { ...handle, at: add(handle.at, [0, -0.04, -0.012]) };
  const pushed = { ...handle, at: add(handle.at, [0, -0.04, 0.01]) };
  const bends = [6, 9, 16, 4, 0];
  const turns = (what, seconds, place, moves, left) => {
    const feet = closer(0.35, 4.3);
    if (!isSliding) return make(`${what}-door`, { part: "whole", seconds, next: "idle" }, atDoor(seconds, feet, place, moves, GUN, { leftHand: left }));
    const poseAt = atDoor(seconds, feet, (time) => add(place(time), [Math.min(1, time, seconds - time) * 0.17, 0, Math.min(1, time, seconds - time) * 0.05]), moves, null, { leftHand: left, rightHand: [[0, LOOSE.rightHand], [seconds, LOOSE.rightHand]] });
    make(`${what}-sliding-door-outside`, { part: "whole", seconds, next: "idle", gun: gunUntil(seconds) }, (time) => mirrored(poseAt(time)));
  };
  {
    // In, around, out, and a hand on the handle to be sure.
    const seconds = 4.6;
    const left = [[0, LOOSE.leftHand], [0.45, pocket], [0.65, pocket], [1.1, before], [1.35, inside], [1.5, inside], [1.75, turned], [1.95, turned], [2.15, { ...before, palm: TURNED }], [2.55, pocket], [2.75, pocket], [3.1, handle], [3.25, pulled], [3.36, pushed], [3.47, pulled], [3.58, pushed], [3.8, handle], [4.3, LOOSE.leftHand]];
    const place = keys([0, [0, 0.84, 0]], [1, [0, 0.8, 0.13]], [2, [0, 0.8, 0.14]], [2.6, [0, 0.83, 0.1]], [3.1, [0, 0.82, 0.14]], [3.7, [0, 0.82, 0.13]], [seconds, [0, 0.84, 0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [2, 4, 14, 14, 0]], [1.1, bends], [1.95, bends], [2.5, [3, 3, 4, -44, 0]], [2.8, [3, 3, 0, -40, 0]], [3.15, [5, 5, 10, 6, 0]], [3.6, [4, 4, 8, 6, 0]], [3.95, [0, 1, 10, 0, 0]], [4.15, [0, 1, -2, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
    turns("lock", seconds, place, moves, left);
  }
  {
    // Misses the lock twice, looks over the shoulder, and gets in.
    const seconds = 4.6;
    const miss = (dx, dy) => key(0.17, UPRIGHT, dx, dy);
    const left = [[0, LOOSE.leftHand], [0.45, pocket], [0.7, pocket], [1.1, before], [1.25, miss(0.025, 0.02)], [1.4, before], [1.55, miss(-0.02, -0.02)], [1.7, before], [2.3, before], [2.55, inside], [2.7, inside], [2.95, turned], [3.15, turned], [3.35, { ...before, palm: TURNED }], [3.8, pocket], [4, pocket], [4.4, LOOSE.leftHand]];
    const place = keys([0, [0, 0.84, 0]], [1, [0, 0.8, 0.13]], [1.6, [0, 0.79, 0.14]], [2, [0, 0.81, 0.12]], [2.5, [0, 0.79, 0.14]], [3.2, [0, 0.8, 0.14]], [3.8, [0, 0.83, 0.08]], [seconds, [0, 0.84, 0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [2, 4, 14, 14, 0]], [1.1, bends], [1.65, [7, 11, 20, 4, 0]], [1.95, [4, 5, 0, -56, 0]], [2.2, [4, 5, 0, -58, 0]], [2.55, bends], [3.2, bends], [3.6, [2, 2, 0, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
    turns("unlock", seconds, place, moves, left);
  }
}
