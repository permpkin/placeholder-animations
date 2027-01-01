// On stairs. Steps are as high as those of buildings, and as deep as those of the shortest flight.
import { above, add, ANKLE, keys, make, mix, track, turning, wave } from "./rig.mjs";

const RISE = 0.18;
const DEPTH = 0.28;
const SLOPE = RISE / DEPTH;

/** Walking or running. `way` is 1 up and -1 down. The soldier goes along a line through the middle of every step. */
function climb(name, { seconds, treads, way, stance, front, wide, hips, bob, lean, lift, high, plant, arms }) {
  const reach = treads * DEPTH;
  const travel = [0, reach, way * treads * RISE];
  const pitch = keys(...plant);
  const foot = (m, from) => (time) => {
    const t = (time / seconds - from + 1) % 1;
    const back = front - reach * stance;
    if (t < stance) {
      const u = t / stance;
      const z = front - reach * t;
      const [heel, turn] = pitch(u);
      return { at: [m * wide, ANKLE + way * SLOPE * z + heel, z], turn: [turn, m * 5] };
    }
    const u = (t - stance) / (1 - stance);
    const [startsHeel, startsTurn] = pitch(1);
    const [endsHeel, endsTurn] = pitch(0);
    const z = back + (front - back) * u * u * (3 - 2 * u);
    // Highest where it passes the edge of the next step.
    const over = Math.sin(Math.PI * u ** (way > 0 ? 0.75 : 1.1)) * lift;
    return { at: [m * wide, ANKLE + way * SLOPE * z + startsHeel * (1 - u) + endsHeel * u + over, z], turn: [startsTurn + (endsTurn - startsTurn) * Math.min(1, u * 1.4), m * 5] };
  };
  const [left, right] = [foot(1, 0), foot(-1, 0.5)];
  make(name, { part: "legs", seconds, repeats: true, travel }, (time) => {
    const t = time / seconds;
    const c = wave(t, 0.25);
    const arm = (m) => ({ [m > 0 ? "leftUpperArm" : "rightUpperArm"]: [m * c * arms - lean, 0, -m * 74], [m > 0 ? "leftLowerArm" : "rightLowerArm"]: [0, -m * (28 - m * c * arms * 0.4 + arms * 0.6), 0] });
    return {
      place: above([wave(t, 0.07) * 0.015, hips + bob * Math.cos(4 * Math.PI * (t - high)), 0]), hips: [lean * 0.45, -4 * c, 0], spine: [lean * 0.3, 4 * c, 0], chest: [lean * 0.25, 4 * c, 0],
      // Down, eyes are on the steps.
      neck: [way > 0 ? -lean * 0.4 : 7, -2 * c, 0], head: [way > 0 ? -lean * 0.4 : 10, -2 * c, 0], leftFoot: left(time), rightFoot: right(time), ...arm(1), ...arm(-1),
    };
  });
}
climb("stairs-walk-up", { seconds: 1.15, treads: 2, way: 1, stance: 0.62, front: 0.2, wide: 0.1, hips: 0.77, bob: 0.02, high: 0.36, lean: 16, lift: 0.17, arms: 16, plant: [[0, [0.005, 0]], [0.6, [0, 0]], [1, [0.08, 34]]] });
climb("stairs-walk-down", { seconds: 1.05, treads: 2, way: -1, stance: 0.62, front: 0.2, wide: 0.1, hips: 0.755, bob: 0.018, high: 0.28, lean: 4, lift: 0.1, arms: 13, plant: [[0, [0.06, 26]], [0.22, [0, 0]], [0.55, [0, 0]], [1, [0.1, 38]]] });
climb("stairs-run-up", { seconds: 0.66, treads: 4, way: 1, stance: 0.4, front: 0.27, wide: 0.09, hips: 0.76, bob: 0.03, high: 0.42, lean: 30, lift: 0.24, arms: 36, plant: [[0, [0.02, 14]], [0.3, [0.01, 8]], [1, [0.13, 48]]] });
climb("stairs-run-down", { seconds: 0.5, treads: 2, way: -1, stance: 0.44, front: 0.17, wide: 0.09, hips: 0.765, bob: 0.02, high: 0.4, lean: 8, lift: 0.13, arms: 22, plant: [[0, [0.06, 28]], [0.4, [0.02, 12]], [1, [0.09, 38]]] });

// Standing on two steps. The soldier is on the lower one with the right foot, or the front foot on the way down.
const ARMS = { leftUpperArm: [-4, 0, -73], rightUpperArm: [-4, 0, 73], leftLowerArm: [0, -22, 0], rightLowerArm: [0, 22, 0] };
const LOWER = { at: [-0.11, ANKLE, -0.02], turn: [0, -8] };
const UPPER = { at: [0.11, ANKLE + RISE, DEPTH - 0.02], turn: [0, 8], knee: [0.15, 0.1, 1] };
const FACES_UP = { place: above([0, 0.84, 0.05]), hips: [4, 0, 0], spine: [3, 0, 0], chest: [2, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0], leftFoot: UPPER, rightFoot: LOWER, ...ARMS };
/** Seen from who looks down, the higher step is behind. */
const FACES_DOWN = { place: above([0, 0.83, -0.06]), hips: [1, 0, 0], spine: [1, 0, 0], chest: [2, 0, 0], neck: [4, 0, 0], head: [6, 0, 0], leftFoot: { at: [0.11, ANKLE + RISE + 0.03, -DEPTH + 0.05], turn: [14, 8], knee: [0.15, 0, 1] }, rightFoot: { at: [-0.11, ANKLE, 0.02], turn: [0, -8] }, ...ARMS };
for (const [name, stands] of [["stairs-idle-up", FACES_UP], ["stairs-idle-down", FACES_DOWN]]) {
  make(name, { part: "legs", seconds: 5, repeats: true }, (time) => ({ ...stands, chest: add(stands.chest, [-wave(time / 2.5), 0, 0]), neck: add(stands.neck, [0, wave(time / 5) * 4, 0]), head: add(stands.head, [0, wave(time / 5) * 8, 0]) }));
}
{
  // Turns to the right, so that each foot stays on its step. The other way is the same backwards.
  const [seconds, turn] = [1.4, -180];
  const around = ([x, y, z]) => [-x, y, -z];
  const ends = (foot) => ({ at: around(foot.at), turn: [foot.turn[0], foot.turn[1] - 180], knee: around(foot.knee ?? [0, 0, 1]) });
  const facing = keys([0, [0]], [0.12, [-6]], [0.65, [-90]], [1.2, [-172]], [seconds, [-180]]);
  const eyes = keys([0, [0]], [0.25, [-30]], [0.8, [-24]], [seconds, [0]]);
  const place = keys([0, FACES_UP.place], [0.65, above([0, 0.86, 0.12])], [seconds, around(FACES_DOWN.place)]);
  const lifted = (x, y, z, yaw) => ({ at: [x, ANKLE + y, z], turn: [10, yaw], knee: [Math.sin((yaw * Math.PI) / 180), 0, Math.cos((yaw * Math.PI) / 180)] });
  const upper = { knee: [0, 0, 1], ...UPPER };
  const left = track([0, upper], [0.45, upper], [0.62, lifted(0.02, RISE + 0.06, DEPTH, -70)], [0.78, lifted(-0.06, RISE, DEPTH, -120)], [0.95, lifted(-0.06, RISE, DEPTH, -120)], [1.08, lifted(-0.09, RISE + 0.05, DEPTH - 0.04, -160)], [1.2, ends(FACES_DOWN.leftFoot)]);
  const right = track([0, { knee: [0, 0, 1], ...LOWER }], [0.12, { knee: [0, 0, 1], ...LOWER }], [0.27, lifted(-0.06, 0.06, -0.02, -40)], [0.42, lifted(0.02, 0, -0.03, -85)], [0.78, lifted(0.02, 0, -0.03, -95)], [0.92, lifted(0.07, 0.06, -0.03, -150)], [1.06, ends(FACES_DOWN.rightFoot)]);
  const poseAt = turning(seconds, turn, (time) => {
    const t = keys([0, [0]], [seconds, [1]])(time)[0];
    const pose = { ...ARMS, facing: facing(time)[0], place: place(time), leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(FACES_UP[name], FACES_DOWN[name], t);
    pose.neck = add(pose.neck, [4, eyes(time)[0] * 0.5, 0]);
    pose.head = add(pose.head, [6, eyes(time)[0] * 0.7, 0]);
    return pose;
  });
  make("stairs-turn-from-up", { part: "legs", seconds, turn, next: "stairs-idle-down" }, poseAt);
  make("stairs-turn-from-down", { part: "legs", seconds, turn: -turn, next: "stairs-idle-up" }, (time) => poseAt(seconds - time));
}
