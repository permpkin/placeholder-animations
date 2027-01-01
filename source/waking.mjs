// Coming round after being knocked out: slowly, with a hand on the head, and onto the feet again.
import { above, add, keys, make, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, ON_BACK, ON_FRONT } from "./together.mjs";

const NAMES = ["hips", "spine", "chest", "neck", "head"];
/** Goes through whole bodies at certain times. Hands and feet go their own ways. */
const bodies = (...all) => {
  const parts = Object.fromEntries(["place", ...NAMES].map((name) => [name, keys(...all.map(([time, pose]) => [time, pose[name]]))]));
  return (time) => Object.fromEntries(Object.entries(parts).map(([name, at]) => [name, at(time)]));
};
const standing = (z) => ({ place: above([0, 0.84, z]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] });
const foot = (it, knee = [0, 0, 1]) => ({ toes: 0, ...it, knee });
/** Flat on the ground, with the arm nearly straight. */
const onGround = (x, z, ahead) => ({ at: [x, 0.09, z], fingers: [Math.sign(x) * 0.4, 0, ahead], palm: [0, -1, 0], elbow: [Math.sign(x), 0, -ahead], fist: 5 });
const HOLDS_HEAD = { at: [0.15, 1.62, 0.14], fingers: [-0.5, 0.8, -0.1], palm: [-0.5, 0, -1], elbow: [1, -0.5, 0.4], fist: 12 };

{
  // Sits up, holds its head, and gets its feet under it. It ends where they are.
  const [seconds, travel] = [4.4, [0, 0.42]];
  const sits = { place: above([0, 0.14, 0.1]), hips: [-24, 0, 0], spine: [16, 0, 0], chest: [14, 0, 0], neck: [6, 0, 0], head: [10, 0, 0] };
  const body = bodies(
    [0, ON_BACK], [0.5, { ...ON_BACK, neck: [16, 4, 0], head: [18, 8, 0] }], [0.8, { ...ON_BACK, chest: [6, 0, 0], neck: [18, 0, 0], head: [20, 0, 0] }], [1.5, sits], [2.6, { ...sits, spine: [20, 0, 0], head: [16, 0, 0] }],
    [3.2, { place: above([0, 0.36, 0.24]), hips: [40, 0, 0], spine: [18, 0, 0], chest: [14, 0, 0], neck: [-6, 0, 0], head: [-10, 0, 0] }],
    [3.7, { place: above([0, 0.6, 0.38]), hips: [34, 0, 0], spine: [14, 0, 0], chest: [10, 0, 0], neck: [-4, 0, 0], head: [-6, 0, 0] }], [seconds, standing(travel[1])],
  );
  const left = track([0, foot(ON_BACK.leftFoot, ON_BACK.leftFoot.knee)], [0.7, foot(ON_BACK.leftFoot, ON_BACK.leftFoot.knee)], [1.4, foot(step(0.17, 0.6, 0, -8, 8), [0.3, 1, 0.3])], [2.6, foot(step(0.17, 0.6, 0, -8, 8), [0.3, 1, 0.3])], [2.9, foot(step(0.16, 0.46, 0.05, 0, 8), [0.3, 0.6, 1])], [3.1, foot(step(0.13, 0.37, 0, 0, 6), [0.3, 0.3, 1])], [seconds, foot(step(0.13, 0.37, 0, 0, 6))]);
  const right = track([0, foot(ON_BACK.rightFoot, ON_BACK.rightFoot.knee)], [0.9, foot(ON_BACK.rightFoot, ON_BACK.rightFoot.knee)], [1.7, foot(step(-0.17, 0.52, 0, -4, -8), [-0.3, 1, 0.3])], [2.7, foot(step(-0.17, 0.52, 0, -4, -8), [-0.3, 1, 0.3])], [3, foot(step(-0.16, 0.42, 0.05, 6, -8), [-0.3, 0.6, 1])], [3.2, foot(step(-0.13, 0.37, 0, 0, -6), [-0.3, 0.3, 1])], [seconds, foot(step(-0.13, 0.37, 0, 0, -6))]);
  const props = track([0, ON_BACK.leftHand], [0.6, onGround(0.34, -0.12, 0.5)], [1.4, onGround(0.34, -0.2, 0.5)]);
  const leans = track([0, ON_BACK.rightHand], [0.7, onGround(-0.36, -0.1, 0.5)], [1.4, onGround(-0.36, -0.2, 0.5)], [2.8, onGround(-0.36, -0.12, 0.5)], [3.2, onGround(-0.36, 0.05, 0.5)]);
  const rises = keys([1.5, [0]], [1.95, [1]], [2.6, [1]], [3.1, [0]]);
  const hangs = keys([3.1, [0]], [3.9, [1]]);
  const comesRound = (time) => {
    const pose = body(time);
    const [head] = rises(time);
    const [loose] = hangs(time);
    pose.head = pose.head.map((v, i) => v + (i === 1 ? wave(time / 0.7) * 9 * head : 0));
    const own = (name) => inWorld(pose, LOOSE[name]);
    const down = time < 2.6 ? world(props(time)) : own("leftHand");
    return { ...pose, leftFoot: left(time), rightFoot: right(time), leftHand: handOver(down, inWorld(pose, HOLDS_HEAD), head), rightHand: handOver(world(leans(time)), own("rightHand"), loose) };
  };
  make("wake-up-back", { part: "whole", seconds, next: "idle", travel }, travelling(seconds, travel, comesRound));

  // The same, but the world goes on turning: it staggers to one side and to the other, with the head in its hand, and shakes it.
  const [long, half] = [8.2, 0.15];
  const upright = 4.9;
  const feet = (m, ...steps) => track([upright, foot(step(m * 0.13, 0.37, 0, 0, m * 6))], ...steps.flatMap(([time, x, z]) => [[time, foot(step(x, z, 0, 0, m * 8))]]));
  const lifted = (at, times) => (time) => {
    const it = at(time);
    const lift = times.reduce((most, middle) => Math.max(most, 1 - ((time - middle) / half) ** 2), 0);
    return { ...it, at: add(it.at, [0, 0.05 * lift, 0]) };
  };
  const leftStep = lifted(feet(1, [5.05, 0.13, 0.37], [5.35, 0.36, 0.42], [6.55, 0.36, 0.42], [6.85, 0.13, 0.37]), [5.2, 6.7]);
  const rightStep = lifted(feet(-1, [5.5, -0.13, 0.37], [5.8, 0.08, 0.3], [6.1, 0.08, 0.3], [6.4, -0.13, 0.37]), [5.65, 6.25]);
  // To the left, down, leans ahead, to the side, and nods.
  const reels = keys([upright - 0.5, [0, 0, 0, 0, 0]], [5.25, [0.12, 0.03, 6, -7, 10]], [5.8, [0.2, 0.05, 12, -5, 16]], [6.2, [0.1, 0.04, 8, 5, 12]], [6.7, [0, 0.03, 8, 3, 16]], [7.4, [0, 0.02, 6, 0, 12]], [long, [0, 0, 0, 0, 0]]);
  const aches = keys([4.7, [0]], [5.3, [1]], [6.6, [1]], [7, [0]]);
  const shakes = keys([6.7, [0]], [6.95, [1]], [7.4, [1]], [7.8, [0]]);
  make("wake-up-dizzy", { part: "whole", seconds: long, next: "idle", travel, blend: 0.3 }, travelling(long, travel, (time) => {
    // Slower than those who are well.
    const pose = comesRound(Math.min(seconds, (time * seconds) / upright));
    const [x, down, lean, side, nod] = reels(time);
    pose.place = add(pose.place, [x, -down, 0]);
    pose.hips = add(pose.hips, [lean * 0.4, 0, side * 0.5]);
    pose.chest = add(pose.chest, [lean * 0.6, 0, side]);
    pose.head = add(pose.head, [nod, wave(time / 0.38) * 26 * shakes(time)[0], side]);
    if (time < upright) return pose;
    const wide = { at: [-0.42, 1.12, 0.12], fingers: [-0.7, -0.6, 0.3], palm: [0, -1, 0], elbow: [-1, 0, -0.5], fist: 10 };
    const [ache] = aches(time);
    return { ...pose, leftFoot: leftStep(time), rightFoot: rightStep(time), leftHand: handOver(inWorld(pose, LOOSE.leftHand), inWorld(pose, HOLDS_HEAD), ache), rightHand: handOver(inWorld(pose, LOOSE.rightHand), inWorld(pose, wide), ache) };
  }));
}
{
  // Pushes itself up on hands and knees, shakes its head, and puts one foot in front.
  const seconds = 4;
  const fours = { place: above([0, 0.45, -0.2]), hips: [76, 0, 0], spine: [6, 0, 0], chest: [2, 0, 0], neck: [6, 0, 0], head: [14, 0, 0] };
  const body = bodies(
    [0, ON_FRONT], [0.5, { ...ON_FRONT, neck: [-10, 10, 0], head: [-14, 16, 0] }], [1.3, fours], [2.3, { ...fours, neck: [10, 0, 0], head: [18, 0, 0] }],
    [2.9, { place: above([0, 0.5, -0.14]), hips: [34, 0, 0], spine: [14, 0, 0], chest: [10, 0, 0], neck: [-6, 0, 0], head: [-8, 0, 0] }], [seconds, standing(0)],
  );
  const knee = (m) => ({ at: [m * 0.14, 0.16, -0.62], turn: [100, m * 6], knee: [m * 0.1, -1, 0.5], toes: -40 });
  const left = track([0, { ...ON_FRONT.leftFoot }], [0.5, ON_FRONT.leftFoot], [1.2, knee(1)], [2.3, knee(1)], [2.55, { at: [0.15, 0.2, -0.2], turn: [30, 6], knee: [0.3, 0.3, 1], toes: 0 }], [2.8, foot(step(0.13, 0.08, 0, 0, 6))], [3.4, foot(step(0.13, 0.08, 0, 0, 6))], [3.6, foot(step(0.13, 0.02, 0.04, 4, 6))], [3.8, foot(step(0.13, -0.05, 0, 0, 6))]);
  const right = track([0, { ...ON_FRONT.rightFoot }], [0.6, ON_FRONT.rightFoot], [1.3, knee(-1)], [3, knee(-1)], [3.3, { at: [-0.14, 0.18, -0.3], turn: [40, -6], knee: [-0.1, 0, 1], toes: 0 }], [3.6, foot(step(-0.13, -0.05, 0, 0, -6))], [seconds, foot(step(-0.13, -0.05, 0, 0, -6))]);
  const hand = (m, lies) => track([0, lies], [0.55, onGround(m * 0.3, 0.42, 0.9)], [2.4, onGround(m * 0.26, 0.4, 0.9)]);
  const [leftHand, rightHand] = [hand(1, ON_FRONT.leftHand), hand(-1, ON_FRONT.rightHand)];
  const lets = keys([2.35, [0]], [2.95, [1]]);
  const pushesUp = (time) => {
    const pose = body(time);
    const [loose] = lets(time);
    const shakes = Math.max(0, 1 - Math.abs(time - 1.8) / 0.55);
    pose.head = pose.head.map((v, i) => v + (i === 1 ? wave(time / 0.45) * 16 * shakes : 0));
    return { ...pose, leftFoot: left(time), rightFoot: right(time), leftHand: handOver(world(leftHand(time)), inWorld(pose, LOOSE.leftHand), loose), rightHand: handOver(world(rightHand(time)), inWorld(pose, LOOSE.rightHand), loose) };
  };
  make("wake-up-front", { part: "whole", seconds, next: "idle" }, pushesUp);

  // Gets as far as hands and knees, and throws up at 2, 2.9 and 3.7 seconds. Then wipes the mouth and goes on.
  const [long, stays, goes] = [7.6, 1.3, 5.6];
  const clock = keys([0, [0]], [1.5, [stays]], [goes, [stays]], [long, [seconds]]);
  // Rounds the back, nods, and drops the hips back.
  const heaves = keys([1.4, [0, 0, 0]], [1.75, [-10, -30, 0]], [2, [20, 26, 0.05]], [2.3, [14, 18, 0.03]], [2.65, [-8, -22, 0]], [2.9, [22, 30, 0.06]], [3.25, [12, 16, 0.02]], [3.5, [-4, -10, 0]], [3.7, [16, 24, 0.04]], [4.1, [4, 12, 0]], [4.6, [-4, -14, -0.02]], [5.2, [-4, -16, -0.02]], [goes, [0, 0, 0]]);
  const wipes = keys([4, [0]], [4.45, [1]], [5.05, [1]], [5.45, [0]]);
  const strokes = keys([4.45, [0]], [4.75, [1]], [4.9, [0.2]], [5.05, [1]]);
  make("wake-up-vomit", { part: "whole", seconds: long, next: "idle", blend: 0.3, gun: [[0, "right"], [3.9, "side"], [goes, "right"]] }, (time) => {
    const at = clock(time)[0];
    const pose = pushesUp(at);
    const [round, nod, back] = heaves(time);
    pose.place = add(pose.place, [0, 0, -back]);
    pose.spine = add(pose.spine, [round * 0.6, 0, 0]);
    pose.chest = add(pose.chest, [round * 0.4, 0, 0]);
    pose.neck = add(pose.neck, [nod * 0.4, 0, 0]);
    pose.head = add(pose.head, [nod * 0.6, 0, 0]);
    // With the back of the hand, from one side to the other.
    const [across] = strokes(time);
    const mouth = { at: [-0.16 + across * 0.1, 1.46, 0.16], fingers: [0.9, 0.35, 0.1], palm: [0, 0.3, 1], elbow: [-1, -0.3, 0], fist: 40 };
    return { ...pose, rightHand: handOver(pose.rightHand, inWorld(pose, mouth), wipes(time)[0]) };
  });
}
