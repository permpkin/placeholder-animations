// On a horse. Where the horse is, is in src/things.ts. Whoever rides stays in place, and what is passed comes along.
import { LOOPS, PATHS } from "../src/things.ts";
import { animations, keys, make, travelling, wave, world } from "./rig.mjs";
import { acting, footOn, landing, LOOSE, moved, ON_BACK, pointAlong, seenIn, tucked } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const loop = (seconds) => ({ part: "whole", seconds, repeats: true, blend: 0.3, gun: NO_GUN });
const once = (seconds, next, more) => ({ part: "whole", seconds, next, blend: 0.2, gun: NO_GUN, ...more });

/** Metres from the ground to the hips of whoever sits in the saddle. */
const SEAT = 1.61;
const stirrup = (m) => ({ at: [m * 0.36, 0.95, 0.08], turn: [-6, m * 18], knee: [m * 0.7, 0.1, 1] });
/** A hand with a rein, `low` and `ahead` for a horse that wants more of it. */
const rein = (m, ahead = 0, up = 0) => ({ at: [m * 0.07, 1.04 + up, 0.27 + ahead], fingers: [-m * 0.35, 0.1, 1], palm: [-m, 0, 0.2], elbow: [m * 0.7, -1, -0.5], fist: 62 });
/** Hips on the saddle, or `up` above it. */
const saddle = (path, up = () => 0) => (time) => pointAlong(path, time, [0, SEAT + up(time), -0.02]);
const inStirrups = (path) => ({ leftFoot: [[0, footOn(path, stirrup(1))]], rightFoot: [[0, footOn(path, stirrup(-1))]] });
const reins = (list) => ({ leftHand: list.map(([time, ...how]) => [time, rein(1, ...how)]), rightHand: list.map(([time, ...how]) => [time, rein(-1, ...how)]) });

// At a walk the hips roll with the horse, and at a gallop they stay above the saddle.
const walks = (time) => { const t = time / LOOPS.trot; return [3 + wave(2 * t) * 2.5, 2 - wave(2 * t + 0.1) * 1.5, -5 - wave(2 * t + 0.2) * 3, wave(t) * 5, wave(t) * 3]; };
const runs = (time) => { const t = time / LOOPS.gallop; return [34 + wave(t + 0.1) * 5, 9, -26 - wave(t + 0.2) * 5, 0, 0]; };
const above = (time) => 0.09 + wave(time / LOOPS.gallop + 0.5) * 0.045;
const pumps = (time) => 0.07 + wave(time / LOOPS.gallop + 0.2) * 0.05;
const RUN_REIN = [pumps(0), 0.02];

{
  const path = PATHS["horse-ride"].horse;
  const nods = (m) => [[0, (time) => rein(m, wave((2 * time) / LOOPS.trot) * 0.018)]];
  make("horse-ride", loop(LOOPS.trot), acting({ place: saddle(path), moves: walks, ...inStirrups(path), leftHand: nods(1), rightHand: nods(-1) }));
}
{
  const path = PATHS["horse-gallop"].horse;
  const nods = (m) => [[0, (time) => rein(m, pumps(time), 0.02)]];
  make("horse-gallop", loop(LOOPS.gallop), acting({ place: saddle(path, above), moves: runs, ...inStirrups(path), leftHand: nods(1), rightHand: nods(-1) }));
}
const values = (...all) => { const at = keys(...all.map(([time, v]) => [time, [v]])); return (time) => at(time)[0]; };
{
  // A kick with both heels at 0.2 seconds, and it is off. The body is late, and then catches up.
  const seconds = 1.8;
  const path = PATHS["horse-speed-up"].horse;
  const heels = (m) => footOn(path, { ...stirrup(m), at: [m * 0.45, 0.98, 0], turn: [6, m * 30] });
  const kicked = (m) => footOn(path, { ...stirrup(m), at: [m * 0.31, 0.96, -0.08], turn: [12, m * 24] });
  const foot = (m) => [[0, footOn(path, stirrup(m))], [0.12, heels(m)], [0.22, kicked(m)], [0.45, footOn(path, stirrup(m))]];
  make("horse-speed-up", once(seconds, "horse-gallop"), acting({
    place: saddle(path, values([0, 0], [0.5, 0], [0.85, 0.05], [1.2, 0.05], [seconds, above(0)])),
    moves: [[0, walks(0)], [0.12, [-2, 0, -4, 0, 0]], [0.25, [8, 4, -10, 0, 0]], [0.5, [-7, 4, 6, 0, 0]], [0.85, [22, 9, -14, 0, 0]], [1.15, [26, 9, -24, 0, 0]], [1.45, [34, 9, -22, 0, 0]], [seconds, runs(0)]],
    leftFoot: foot(1), rightFoot: foot(-1), ...reins([[0], [0.15, -0.04, 0.05], [0.28, 0.05, 0.02], [0.5, 0.1, 0.02], [0.85, 0.05], [1.15, 0.12, 0.02], [seconds, ...RUN_REIN]]),
  }));
}
{
  // Leans back against the reins until it stands on its hind legs for a moment, and pats its neck.
  const seconds = 2;
  const path = PATHS["horse-slow-down"].horse;
  const ahead = (m) => footOn(path, { ...stirrup(m), at: [m * 0.38, 0.93, 0.2], turn: [-16, m * 18] });
  const foot = (m) => [[0, footOn(path, stirrup(m))], [0.45, ahead(m)], [1.1, ahead(m)], [1.6, footOn(path, stirrup(m))]];
  const neck = (up) => world({ at: [-0.13, 1.88 + up, 0.44], fingers: [0.1, -0.1, 1], palm: [0.6, -0.8, 0], elbow: [-1, -0.5, -0.4], fist: 8 });
  make("horse-slow-down", once(seconds, "horse-ride"), acting({
    place: saddle(path, values([0, above(0)], [0.3, 0.01], [0.6, 0], [seconds, 0])),
    moves: [[0, runs(0)], [0.25, [6, 4, -8, 0, 0]], [0.6, [-16, 2, 14, 0, 0]], [0.95, [-6, 3, 4, 0, 0]], [1.3, [14, 8, 4, -8, 0]], [1.6, [14, 8, 4, -8, 0]], [seconds, walks(0)]],
    leftFoot: foot(1), rightFoot: foot(-1),
    leftHand: [[0, rein(1, ...RUN_REIN)], [0.25, rein(1, -0.02, 0.08)], [0.6, rein(1, -0.12, 0.12)], [1, rein(1, -0.06, 0.04)], [seconds, rein(1)]],
    rightHand: [[0, rein(-1, ...RUN_REIN)], [0.25, rein(-1, -0.02, 0.08)], [0.6, rein(-1, -0.12, 0.12)], [0.95, rein(-1, -0.06, 0.04)], [1.2, neck(0.08)], [1.3, neck(0)], [1.4, neck(0.08)], [1.5, neck(0)], [seconds, rein(-1)]],
  }));
}
{
  // Over a log: stands in the stirrups with the hands along the neck, and is thrown forwards when it lands.
  const seconds = 1.9;
  const path = PATHS["horse-jump"].horse;
  make("horse-jump", once(seconds, "horse-gallop"), acting({
    place: saddle(path, values([0, above(0)], [0.3, 0.02], [0.55, 0.12], [0.8, 0.17], [1.1, 0.14], [1.42, 0.16], [1.6, 0.01], [seconds, above(0)])),
    moves: [[0, runs(0)], [0.3, [20, 8, -18, 0, 0]], [0.55, [40, 10, -34, 0, 0]], [0.8, [48, 12, -38, 0, 0]], [1.05, [38, 10, -20, 0, 0]], [1.3, [14, 8, -2, 0, 0]], [1.45, [10, 8, 2, 0, 0]], [1.62, [36, 13, -14, 0, 0]], [seconds, runs(0)]],
    ...inStirrups(path), ...reins([[0, ...RUN_REIN], [0.3, 0], [0.6, 0.14], [0.9, 0.16], [1.35, 0.1, 0.03], [1.6, 0.02, 0.04], [seconds, ...RUN_REIN]]),
  }));
}

// -- Off it -------------------------------------------------------------------

const flung = (m, up, ahead) => ({ at: [m * 0.42, 1.42 + up, ahead], fingers: [m * 0.7, up * 2, 0.6], palm: [0, -0.7, 0.7], elbow: [m, -0.3, -0.3], fist: 5 });
/** The last that moves is the head: it rolls to one side and back. */
const stirs = (poseAt, from) => {
  const rolls = keys([from, [0]], [from + 0.5, [-34]], [from + 0.8, [-30]], [from + 1.3, [0]]);
  return (time) => { const pose = poseAt(time); return time <= from ? pose : { ...pose, head: [pose.head[0], pose.head[1] + rolls(time)[0], pose.head[2]] }; };
};
{
  // The horse is hit at a gallop and goes down on its knees. The rider goes on over its neck, turns over in the air, and lands on the back at 1.2 seconds.
  const [seconds, lands] = [3.4, 1.2];
  const path = PATHS["horse-shot-fall"].horse;
  const travel = [0.55, 4.3];
  const lies = moved(ON_BACK, [travel[0], 0, travel[1]]);
  const sits = saddle(path, above);
  const foot = (m) => [[0, footOn(path, stirrup(m))], [0.4, footOn(path, stirrup(m))], [0.62, tucked(m, [m * 0.24, 0.2, -0.24], 40)], [0.85, tucked(m, [m * 0.18, 0.42, m * 0.08], 20)], [1.08, tucked(m, [m * 0.2, 0.3, 0.2 - m * 0.06], 10)], [lands + 0.05, tucked(m, [m * 0.18, 0.2, 0.2], 0)]];
  const falls = acting({
    place: [[0, sits(0)], [0.1, sits(0.1)], [0.2, sits(0.2)], [0.4, [0, 1.52, 0.98]], [0.6, [0.12, 1.62, 1.8]], [0.8, [0.3, 1.4, 2.6]], [1, [0.44, 0.88, 3.35]], [lands, [0.52, 0.28, 3.95]], [1.35, [0.55, 0.24, 4.2]], [1.55, [0.55, 0.15, 4.36]], [seconds, [0.55, 0.14, 4.4]]],
    moves: [[0, runs(0)], [0.2, [28, 10, -22, 0, 0]], [0.4, [58, 14, -30, 0, 0]], [0.6, [108, 14, -20, 0, 0]], [0.8, [165, 20, 20, 0, 0]], [1, [222, 26, 34, 0, 0]], [lands, [262, 12, 24, 0, 0]], [1.35, [272, 2, 8, 0, 0]], [seconds, [272, 1, 3, 0, 0]]],
    leftFoot: foot(1), rightFoot: foot(-1),
    leftHand: [[0, rein(1, ...RUN_REIN)], [0.35, rein(1, 0.14, 0.05)], [0.55, flung(1, 0.35, 0.2)], [0.85, flung(1, 0.2, 0.25)], [1.1, flung(1, 0, 0.2)]],
    rightHand: [[0, rein(-1, ...RUN_REIN)], [0.35, rein(-1, 0.14, 0.05)], [0.58, flung(-1, 0.25, 0.25)], [0.85, flung(-1, 0.4, 0.1)], [1.1, flung(-1, 0, 0.1)]],
  });
  make("horse-shot-fall", once(seconds, "lying-on-back", { travel }), travelling(seconds, travel, stirs(landing(falls, lands + 0.05, 1.7, lies, 360), 1.9)));
}
{
  // It rears, higher than the reins can hold. The rider slides off backwards and lands on the back at 1.55 seconds.
  const [seconds, lands] = [3.4, 1.55];
  const path = PATHS["horse-rear-fall"].horse;
  const travel = [0, -2.2];
  const lies = moved(ON_BACK, [travel[0], 0, travel[1]]);
  const sits = saddle(path);
  const air = (m, y, z, pitch) => ({ at: [m * 0.24, y, z], turn: [pitch, m * 16], knee: [m * 0.3, 1, 0.4], toes: 0 });
  const falls = acting({
    place: [[0, sits(0)], [0.3, sits(0.3)], [0.5, sits(0.5)], [0.7, sits(0.7)], [0.85, sits(0.85)], [1, sits(1)], [1.12, [0, 1.5, -1.52]], [1.3, [0, 1.12, -1.9]], [lands, [0, 0.24, -2.1]], [lands + 0.12, [0, 0.24, -2.12]], [lands + 0.35, [0, 0.14, -2.1]], [seconds, [0, 0.14, -2.1]]],
    moves: [[0, walks(0)], [0.3, [10, 6, -10, 0, 0]], [0.6, [12, 10, -16, 0, 0]], [0.85, [6, 14, -14, 0, 0]], [1.05, [-14, 12, 6, 0, 0]], [1.3, [-56, 10, 26, 0, 0]], [lands, [-86, 6, 24, 0, 0]], [lands + 0.35, [-88, 1, 3, 0, 0]], [seconds, [-88, 1, 3, 0, 0]]],
    leftFoot: [[0, footOn(path, stirrup(1))], [1, footOn(path, stirrup(1))], [1.3, air(1, 1.35, -1.28, -60)], [lands, air(1, 0.78, -1.44, -80)]],
    rightFoot: [[0, footOn(path, stirrup(-1))], [1.05, footOn(path, stirrup(-1))], [1.32, air(-1, 1.15, -1.25, -40)], [lands + 0.03, air(-1, 0.62, -1.44, -70)]],
    leftHand: [[0, rein(1)], [0.6, rein(1, 0.1)], [1, rein(1, 0.12, 0.08)], [1.2, flung(1, 0.35, 0.3)], [1.4, flung(1, 0.1, 0.3)], [lands + 0.05, flung(1, 0, 0)]],
    rightHand: [[0, rein(-1)], [0.6, rein(-1, 0.1)], [1.05, rein(-1, 0.14, 0.1)], [1.25, flung(-1, 0.3, 0.35)], [1.42, flung(-1, 0.25, 0.2)], [lands + 0.05, flung(-1, 0, 0)]],
  });
  make("horse-rear-fall", once(seconds, "lying-on-back", { travel }), travelling(seconds, travel, stirs(landing(falls, lands + 0.05, lands + 0.5, lies), 2.1)));
}
{
  // Gets up as after a blow, holds the small of the back, and knocks the dust off a thigh.
  const wakes = animations["wake-up-back"];
  const seconds = wakes.seconds + 3;
  const { travel } = wakes;
  const wakesUp = seenIn("wake-up-back");
  const small = { at: [-0.13, 1.03, -0.2], fingers: [0.8, -0.5, 0], palm: [0, 0, 1], elbow: [-1, 0, -0.5], fist: 10 };
  const thigh = (up, out) => ({ at: [0.2 + out, 0.86 + up, 0.12], fingers: [0, -0.9, 0.4], palm: [-0.8, 0, -0.6], elbow: [1, 0, -0.6], fist: 5 });
  const stands = wakesUp(wakes.seconds);
  const [x, z] = travel;
  const feet = (m) => [[0, stands[m > 0 ? "leftFoot" : "rightFoot"]]];
  const aches = acting({
    place: [[0, [x, 0.84, z]], [0.6, [x, 0.83, z + 0.04]], [1.2, [x + 0.02, 0.83, z + 0.04]], [1.7, [x, 0.8, z - 0.03]], [2.4, [x, 0.8, z - 0.03]], [3, [x, 0.84, z]]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.6, [-6, -8, -8, 0, 0]], [1.2, [-5, -9, -14, 12, 3]], [1.7, [16, 10, 14, 6, -3]], [2.4, [16, 10, 14, 6, -3]], [3, [0, 1, 0, 0, 0]]],
    leftFoot: feet(1), rightFoot: feet(-1),
    leftHand: [[0, LOOSE.leftHand], [1.2, LOOSE.leftHand], [1.65, thigh(0.06, 0.1)], [1.78, thigh(-0.02, 0)], [1.92, thigh(0, 0.1)], [2.05, thigh(-0.06, 0)], [2.2, thigh(-0.02, 0.1)], [2.33, thigh(-0.1, 0)], [2.9, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, small], [2.3, small], [2.9, LOOSE.rightHand]],
  });
  const both = (time) => (time <= wakes.seconds ? wakesUp(time) : aches(time - wakes.seconds));
  make("horse-fall-recover", { part: "whole", seconds, travel, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.3, "right"]] }, travelling(seconds, travel, both));
}
