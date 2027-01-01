// What people think of each other, and of themselves, without words that could be printed.
import { above, add, keys, make, step, track, wave } from "./rig.mjs";
import { gunUntil, LOOSE, trunk } from "./together.mjs";

const SIDES = [["left", 1], ["right", -1]];
const on = (m) => ({ ...step(m * 0.13, -0.05, 0, 0, m * 6), knee: [0, 0, 1] });
/** Both hands for whoever goes on walking. The gun hangs at the side meanwhile. */
const both = (name, seconds, poseAt) => make(name, { part: "torso", seconds, blend: 0.2, gun: gunUntil(seconds) }, poseAt);
/** Without the hips, which belong to the legs. */
const torso = (moves) => {
  const { hips, ...rest } = trunk(moves);
  return rest;
};

{
  // The fist comes up as the other hand hits the crook of that arm at 0.6 seconds. Once more, for those who missed it.
  const seconds = 2.6;
  const low = { at: [-0.3, 1.02, 0.18], fingers: [0, -0.4, 1], palm: [0.6, 0.6, 0], elbow: [-0.7, -0.6, -1], fist: "fist" };
  const up = { at: [-0.13, 1.56, 0.33], fingers: [0.1, 1, 0.05], palm: [0.2, 0, -1], elbow: [-0.6, -1, 0.7], fist: "fist" };
  const dips = { ...up, at: [-0.14, 1.44, 0.38], fingers: [0.1, 0.9, 0.5] };
  const wide = { at: [0.3, 1.3, 0.32], fingers: [-0.5, 0.2, 0.9], palm: [-0.8, -0.5, 0], elbow: [0.9, -0.8, 0], fist: 5 };
  const slaps = { at: [0.0, 1.3, 0.25], fingers: [-1, -0.05, 0.1], palm: [0, -0.7, 0.6], elbow: [1, -0.6, 0.1], fist: 15 };
  const right = track([0, LOOSE.rightHand], [0.4, low], [0.6, up], [1.05, up], [1.2, dips], [1.35, up], [2, up], [seconds, LOOSE.rightHand]);
  const left = track([0, LOOSE.leftHand], [0.4, wide], [0.6, slaps], [2, slaps], [seconds, LOOSE.leftHand]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.4, [0, 2, 4, 8, 0]], [0.6, [0, -3, -10, -4, 0]], [1.05, [0, -3, -8, -4, 0]], [1.2, [0, 3, 2, 0, 0]], [1.35, [0, -4, -12, -4, 0]], [2, [0, -3, -8, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  both("up-yours", seconds, (time) => ({ ...torso(moves(time)), leftHand: left(time), rightHand: right(time) }));
}
{
  // Gets small with the claws out, and jumps ahead with them up at 0.95 seconds. Then it has to laugh about itself.
  const [seconds, jump] = [3.4, 0.95];
  const place = keys([0, [0, 0.84, 0]], [0.5, [0, 0.7, -0.03]], [0.8, [0, 0.67, -0.04]], [jump, [0, 0.82, 0.16]], [1.1, [0, 0.79, 0.19]], [1.6, [0, 0.8, 0.17]], [2.6, [0, 0.82, 0.12]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [16, 14, -20, 0, 0]], [0.8, [20, 17, -26, 0, 0]], [jump, [9, 2, -18, 0, 0]], [1.6, [8, 2, -16, 0, 0]], [1.9, [2, 8, 10, 0, 0]], [2.3, [-4, -4, -14, 0, 0]], [2.7, [4, 8, 8, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const laughs = keys([1.7, [0]], [1.9, [1]], [2.7, [1]], [3, [0]]);
  const hand = (m) => {
    const hangs = LOOSE[m > 0 ? "leftHand" : "rightHand"];
    const claw = { at: [m * 0.15, 1.24, 0.22], fingers: [0, 0.8, 0.6], palm: [0, -0.5, 0.9], elbow: [m, -0.8, -0.2], fist: "claw" };
    const up = { at: [m * 0.36, 1.77, 0.13], fingers: [m * 0.2, 0.95, 0.15], palm: [0, -0.3, 1], elbow: [m, -0.4, 0.2], fist: "claw" };
    const belly = { at: [m * 0.1, 1.1, 0.2], fingers: [-m, -0.1, 0.1], palm: [0, 0, -1], elbow: [m, -0.5, 0], fist: 15 };
    return track([0, hangs], [0.5, claw], [0.82, claw], [jump, up], [1.1, { ...up, at: add(up.at, [0, -0.03, 0.03]) }], [1.25, up], [1.6, up], [1.95, belly], [2.7, belly], [3.2, hangs]);
  };
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const out = { ...step(0.17, 0.3, 0, 0, 8), knee: [0.1, 0, 1] };
  const left = track([0, on(1)], [0.8, on(1)], [0.88, { ...step(0.15, 0.14, 0.12, -6, 8), knee: [0.1, 0, 1] }], [jump + 0.02, out], [2.7, out], [2.88, { ...step(0.15, 0.1, 0.05, 6, 7), knee: [0, 0, 1] }], [3.05, on(1)]);
  make("boo", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const ha = laughs(time)[0] * wave(time * 4.5);
    return { ...trunk(add(moves(time), [0, ha * 1.6, ha * 2, 0, 0])), place: above(place(time)), leftFoot: left(time), rightFoot: on(-1), leftHand: leftHand(time), rightHand: rightHand(time) };
  });
}
{
  // Both arms cross and sweep apart, twice, while the head says the same.
  const seconds = 2.6;
  const crossed = (m) => ({ at: [-m * 0.07, 1.28, 0.32 + m * 0.035], fingers: [-m * 0.9, 0.1, 0.45], palm: [0, -1, 0.1], elbow: [m, -0.7, 0], fist: "flat" });
  const apart = (m) => ({ at: [m * 0.45, 1.24, 0.26], fingers: [m * 0.7, 0, 0.7], palm: [0, -1, 0.1], elbow: [m, -0.6, -0.4], fist: "flat" });
  const hand = (m) => track([0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.35, crossed(m)], [0.45, crossed(m)], [0.7, apart(m)], [0.85, apart(m)], [1.1, crossed(m)], [1.35, apart(m)], [2, apart(m)], [seconds, LOOSE[m > 0 ? "leftHand" : "rightHand"]]);
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.35, [0, 5, 6, 0, 0]], [0.55, [0, 1, 2, 30, 0]], [0.8, [0, 0, 0, -30, 0]], [1.05, [0, 4, 4, 28, 0]], [1.3, [0, -1, -2, -28, 0]], [1.55, [0, -2, -4, 20, 0]], [1.85, [0, -2, -6, -8, 0]], [seconds, [0, 1, 0, 0, 0]]);
  both("no-way", seconds, (time) => ({ ...torso(moves(time)), leftHand: leftHand(time), rightHand: rightHand(time) }));
}
{
  // Turns its back on somebody, sticks it out, and slaps it three times with a look over the shoulder. Then it turns around again.
  const seconds = 5.4;
  const [away, back] = [[0.1, 0.95], [4.2, 5.1]];
  const facing = keys([away[0], [0]], [away[1], [180]], [back[0], [180]], [back[1], [360]]);
  const place = keys([0, [0, 0.84, 0]], [0.95, [0, 0.82, 0]], [1.35, [0, 0.75, 0.1]], [3.9, [0, 0.75, 0.1]], [4.3, [0, 0.82, 0]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.95, [4, 4, 0, 0, 0]], [1.35, [42, 6, -26, -50, 0]], [3.8, [42, 6, -26, -56, 0]], [4.3, [4, 2, 0, -10, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const slaps = [1.9, 2.4, 2.9];
  const ready = { at: [-0.42, 1.06, -0.24], fingers: [-0.1, -0.8, -0.5], palm: [0.7, 0, 0.7], elbow: [-1, 0.2, -0.6], fist: -10 };
  const hit = { at: [-0.18, 0.95, -0.17], fingers: [0.15, -1, 0], palm: [0.15, 0, 1], elbow: [-1, 0.1, -0.7], fist: -5 };
  const right = track([0, LOOSE.rightHand], [1.2, LOOSE.rightHand], [1.65, ready], ...slaps.flatMap((time) => [[time - 0.13, ready], [time, hit], [time + 0.12, hit]]), [3.3, ready], [3.9, LOOSE.rightHand]);
  const knee = { at: [0.2, 0.98, 0.3], fingers: [-0.1, -0.9, 0.4], palm: [-0.2, 0, -1], elbow: [1, 0, 0], fist: 20 };
  const left = track([0, LOOSE.leftHand], [1, LOOSE.leftHand], [1.4, knee], [3.8, knee], [4.2, LOOSE.leftHand]);
  const jolt = keys([0, [0]], ...slaps.flatMap((time) => [[time - 0.02, [0]], [time + 0.05, [1]], [time + 0.25, [0]]]));
  // Each foot gets around by itself, in two steps for half a turn.
  const foot = (m) => {
    const hops = [away, back].flatMap(([from, until], i) => [0, 1].map((k) => {
      const begins = from + ((until - from) * (k + (m > 0 ? 0 : 0.5))) / 2;
      return { begins, ends: begins + (until - from) / 4, to: i * 180 + (k + 1) * 90 };
    }));
    const turns = keys([0, [0, 0]], ...hops.flatMap(({ begins, ends, to }) => [[begins, [to - 90, 0]], [(begins + ends) / 2, [to - 45, 0.05]], [ends, [to, 0]]]));
    return (time) => {
      const [degrees, lift] = turns(time);
      const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
      const [x, z] = [m * 0.14, -0.02];
      return { ...step(x * cos + z * sin, z * cos - x * sin, lift, 0, degrees + m * 8), knee: [sin, 0, cos] };
    };
  };
  const [leftFoot, rightFoot] = [foot(1), foot(-1)];
  make("slap-butt", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const [angle] = facing(time);
    const [x, y, z] = above(place(time));
    const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
    const [by] = jolt(time);
    // Sways from side to side between the slaps.
    const sway = time > 1.35 && time < 3.9 ? wave((time - 1.4) / 0.5) * 3 : 0;
    const pose = trunk(add(moves(time), [by * 4, 0, 0, 0, 0]));
    return { ...pose, hips: add(pose.hips, [0, 0, sway]), facing: angle, place: [x * cos + z * sin, y, z * cos - x * sin], leftFoot: leftFoot(time), rightFoot: rightFoot(time), leftHand: left(time), rightHand: right(time) };
  });
}
{
  // The face disappears into both hands, shakes in there, and looks out once whether everybody is still there. They are.
  const seconds = 4;
  const face = (m) => ({ at: [m * 0.075, 1.44, 0.18], fingers: [-m * 0.2, 1, -0.05], palm: [-m * 0.25, 0, -1], elbow: [m * 0.45, -1, 0.35], fist: 8 });
  const peeks = { ...face(1), at: [0.12, 1.36, 0.23], fingers: [-0.25, 0.95, 0.2] };
  const right = track([0, LOOSE.rightHand], [0.5, face(-1)], [3.4, face(-1)], [seconds, LOOSE.rightHand]);
  const left = track([0, LOOSE.leftHand], [0.45, face(1)], [1.9, face(1)], [2.1, peeks], [2.5, peeks], [2.65, face(1)], [3.35, face(1)], [seconds, LOOSE.leftHand]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [0, 8, 24, 0, 0]], [0.9, [0, 9, 26, 14, 0]], [1.2, [0, 9, 26, -14, 0]], [1.5, [0, 9, 26, 12, 0]], [1.9, [0, 9, 24, 0, 0]], [2.1, [0, 6, 6, 18, 0]], [2.5, [0, 6, 6, 22, 0]], [2.65, [0, 10, 30, 0, 0]], [3.35, [0, 10, 28, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const shrugs = keys([0, [0]], [0.5, [8]], [3.4, [8]], [seconds, [0]]);
  both("cover-face", seconds, (time) => {
    const [up] = shrugs(time);
    return { ...torso(moves(time)), leftShoulder: [0, 0, up], rightShoulder: [0, 0, -up], leftHand: left(time), rightHand: right(time) };
  });
}
