// What civilians do when it gets bad: they call to everybody to run, look out of a bush, give up running after somebody, and tell the police on the phone who has their car.
import { add, keys, make, mirrored, step, track, wave, world } from "./rig.mjs";
import { acting, LOOSE, treads, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const UP = [0, 0.84, 0];
/** Without the hips, which belong to the legs. */
const torso = (moves) => {
  const { hips, ...rest } = trunk(moves);
  return rest;
};

{
  // While it runs: a look back over the left shoulder, one hand at the mouth, and the other arm sweeps everybody along at 0.55, 1.05 and 1.55 seconds. Then the same to the other side.
  const seconds = 3;
  const mouth = (m) => ({ at: [m * 0.13, 1.55, 0.2], fingers: [-m * 0.25, 0.85, 0.45], palm: [-m, 0, -0.1], elbow: [m, -0.6, -0.1], fist: "flat" });
  const back = (m) => ({ at: [m * 0.5, 1.72, -0.12], fingers: [m * 0.5, 0.9, -0.3], palm: [-m * 0.3, 0.1, 1], elbow: [m, -0.3, 0], fist: "open" });
  const on = (m) => ({ at: [m * 0.3, 1.42, 0.42], fingers: [m * 0.1, 0.2, 1], palm: [-m * 0.3, -0.9, 0.2], elbow: [m, -0.4, 0], fist: "open" });
  const pumps = (m) => ({ at: [m * 0.27, 1.12, 0.24], fingers: [-m * 0.1, 0.4, 0.9], palm: [-m, 0, 0], elbow: [m * 0.5, -0.4, -1], fist: 50 });
  const left = track([0, pumps(1)], [0.35, back(1)], [0.55, on(1)], [0.85, back(1)], [1.05, on(1)], [1.35, back(1)], [1.55, on(1)], [1.85, mouth(1)], [2.6, mouth(1)], [seconds, pumps(1)]);
  const right = track([0, pumps(-1)], [0.3, mouth(-1)], [1.4, mouth(-1)], [1.75, pumps(-1)], [1.95, back(-1)], [2.15, on(-1)], [2.4, back(-1)], [2.6, on(-1)], [seconds, pumps(-1)]);
  const moves = keys([0, [0, 5, -6, 0, 0]], [0.35, [0, 3, -10, 52, -4]], [0.55, [0, 6, -12, 48, -2]], [0.85, [0, 2, -10, 54, -4]], [1.05, [0, 6, -12, 46, -2]], [1.35, [0, 3, -10, 40, 0]], [1.6, [0, 6, -4, 0, 0]], [1.95, [0, 3, -10, -50, 4]], [2.15, [0, 6, -12, -46, 2]], [2.4, [0, 3, -10, -48, 4]], [2.65, [0, 6, -8, -20, 0]], [seconds, [0, 5, -6, 0, 0]]);
  make("shout-run", { part: "torso", seconds, blend: 0.15, gun: NO_GUN }, (time) => ({ ...torso(moves(time)), leftHand: left(time), rightHand: right(time) }));
}
{
  // Crouches in the leaves and parts them with both hands at 1 second. The head comes up out of them, looks left and right, sees something, and is gone again at 3.9.
  const seconds = 5;
  const [LOW, HIGH] = [[0, 0.42, -0.06], [0, 0.66, 0.02]];
  const stands = (m, z) => ({ ...step(m * 0.15, z, m > 0 ? 0 : 0.055, m > 0 ? 0 : 24, m * 12), knee: [m * 0.35, 0, 1], toes: m > 0 ? 0 : -24 });
  const hugs = (m) => ({ at: [m * 0.16, 1.1, 0.3], fingers: [-m * 0.6, 0.3, 0.7], palm: [-m * 0.3, -0.5, -0.7], elbow: [m, -0.8, 0], fist: 30 });
  const joined = (m) => ({ at: [m * 0.07, 1.38, 0.38], fingers: [0, 0.7, 0.7], palm: [m, 0, 0.2], elbow: [m, -0.7, 0], fist: "flat" });
  const parted = (m) => ({ at: [m * 0.31, 1.36, 0.38], fingers: [m * 0.15, 0.7, 0.7], palm: [m, 0, 0.3], elbow: [m, -0.6, -0.1], fist: 15 });
  const hand = (m) => [[0, hugs(m)], [0.6, joined(m)], [1.05, parted(m)], [3.6, parted(m)], [3.85, joined(m)], [4.3, hugs(m)], [seconds, hugs(m)]];
  make("peek-from-bush", { part: "whole", seconds, next: "crouch-idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] }, acting({
    place: [[0, LOW], [0.7, add(LOW, [0, 0.03, 0])], [1.5, add(HIGH, [0, -0.06, 0])], [1.9, HIGH], [2.6, add(HIGH, [0.04, 0.01, 0.02])], [3.35, add(HIGH, [-0.04, 0, 0.02])], [3.62, add(HIGH, [0, 0.02, -0.02])], [3.9, add(LOW, [0, -0.05, -0.03])], [4.4, LOW], [seconds, LOW]],
    moves: [[0, [22, 14, 12, 0, 0]], [0.7, [20, 12, -8, 0, 0]], [1.5, [12, 6, -14, 0, 0]], [1.9, [10, 5, -14, 10, 0]], [2.25, [10, 5, -10, 48, 0]], [2.65, [10, 5, -10, 44, 0]], [3.05, [10, 5, -10, -46, 0]], [3.45, [10, 5, -10, -42, 0]], [3.62, [4, 0, -14, -38, 0]], [3.9, [30, 18, 20, -10, 0]], [4.4, [26, 16, 16, 6, 0]], [seconds, [22, 14, 12, 0, 0]]],
    leftFoot: [[0, stands(1, 0.16)]], rightFoot: [[0, stands(-1, -0.2)]], leftHand: hand(1), rightHand: hand(-1),
  }));
}
{
  // Out of the last steps: hands on the knees and out of breath, a look up after them, a wave of the arm, a kick at the ground at 4.15 seconds, and hands on the hips with the head shaking.
  const [seconds, gone] = [6.4, 0.8];
  const knees = (m) => (_, pose) => world({ at: add(pose[m > 0 ? "leftFoot" : "rightFoot"].at, [m * 0.02, 0.46, 0.09]), fingers: [-m * 0.3, -0.5, 0.8], palm: [0, -0.8, -0.6], elbow: [m, 0.1, -0.5], fist: 25 });
  const runs = (m, z) => ({ at: [m * 0.25, 1.12, z], fingers: [0, 0.4, 0.9], palm: [-m, 0, 0], elbow: [m * 0.5, -0.4, -1], fist: 50 });
  const hip = (m) => ({ at: [m * 0.23, 1.0, 0.04], fingers: [-m * 0.4, -0.5, 0.7], palm: [-m, 0, -0.3], elbow: [m, 0, -0.7], fist: 30 });
  const flung = { at: [-0.42, 1.62, 0.3], fingers: [-0.4, 0.8, 0.5], palm: [0.2, -0.4, 1], elbow: [-1, -0.5, 0], fist: "open" };
  const down = { at: [-0.36, 0.98, 0.22], fingers: [-0.2, -0.8, 0.5], palm: [0.5, -0.4, -0.6], elbow: [-1, 0, -0.5], fist: "open" };
  const breath = (time) => wave(time / 0.72) * (time < 1 ? 0 : time < 5 ? 1 : 0.5);
  const poseAt = acting({
    place: [[0, [0, 0.8, 0]], [0.35, [0, 0.79, 0.36]], [0.8, [0, 0.74, gone - 0.02]], [1.2, [0, 0.66, gone - 0.08]], [2.4, [0, 0.66, gone - 0.08]], [2.9, [0, 0.79, gone - 0.03]], [3.5, [0, 0.82, gone - 0.02]], [3.95, [0.05, 0.81, gone - 0.06]], [4.15, [0.06, 0.8, gone - 0.02]], [4.7, [0, 0.83, gone]], [seconds, add(UP, [0, 0, gone])]],
    moves: (time) => add(keys([0, [12, 5, -4, 0, 0]], [0.35, [6, 3, -4, 0, 0]], [0.8, [14, 8, 0, 0, 0]], [1.2, [48, 16, 6, 0, 0]], [1.9, [46, 16, -4, 0, 0]], [2.4, [44, 14, -38, 0, 0]], [2.9, [12, 6, -8, 0, 0]], [3.2, [-4, -5, -8, -6, 0]], [3.5, [12, 9, 6, 8, 0]], [3.95, [-3, 0, 10, 0, 0]], [4.15, [6, 8, 12, 0, 0]], [4.7, [-2, -5, -20, 0, 0]], [5.05, [0, 1, 10, 18, 0]], [5.35, [0, 1, 11, -18, 0]], [5.65, [0, 1, 10, 14, 0]], [6, [0, 1, 4, -4, 0]], [seconds, [0, 1, 0, 0, 0]])(time), [0, breath(time) * 2.4, -breath(time) * 2, 0, 0]),
    leftFoot: treads(1, [0.12, 0.1, 6], [0.62, 0.17, gone + 0.06, 12, 0.12], [6.1, 0.13, gone - 0.05]),
    rightFoot: [...treads(-1, [-0.12, -0.28, -4], [0.34, -0.13, 0.42, -6, 0.12], [0.98, -0.18, gone - 0.04, -12, 0.05]), [3.7, { ...step(-0.18, gone - 0.04, 0, 0, -12), knee: [-0.1, 0, 1] }], [3.95, { ...step(-0.15, gone - 0.34, 0.12, 36, -6), knee: [-0.1, 0, 1] }], [4.12, { ...step(-0.12, gone + 0.16, 0.03, 4, -4), knee: [-0.1, 0, 1] }], [4.28, { ...step(-0.11, gone + 0.42, 0.2, -20, -4), knee: [-0.1, 0, 1] }], [4.75, { ...step(-0.15, gone - 0.05, 0, 0, -8), knee: [-0.1, 0, 1] }]],
    leftHand: [[0, runs(1, 0.3)], [0.4, runs(1, 0.06)], [0.8, runs(1, 0.24)], [1.2, knees(1)], [2.5, knees(1)], [3, LOOSE.leftHand], [4.3, LOOSE.leftHand], [4.8, hip(1)], [5.85, hip(1)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, runs(-1, 0.06)], [0.4, runs(-1, 0.3)], [0.8, runs(-1, 0.2)], [1.2, knees(-1)], [2.5, knees(-1)], [3.15, flung], [3.45, down], [3.7, down], [4.3, LOOSE.rightHand], [4.8, hip(-1)], [5.9, hip(-1)], [seconds, LOOSE.rightHand]],
  });
  const travel = [0, gone];
  make("give-up-chase", { part: "whole", seconds, next: "idle", travel, blend: 0.2, gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => {
    const pose = poseAt(time);
    const by = [0, 0, (-gone * time) / seconds];
    for (const [name, it] of Object.entries(pose)) {
      if (name === "place") pose.place = add(it, by);
      else if (name.endsWith("Foot") || it?.in === "world") pose[name] = { ...it, at: add(it.at, by) };
    }
    return pose;
  });
}
{
  // The phone is at the right ear, once it is mirrored. The other arm points down the road where the car went, again and again, turns to the phone, and beats the air with every word.
  const seconds = 6;
  const ear = { at: [0.15, 1.52, 0.08], fingers: [-0.2, 0.95, -0.2], palm: [-1, 0, 0.1], elbow: [0.9, -1, 0.2], fist: 42 };
  const points = { at: [-0.24, 1.44, 0.46], fingers: [-0.1, 0.05, 1], palm: [0.4, -0.9, 0], elbow: [-0.9, -0.8, 0], fist: "point" };
  const jab = (z) => ({ ...points, at: [-0.23, 1.42, z] });
  const open = { at: [-0.4, 1.24, 0.28], fingers: [-0.5, 0.3, 0.8], palm: [0.1, 1, 0], elbow: [-0.9, -0.9, -0.2], fist: "open" };
  const chops = (y) => ({ at: [-0.26, y, 0.36], fingers: [0, 0.2, 1], palm: [1, 0, 0], elbow: [-0.9, -0.7, -0.3], fist: "flat" });
  const right = track(...[[0, points], [0.25, jab(0.34)], [0.4, points], [0.65, jab(0.34)], [0.8, points], [1.5, points], [1.85, open], [2.15, { ...open, at: [-0.46, 1.34, 0.26] }], [2.6, open], [2.9, chops(1.34)], [3.05, chops(1.12)], [3.3, chops(1.34)], [3.45, chops(1.12)], [3.7, chops(1.34)], [3.85, chops(1.12)], [4.3, open], [4.7, jab(0.32)], [4.9, points], [5.3, jab(0.34)], [5.45, points], [seconds, points]]);
  const moves = keys([0, [0, 6, -4, -6, 0]], [0.25, [0, 2, 0, -8, 0]], [0.4, [0, 8, -8, -6, 0]], [0.65, [0, 2, 0, -8, 0]], [0.8, [0, 8, -8, -6, 0]], [1.5, [0, 4, -4, -4, 0]], [1.85, [0, -2, -8, 14, 4]], [2.6, [0, 0, 2, 20, 5]], [2.9, [0, 0, -2, 10, 2]], [3.05, [0, 8, 6, 10, 2]], [3.3, [0, 1, -2, 8, 2]], [3.45, [0, 8, 6, 8, 2]], [3.7, [0, 1, -2, 8, 2]], [3.85, [0, 9, 7, 6, 2]], [4.3, [0, -2, -10, 0, 4]], [4.9, [0, 8, -8, -6, 0]], [5.3, [0, 2, -2, -8, 0]], [5.45, [0, 8, -8, -6, 0]], [seconds, [0, 6, -4, -6, 0]]);
  make("phone-stolen-car", { part: "torso", seconds, repeats: true, blend: 0.25, gun: NO_GUN }, (time) => mirrored({ ...torso(moves(time)), leftHand: ear, rightHand: right(time) }));
}
