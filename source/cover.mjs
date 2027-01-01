// Leaning on walls, and looking, aiming and throwing around their corners.
// The soldier faces the wall as a whole, and only the poses turn the back to it. So left and right are as seen when looking at the wall.
// It is 0.35 m ahead of the soldier in the end, and the corner is 0.45 m to the side. The page with the animations puts its walls there too.
import { above, add, ANKLE, animations, keys, make, mirrored, mix, track, travelling, wave } from "./rig.mjs";

/** Hands on the wall behind, for whoever has nothing in them. */
const ARMS = { leftUpperArm: [16, 0, -62], rightUpperArm: [16, 0, 62], leftLowerArm: [0, -14, 0], rightLowerArm: [0, 14, 0] };

/** All of these have the corner on the left. Knees go where the feet point. */
const foot = (x, z, yaw, lift = 0, pitch = 0) => ({ at: [x, ANKLE + lift, z], turn: [pitch, yaw], knee: [Math.sin((yaw * Math.PI) / 180), 0.15, Math.cos((yaw * Math.PI) / 180)] });
const STANDING = {
  facing: 165, place: above([0, 0.8, 0.12]), hips: [-6, 0, 0], spine: [2, -4, 0], chest: [2, -6, 0], neck: [2, -20, 0], head: [2, -34, 0], ...ARMS,
  leftFoot: foot(-0.13, -0.16, 172), rightFoot: foot(0.14, -0.1, 158),
};
const CROUCHING = {
  facing: 165, place: above([0, 0.46, 0.1]), hips: [-4, 0, 0], spine: [6, -4, 0], chest: [7, -6, 0], neck: [-2, -20, 0], head: [-4, -34, 0], ...ARMS,
  leftUpperArm: [-22, 0, -64], rightUpperArm: [-22, 0, 64], leftLowerArm: [0, -50, 0], rightLowerArm: [0, 50, 0],
  leftFoot: foot(-0.16, -0.25, 176), rightFoot: foot(0.17, -0.2, 152),
};
/** The body leans out sideways, and the head turns around the corner. */
const PEEKING = {
  facing: 118, place: above([0.24, 0.79, 0.05]), hips: [13, 0, 0], spine: [6, -12, 0], chest: [6, -20, 4], neck: [-4, -28, 0], head: [-6, -44, 0], ...ARMS,
  leftUpperArm: [-8, 0, -70], rightUpperArm: [10, 0, 66],
  leftFoot: foot(-0.06, -0.12, 140), rightFoot: foot(0.32, -0.02, 104),
};
const LOW_PEEKING = {
  ...PEEKING, place: above([0.22, 0.47, 0.02]), hips: [16, 0, 0], spine: [10, -12, 0], chest: [10, -20, 4], neck: [-10, -28, 0], head: [-12, -44, 0], leftUpperArm: [-30, 0, -64], rightUpperArm: [-20, 0, 62], leftLowerArm: [0, -50, 0], rightLowerArm: [0, 50, 0],
  leftFoot: foot(-0.12, -0.2, 140), rightFoot: foot(0.34, -0.06, 104),
};
/** Beside the corner, looking past it. Guns are on the right, so on the left the soldier stands further out. */
const OUT = {
  facing: 0, place: above([0.46, 0.77, -0.08]), hips: [5, 0, -11], spine: [2, 0, -5], chest: [2, 0, -4], neck: [0, 0, 6], head: [0, 0, 8],
  leftUpperArm: [-10, 0, -68], rightUpperArm: [-10, 0, 68], leftLowerArm: [0, -40, 0], rightLowerArm: [0, 40, 0],
  leftFoot: foot(0.62, 0.02, 10), rightFoot: foot(0.2, -0.24, -14, 0.01, 6),
};
const further = (foot) => ({ ...foot, at: add(foot.at, [0.13, 0, 0]) });
export const OUT_AT = { left: { ...OUT, place: add(OUT.place, [0.13, 0, 0]), leftFoot: further(OUT.leftFoot), rightFoot: further(OUT.rightFoot) }, right: OUT };

/** One foot after the other goes from one pose to the next, while the rest of the body goes evenly. */
function between(from, to, t) {
  const pose = {};
  for (const name of Object.keys(to)) {
    if (!name.endsWith("Foot")) pose[name] = Array.isArray(to[name]) ? mix(from[name] ?? [0, 0, 0], to[name], t) : from[name] + (to[name] - from[name]) * t;
  }
  for (const [name, begins] of [["rightFoot", 0.05], ["leftFoot", 0.45]]) {
    const u = Math.min(Math.max((t - begins) / 0.5, 0), 1);
    const [a, b] = [from[name], to[name]];
    pose[name] = { at: add(mix(a.at, b.at, u), [0, Math.sin(u * Math.PI) * 0.07, 0]), turn: mix(a.turn, b.turn, u), knee: mix(a.knee, b.knee, u) };
  }
  return pose;
}

/** Both ways around. */
function sides(name, options, poseAt) {
  const { next, ...rest } = options;
  for (const side of ["left", "right"]) make(`${name}-${side}`, { ...rest, ...(next && { next: `${next}-${side}` }) }, (time) => (side === "left" ? poseAt(time, side) : mirrored(poseAt(time, side))));
}

const alive = (pose, look) => (time) => {
  const breath = wave(time / 2.5);
  const turn = wave(time / 5) * look;
  return { ...pose, chest: add(pose.chest, [-breath, 0, 0]), neck: add(pose.neck, [breath * 0.5, turn * 0.4, 0]), head: add(pose.head, [0, turn * 0.6, 0]) };
};
const STAYS = { part: "legs", seconds: 5, repeats: true, blend: 0.35 };
sides("cover", STAYS, alive(STANDING, 12));
sides("crouch-cover", STAYS, alive(CROUCHING, 12));
sides("peek", STAYS, alive(PEEKING, 10));
sides("crouch-peek", STAYS, alive(LOW_PEEKING, 10));
sides("aim-corner", { ...STAYS, torso: "aim" }, (time, side) => alive(OUT_AT[side], 3)(time));

{
  // The throw of the torso lets go after 1.1 seconds, or 1.4 with a hurt arm.
  const seconds = 2.2;
  const out = keys([0, [0]], [0.6, [1]], [1.5, [1]], [seconds, [0]]);
  sides("throw-corner", { part: "legs", seconds, next: "cover", torso: "throw-grenade" }, (time, side) => between(STANDING, OUT_AT[side], out(time)[0]));
}

/** Puts a pose where the way to the wall ends. */
const arrived = (pose, z) => ({ ...pose, place: add(pose.place, [0, 0, z]), leftFoot: { ...pose.leftFoot, at: add(pose.leftFoot.at, [0, 0, z]) }, rightFoot: { ...pose.rightFoot, at: add(pose.rightFoot.at, [0, 0, z]) } });
/** Values of the parts of a body that lean, in one list. */
const LEANING = ["hips", "spine", "chest", "neck", "head", "leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm"];

/** Comes up to the wall, turns around and falls back against it. */
function approach({ seconds, far, pose, before, turns, hips, right, left }) {
  const travel = [0, far];
  const end = arrived(pose, far);
  const [turnsAt, turned] = turns;
  const facing = keys([0, [0]], [turnsAt, [6]], [(turnsAt + turned) / 2, [80]], [turned, [150]], [seconds, [pose.facing]]);
  const leans = Object.fromEntries(LEANING.map((name) => [name, keys([0, before[name]], [turnsAt, before[name]], [turned, add(end[name], name === "hips" ? [-5, 0, 0] : [0, 0, 0])], [seconds, end[name]])]));
  const place = keys(...hips.map(([time, at]) => [time, above(at)]), [seconds, end.place]);
  const feet = { leftFoot: track(...left, [seconds, end.leftFoot]), rightFoot: track(...right, [seconds, end.rightFoot]) };
  return [travel, travelling(seconds, travel, (time) => ({
    facing: facing(time)[0], place: place(time), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time), ...Object.fromEntries(LEANING.map((name) => [name, leans[name](time)])),
  }))];
}
{
  const seconds = 1.05;
  const before = { hips: [8, 0, 0], spine: [4, 0, 0], chest: [4, 0, 0], neck: [-5, 0, 0], head: [-6, 0, 0], leftUpperArm: [-20, 0, -70], rightUpperArm: [-20, 0, 70], leftLowerArm: [0, -75, 0], rightLowerArm: [0, 75, 0] };
  const [travel, poseAt] = approach({
    seconds, far: 2.3, pose: STANDING, before, turns: [0.3, 0.86],
    hips: [[0, [0, 0.79, 0]], [0.28, [0, 0.75, 0.95]], [0.55, [0, 0.71, 1.7]], [0.84, [0, 0.74, 2.38]]],
    left: [[0, foot(0.09, 0.28, 0)], [0.1, foot(0.09, 0.28, 0, 0.02, 12)], [0.24, foot(0.09, 0.9, 0, 0.3, 50)], [0.4, foot(0.1, 1.95, 30)], [0.62, foot(0.1, 1.95, 60)], [0.68, foot(0.08, 1.96, 80, 0.03, 15)], [0.82, foot(-0.05, 2.02, 140, 0.1)], [0.94, foot(-0.13, 2.14, 172)]],
    right: [[0, foot(-0.09, -0.2, 0, 0.35, 60)], [0.12, foot(-0.09, 0.7, 0, 0.2, 5)], [0.22, foot(-0.09, 1.22, 0)], [0.4, foot(-0.09, 1.22, 0)], [0.48, foot(-0.09, 1.26, 10, 0.08, 40)], [0.62, foot(0.06, 1.8, 90, 0.14, 10)], [0.76, foot(0.14, 2.2, 150)]],
  });
  sides("run-to-cover", { part: "legs", seconds, travel, next: "cover" }, poseAt);
}
{
  const seconds = 1.5;
  const { leftFoot, rightFoot, place, facing, ...before } = animations["crouch-walk"].poseAt(0);
  const [travel, poseAt] = approach({
    seconds, far: 1.4, pose: CROUCHING, before, turns: [0.5, 1.2],
    hips: [[0, [0, 0.55, 0]], [0.45, [0, 0.54, 0.5]], [0.85, [0, 0.53, 1.0]], [1.2, [0, 0.52, 1.44]]],
    left: [[0, foot(0.12, 0.3, 0)], [0.32, foot(0.12, 0.3, 0)], [0.42, foot(0.12, 0.36, 4, 0.08, 30)], [0.66, foot(0.12, 1.05, 40)], [0.96, foot(0.12, 1.05, 60)], [1.1, foot(-0.02, 1.08, 120, 0.09)], [1.28, foot(-0.16, 1.15, 176)]],
    right: [[0, foot(-0.12, -0.28, 0, 0.08, 34)], [0.14, foot(-0.12, 0.1, 0, 0.1, 10)], [0.32, foot(-0.12, 0.68, 0)], [0.62, foot(-0.12, 0.68, 4)], [0.72, foot(-0.1, 0.72, 20, 0.08, 25)], [0.86, foot(0.06, 1.0, 90, 0.1)], [1.0, foot(0.17, 1.2, 152)]],
  });
  sides("crouch-to-cover", { part: "legs", seconds, travel, next: "crouch-cover" }, poseAt);
}
