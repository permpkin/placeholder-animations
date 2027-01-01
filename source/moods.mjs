// Laughing, wonder, and what goes wrong. Those who crouch laugh with the same hands and head.
import { CROUCHED } from "./basics.mjs";
import { above, add, keys, make, step, track, wave } from "./rig.mjs";
import { lit } from "./torch.mjs";
import { gunUntil, handAt, LOOSE, trunk } from "./together.mjs";

/** The gun in one hand, out of the way. */
const LOWERED = { at: [-0.24, 1.08, 0.02], along: [0.1, -0.85, 0.5], elbow: [-0.7, -1, -0.8] };
/** The same on one knee, where the barrel would be in the ground, and the hand that gets the gun back there. */
const RAISED = { at: [-0.22, 1.14, 0.14], along: [0.35, -0.35, 0.85], elbow: [-0.7, -1, -0.5] };
const TAKES = { at: [-0.24, 1.12, 0.2], fingers: [0.2, -0.1, 1], palm: [1, 0, 0], elbow: [-0.7, -1, -0.5], fist: 40 };
const on = (m) => ({ ...step(m * 0.13, -0.05, 0, 0, m * 6), knee: [0, 0, 1] });
const TRUNK = ["hips", "spine", "chest", "neck", "head"];
/** What each mood of the body begins from: how it stands, and how much of the leaning is left to the hips. */
const STANCES = {
  "": { next: "idle", bends: 1, base: { place: above([0, 0.84, 0]), leftFoot: on(1), rightFoot: on(-1) } },
  "-crouching": { next: "crouch-idle", bends: 0.35, base: Object.fromEntries(["place", ...TRUNK, "leftFoot", "rightFoot"].map((name) => [name, CROUCHED[name]])) },
};
/** Adds a trunk, a place and jolts to one of them. */
function leaning({ base, bends }, [pitch, up, nod, look, side], place = [0, 0, 0]) {
  const pose = { ...base, place: add(base.place, place) };
  const bent = trunk([pitch * bends, up, nod, look, side]);
  for (const name of TRUNK) pose[name] = add(base[name] ?? [0, 0, 0], bent[name]);
  return pose;
}
const shrugged = (by) => ({ leftShoulder: [0, 0, by], rightShoulder: [0, 0, -by] });

/** A hand flat on the belly. */
const belly = (m) => ({ at: [m * 0.1, 1.12, 0.2], fingers: [-m, -0.1, 0.1], palm: [0, 0, -1], elbow: [m, -0.5, 0], fist: 15 });
/** Laughs a second. */
const HA = 4.5;

for (const [suffix, stance] of Object.entries(STANCES)) {
  const isLow = suffix !== "";
  {
    // It bursts out with the head back, folds over with two slaps on the thigh, comes up for air, and wipes an eye.
    const seconds = 5.4;
    const strong = keys([0.15, [0]], [0.45, [1]], [1.7, [1]], [2, [1.2]], [3.1, [0.9]], [3.6, [0.4]], [4.4, [0.3]], [4.9, [0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.2, [4, 6, 10, 0, 0]], [0.5, [-5, -8, -20, 6, 0]], [1.5, [-5, -9, -24, -8, 0]], [2.05, [26, 14, 10, 0, 0]], [3, [28, 15, 14, 8, 0]], [3.5, [2, 2, -10, 0, 0]], [4.1, [2, 4, 10, 12, 4]], [4.5, [1, 3, 6, -14, 0]], [4.8, [0, 2, 4, 10, 0]], [seconds, [0, 1, 0, 0, 0]]);
    const dips = keys([1.6, [0]], [2.05, [1]], [3, [1]], [3.5, [0]]);
    const thigh = isLow ? { in: "world", at: [0.03, 0.62, 0.22], fingers: [0.75, -0.2, 0.6], palm: [0, -1, 0.1], elbow: [-1, 0.1, 0], fist: 5 } : { in: "world", at: [-0.17, 0.78, 0.13], fingers: [0.25, -0.75, 0.6], palm: [0.1, -0.5, -0.9], elbow: [-1, 0.2, -0.3], fist: 5 };
    const lifted = { ...thigh, at: add(thigh.at, [-0.08, 0.16, 0.08]) };
    const slaps = [2.25, 2.7].flatMap((time) => [[time - 0.17, lifted], [time, thigh], [time + 0.08, thigh]]);
    const eye = { at: [0.12, 1.5, 0.19], fingers: [-0.75, 0.65, -0.05], palm: [-0.2, -0.2, -1], elbow: [0.9, -0.6, 0.1], fist: 45 };
    const left = [[0, LOOSE.leftHand], [0.2, LOOSE.leftHand], [0.65, belly(1)], [3.4, belly(1)], [3.85, eye], [4.05, { ...eye, at: add(eye.at, [0.05, 0.01, -0.01]) }], [4.25, eye], [4.4, eye], [4.95, LOOSE.leftHand]];
    const right = [[0, LOOSE.rightHand], [1.6, LOOSE.rightHand], ...slaps, [3.05, thigh], [3.6, LOOSE.rightHand], ...(isLow ? [[4.7, LOOSE.rightHand], [5.1, TAKES]] : [])];
    make(`laugh${suffix}`, { part: "whole", seconds, next: stance.next, blend: 0.25, gun: gunUntil(seconds) }, (time) => {
      const ha = strong(time)[0] * wave(time * HA);
      const pose = leaning(stance, add(moves(time), [0, ha * 1.8, ha * 2.2, 0, 0]), [0, ha * 0.005 - dips(time)[0] * (isLow ? 0.01 : 0.05), isLow ? 0 : -dips(time)[0] * 0.08]);
      return { ...pose, ...shrugged(ha * 3), leftHand: handAt(pose, time, ...left), rightHand: handAt(pose, time, ...right) };
    });
  }
  {
    // A fist before the mouth, and shoulders that shake more and more. It gets out at 1.7 seconds, and again when all seems to be under control.
    const seconds = 5.8;
    const mouth = { at: [0.12, 1.42, 0.175], fingers: [-0.75, 0.6, 0.1], palm: [-0.4, -0.3, -0.85], elbow: [0.8, -1, 0], fist: 65 };
    const strong = keys([0.3, [0]], [0.8, [0.35]], [1.6, [1]], [1.75, [1.8]], [2.3, [0.5]], [2.8, [0.1]], [3.6, [0.35]], [3.9, [1.5]], [4.5, [0.4]], [5.1, [0]]);
    const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [2, 5, 12, -10, 0]], [1.1, [3, 7, 18, -46, 0]], [1.6, [2, 6, 12, -50, 0]], [1.75, [9, 13, 24, -44, 0]], [2.1, [8, 12, 22, -40, 0]], [2.7, [-3, -5, -8, 0, 0]], [3.5, [-3, -5, -6, 4, 0]], [3.9, [8, 12, 24, 40, 0]], [4.4, [6, 9, 20, 44, 0]], [4.75, [2, 3, 8, -8, 0]], [5, [0, 2, 6, 10, 0]], [5.2, [0, 1, 3, -6, 0]], [seconds, [0, 1, 0, 0, 0]]);
    const stiff = { ...LOOSE.leftHand, at: [0.29, 0.95, 0.01], fist: 70 };
    const left = [[0, LOOSE.leftHand], [0.15, LOOSE.leftHand], [0.55, mouth], [2.2, mouth], [2.7, stiff], [3.5, stiff], [3.85, mouth], [4.7, mouth], [5.3, LOOSE.leftHand]];
    make(`hold-laugh${suffix}`, { part: "whole", seconds, next: stance.next, blend: 0.25 }, (time) => {
      const [by] = strong(time);
      const ha = by * (wave(time * 6) * 0.7 + wave(time * 3, 0.2) * 0.3);
      const pose = leaning(stance, add(moves(time), [0, ha * 1.4, ha * 1.2, 0, 0]), [0, ha * 0.004, 0]);
      return { ...pose, ...shrugged(by * 4 + ha * 4), gun: isLow ? RAISED : LOWERED, leftHand: handAt(pose, time, ...left) };
    });
  }
}
{
  // Looks twice, and then the arm goes out and stays there, with a jab for each laugh.
  const seconds = 4.6;
  const strong = keys([0.4, [0]], [0.75, [1]], [3.6, [1]], [4.2, [0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.25, [2, 3, 6, 0, 0]], [0.5, [3, 4, -4, 0, 0]], [0.9, [-5, -8, -18, 4, 0]], [1.7, [-5, -8, -20, -4, 0]], [2.3, [15, 10, -8, 0, 0]], [3, [16, 10, -10, 4, 0]], [3.5, [-3, -4, -14, 0, 0]], [4, [2, 3, 6, 16, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const drawn = { at: [0.22, 1.36, 0.24], fingers: [0, 0.3, 1], palm: [-0.6, -0.8, 0], elbow: [0.8, -1, 0], fist: "point" };
  const out = { at: [0.2, 1.42, 0.41], fingers: [0.03, 0.05, 1], palm: [-0.6, -0.8, 0], elbow: [0.8, -1, 0], fist: "point" };
  const left = [[0, LOOSE.leftHand], [0.25, LOOSE.leftHand], [0.55, drawn], [0.72, out], [3.5, out], [4.2, LOOSE.leftHand]];
  const right = [[0, LOOSE.rightHand], [0.6, LOOSE.rightHand], [1.1, belly(-1)], [3.6, belly(-1)], [4.2, LOOSE.rightHand]];
  make("laugh-and-point", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const ha = strong(time)[0] * wave(time * HA);
    const pose = leaning(STANCES[""], add(moves(time), [0, ha * 1.6, ha * 2, 0, 0]), [0, ha * 0.005, 0]);
    const leftHand = handAt(pose, time, ...left);
    return { ...pose, ...shrugged(ha * 3), leftHand: { ...leftHand, at: add(leftHand.at, [0, ha * 0.018, 0]) }, rightHand: handAt(pose, time, ...right) };
  });
}
{
  // The toe scuffs the ground at 0.75 seconds. Then a hand on the hip, a long breath out, and a shake of the head.
  const seconds = 3.8;
  const home = on(-1);
  const at = (x, lift, z, pitch) => ({ ...step(x, z, lift, pitch, -6), knee: [0, 0, 1] });
  const right = track([0, home], [0.2, home], [0.5, at(-0.13, 0.2, -0.42, 55)], [0.62, at(-0.12, 0.09, -0.2, 30)], [0.75, at(-0.11, 0.015, 0.08, 6)], [0.95, at(-0.08, 0.27, 0.46, -18)], [1.1, at(-0.09, 0.22, 0.42, -8)], [1.4, at(-0.14, 0, 0.08, 0)], [3.1, at(-0.14, 0, 0.08, 0)], [3.25, at(-0.13, 0.04, 0, 6)], [3.4, home]);
  const place = keys([0, [0, 0, 0]], [0.45, [0.07, -0.03, 0.03]], [0.75, [0.08, -0.025, 0]], [0.95, [0.08, -0.01, -0.04]], [1.45, [0.01, -0.03, 0.01]], [1.9, [0.04, -0.01, 0]], [2.6, [0.04, -0.03, 0]], [seconds, [0, 0, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.45, [10, 9, 16, 0, 0]], [0.75, [4, 8, 16, 0, 0]], [0.95, [-9, 2, 14, 0, 0]], [1.45, [6, 6, 10, 0, 0]], [1.8, [-2, -4, -16, 0, 0]], [2.3, [3, 8, 16, 0, 0]], [2.55, [3, 8, 16, 24, 0]], [2.8, [3, 8, 16, -24, 0]], [3.05, [2, 6, 12, 18, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const back = { at: [0.36, 1.05, -0.2], fingers: [0.2, -1, -0.1], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 78 };
  const ahead = { at: [0.27, 1.04, 0.24], fingers: [-0.1, -0.5, 0.8], palm: [-1, 0, 0], elbow: [0.7, -0.4, -1], fist: 78 };
  const hip = { at: [0.25, 1.0, 0], fingers: [-0.5, -0.5, 0.6], palm: [-0.8, -0.2, -0.3], elbow: [1, 0, -0.5], fist: 25 };
  const left = [[0, LOOSE.leftHand], [0.45, ahead], [0.9, back], [1.4, ahead], [1.85, hip], [3.1, hip], [3.6, LOOSE.leftHand]];
  make("kick-ground", { part: "whole", seconds, next: "idle", blend: 0.2 }, (time) => {
    const pose = { ...leaning(STANCES[""], moves(time), place(time)), rightFoot: right(time) };
    return { ...pose, gun: LOWERED, leftHand: handAt(pose, time, ...left) };
  });
}
{
  // A hand over the eyes, to one side and then to the other. In between it follows something that flies from right to left.
  const seconds = 8.6;
  const turns = [[1.6, 30], [4.6, -35], [7.3, 0]];
  const facing = keys([0, [0]], ...turns.flatMap(([begins, to], i) => [[begins, [turns[i - 1]?.[1] ?? 0]], [begins + 0.8, [to]]]));
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.8, [-3, -5, -26, 0, 0]], [1.6, [-4, -6, -34, 14, 0]], [2.6, [-5, -8, -42, 22, 4]], [3.4, [-4, -7, -36, 34, 0]], [4.2, [-5, -8, -44, 0, 0]], [5.4, [-4, -6, -30, -36, 0]], [6.8, [-5, -8, -42, 30, 0]], [7.4, [-2, -3, -14, 20, 0]], [8, [1, 2, 6, 0, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const brow = { at: [0.2, 1.56, 0.14], fingers: [-0.8, 0.55, 0.1], palm: [-0.2, -0.75, -0.5], elbow: [1, -0.25, 0.1], fist: "flat" };
  const left = [[0, LOOSE.leftHand], [1, LOOSE.leftHand], [1.6, brow], [3.6, brow], [4.2, LOOSE.leftHand], [4.9, LOOSE.leftHand], [5.4, brow], [6.9, brow], [7.6, LOOSE.leftHand]];
  /** Each foot goes around by itself, the one on that side first. */
  const foot = (m) => {
    const moments = turns.flatMap(([begins, to], i) => {
      const from = turns[i - 1]?.[1] ?? 0;
      const starts = begins + (Math.sign(to - from) === m ? 0.05 : 0.42);
      return [[starts, [from, 0]], [starts + 0.17, [(from + to) / 2, 0.05]], [starts + 0.34, [to, 0]]];
    });
    const goes = keys([0, [0, 0]], ...moments);
    return (time) => {
      const [degrees, lift] = goes(time);
      const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
      const [x, z] = [m * 0.13, -0.05];
      return { ...step(x * cos + z * sin, z * cos - x * sin, lift, 0, degrees + m * 6), knee: [sin, 0, cos] };
    };
  };
  const [leftFoot, rightFoot] = [foot(1), foot(-1)];
  make("look-at-sky", { part: "whole", seconds, next: "idle", blend: 0.35 }, (time) => {
    const pose = { ...leaning(STANCES[""], moves(time), [0, 0, 0.02]), facing: facing(time)[0], leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    return { ...pose, gun: LOWERED, leftHand: handAt(pose, time, ...left) };
  });
}
{
  // It doesn't go on, not after a slap either. So it looks into the glass, and that is when it does, at 2.9 seconds. It is held as in torch.mjs.
  const seconds = 6;
  const flash = 2.9;
  const belt = { at: [0.23, 0.98, 0.08], fingers: [-0.3, -0.9, 0], palm: [-0.8, 0, -0.4], elbow: [0.9, -0.1, -0.9], fist: 55 };
  const out = lit([0.2, 1.26, 0.3], [-0.1, -0.1, 1]);
  const shaken = { ...out, at: add(out.at, [0.01, -0.05, 0.02]) };
  const into = lit([0.12, 1.33, 0.32], [-0.15, 0.85, -0.95], [0.9, -0.8, 0], [0, 0.65, 0.75]);
  const away = lit([0.42, 1.12, 0.2], [0.5, -0.8, 0.5], [0.9, -0.4, -0.7]);
  const left = [[0, LOOSE.leftHand], [0.4, belt], [0.55, belt], [1, out], [1.45, out], [1.55, shaken], [1.65, out], [1.75, shaken], [1.85, out], [2.35, into], [flash, into], [flash + 0.22, away], [4.6, away], [5.2, belt], [5.4, belt], [5.8, LOOSE.leftHand]];
  // The other hand slaps it, and is before the eyes later.
  const slap = { at: [-0.02, 1.25, 0.33], fingers: [0.6, 0.5, 0.6], palm: [0.9, -0.2, -0.2], elbow: [-0.9, -0.8, 0], fist: 5 };
  const ready = { ...slap, at: [-0.14, 1.25, 0.28] };
  const shields = { at: [-0.12, 1.55, 0.2], fingers: [0.75, 0.65, 0], palm: [0.1, 0.1, 1], elbow: [-1, -0.3, 0.3], fist: "open" };
  const rubs = (m) => ({ at: [-0.09 + m * 0.02, 1.5 + m * 0.005, 0.185], fingers: [0.75, 0.65, 0], palm: [0.1, -0.1, -1], elbow: [-0.9, -0.6, 0.2], fist: 55 });
  const right = [[0, LOOSE.rightHand], [1.05, LOOSE.rightHand], [1.4, ready], [1.55, slap], [1.65, ready], [1.75, slap], [1.9, ready], [2.3, LOOSE.rightHand], [flash + 0.05, LOOSE.rightHand], [flash + 0.3, shields], [3.7, shields], ...Array.from({ length: 6 }, (_, i) => [3.95 + i * 0.13, rubs(i % 2 ? 1 : -1)]), [5.1, LOOSE.rightHand]];
  const place = keys([0, [0, 0, 0]], [2.35, [0, -0.01, 0.01]], [flash + 0.05, [0, -0.01, 0.01]], [flash + 0.35, [-0.02, -0.05, -0.13]], [3.8, [-0.01, -0.03, -0.1]], [4.7, [0, -0.02, -0.08]], [5.5, [0, 0, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.45, [2, 4, 14, 20, 0]], [1, [1, 3, 10, 0, 0]], [1.45, [2, 5, 16, 4, 0]], [1.9, [2, 6, 16, 4, 0]], [2.4, [4, 9, 18, 0, 5]], [flash + 0.04, [5, 10, 20, 0, 6]], [flash + 0.25, [-9, -10, -20, -40, 0]], [3.4, [-5, -4, 0, -38, 0]], [3.9, [3, 6, 14, -6, 0]], [4.7, [3, 6, 12, 0, 0]], [4.9, [2, 3, 2, 16, 0]], [5.1, [2, 3, 2, -16, 0]], [5.3, [2, 3, 4, 12, 0]], [5.5, [1, 2, 6, 8, 0]], [seconds, [0, 1, 0, 0, 0]]);
  const rightFoot = track([0, on(-1)], [flash + 0.06, on(-1)], [flash + 0.17, { ...step(-0.15, -0.2, 0.06, 0, -12), knee: [0, 0, 1] }], [flash + 0.3, { ...step(-0.17, -0.34, 0, 0, -18), knee: [0, 0, 1] }], [5.1, { ...step(-0.17, -0.34, 0, 0, -18), knee: [0, 0, 1] }], [5.27, { ...step(-0.15, -0.2, 0.05, 8, -12), knee: [0, 0, 1] }], [5.42, on(-1)]);
  make("torch-blind-self", { part: "whole", seconds, next: "idle", blend: 0.25, gun: gunUntil(seconds) }, (time) => {
    const pose = { ...leaning(STANCES[""], moves(time), place(time)), rightFoot: rightFoot(time) };
    return { ...pose, leftHand: handAt(pose, time, ...left), rightHand: handAt(pose, time, ...right) };
  });
}
{
  // Waits below somebody who climbs up on something high: looks up there with a hand over the eyes, shifts from one leg to the other, and has a look around.
  const seconds = 10;
  const moves = keys([0, [-2, -3, -20, 0, 0]], [1.6, [-3, -4, -26, 8, 0]], [2.6, [-4, -6, -36, 0, 3]], [4.4, [-4, -6, -38, -8, 3]], [5.1, [0, 1, 2, -44, 0]], [6.2, [0, 1, 0, -50, 0]], [6.9, [1, 3, 10, 6, -3]], [7.6, [1, 3, 8, 34, -3]], [8.4, [-2, -3, -18, 6, -2]], [seconds, [-2, -3, -20, 0, 0]]);
  const shifts = keys([0, [0]], [1.4, [0]], [2.3, [1]], [5.4, [1]], [6.6, [-1]], [8.8, [-1]], [seconds, [0]]);
  const brow = { at: [0.18, 1.57, 0.15], fingers: [-0.8, 0.5, 0.1], palm: [-0.2, -0.8, -0.4], elbow: [1, -0.25, 0.1], fist: "flat" };
  const hip = { at: [0.25, 1.0, 0.0], fingers: [-0.5, -0.5, 0.7], palm: [-0.8, 0, -0.4], elbow: [1, 0, -0.6], fist: 40 };
  const left = [[0, LOOSE.leftHand], [1.7, LOOSE.leftHand], [2.4, brow], [4.4, brow], [5.2, LOOSE.leftHand], [6.3, LOOSE.leftHand], [7, hip], [8.8, hip], [9.6, LOOSE.leftHand]];
  make("wait-looking-up", { part: "whole", seconds, repeats: true, blend: 0.4 }, (time) => {
    const [side] = shifts(time);
    const pose = leaning(STANCES[""], moves(time), [side * 0.045, -Math.abs(side) * 0.012, 0]);
    return { ...pose, hips: add(pose.hips, [0, 0, side * 3]), chest: add(pose.chest, [-wave(time / 2.5), 0, -side * 2]), gun: LOWERED, leftHand: handAt(pose, time, ...left) };
  });
}
