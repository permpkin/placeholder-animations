// On a pedal bike. Its grips are at 1.08 m and the saddle at 0.95. Where it goes is in src/things.ts.
import { LOOPS, PATHS } from "../src/things.ts";
import { animations, keys, make, travelling, wave, world } from "./rig.mjs";
import { acting, again, footOn, handOn, LOOSE, moved, oneThen, pointAlong, seenIn, treads } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const loop = (seconds) => ({ part: "whole", seconds, repeats: true, blend: 0.3, gun: NO_GUN });
const once = (seconds, next, more) => ({ part: "whole", seconds, next, blend: 0.25, gun: NO_GUN, ...more });
const values = (...all) => { const at = keys(...all.map(([time, v]) => [time, [v]])); return (time) => at(time)[0]; };

/** Under whoever rides it, and beside whoever holds it: on the right. */
const UNDER = [[0, [0, 0, 0]]];
const BESIDE = [-0.42, 0, 0.1];
const HELD = [[0, BESIDE]];
/** Hips on the saddle. */
const SEAT = [0, 1.04, -0.46];
const RIDES = [28, 8, -24, 0, 0];
const grip = (m, fist = 62) => ({ at: [m * 0.21, 1.115, 0.225], fingers: [-m * 0.1, -0.15, 1], palm: [0, -1, -0.1], elbow: [m * 0.8, -0.5, -0.5], fist });
const grips = (path) => ({ leftHand: [[0, handOn(path, grip(1))]], rightHand: [[0, handOn(path, grip(-1))]] });
/** A foot on its pedal, after some turns of the crank. At 0 they are as in the model: the left one is up. */
const pedal = (m, turns = 0) => {
  const angle = 2 * Math.PI * (turns - 0.055 + (m > 0 ? 0 : 0.5));
  const [up, ahead] = [Math.cos(angle), Math.sin(angle)];
  return { at: [m * 0.13, 0.43 + up * 0.125, -0.3 + ahead * 0.125], turn: [8 - up * 6 - ahead * 6, m * 4], knee: [m * 0.12, 0, 1] };
};
const pedals = (path, turns = () => 0) => Object.fromEntries([["leftFoot", 1], ["rightFoot", -1]].map(([name, m]) => [name, [[0, (time) => footOn(path, pedal(m, turns(time)))(time)]]]));
const seat = (path, up = () => 0, back = () => 0) => (time) => pointAlong(path, time, [SEAT[0], SEAT[1] + up(time), SEAT[2] + back(time)]);

{
  const seconds = LOOPS.pedal;
  make("ride-bicycle", loop(seconds), acting({
    place: (time) => [wave(time / seconds) * 0.018, SEAT[1] + wave((2 * time) / seconds) * 0.006, SEAT[2]], moves: (time) => [28, 8, -24 + wave((2 * time) / seconds) * 1.5, 0, wave(time / seconds) * 3.5],
    ...pedals(UNDER, (time) => time / seconds), ...grips(UNDER),
  }));
}

// -- Beside it ------------------------------------------------------------------

const onSaddle = { at: [0.02, 1.0, -0.4], fingers: [-0.5, -0.1, 0.6], palm: [0, -1, 0], elbow: [-0.6, 0.2, -1], fist: 25 };
const HOLDS = [[-0.07, 0.82, -0.05], [13, 4, -8, 0, 4]];
const TURNED = -24;
const [L, R] = [[0.14, -0.02, 2], [-0.12, -0.12, -26]];
{
  const seconds = 4;
  make("hold-bicycle", loop(seconds), acting({
    place: again(seconds, [[0, HOLDS[0]], [2, [-0.05, 0.815, -0.05]]]), moves: again(seconds, [[0, [13, 4, -8, 0, 4]], [1, [12, 4, -10, 26, 4]], [1.8, [12, 3, -10, 28, 4]], [2.8, [14, 4, -8, -20, 4]], [3.4, [14, 4, -8, -18, 4]]]), facing: [[0, [TURNED]]],
    leftFoot: treads(1, L), rightFoot: treads(-1, R), leftHand: [[0, handOn(HELD, grip(1))]], rightHand: [[0, handOn(HELD, onSaddle)]],
  }));
}
{
  // A hand on the grip, the leg over the back wheel, both feet on the ground, and then up onto the saddle with the first push.
  const seconds = 3.6;
  const [x, , z] = BESIDE;
  const at = (it) => ({ knee: [0, 0, 1], ...it });
  const gets = acting({
    place: [[0, [0, 0.84, 0]], [0.55, HOLDS[0]], [0.9, [-0.08, 0.82, -0.02]], [1.25, [-0.1, 0.86, 0]], [1.55, [-0.2, 0.87, 0.02]], [1.95, [x + 0.02, 0.83, 0]], [2.35, [x + 0.05, 0.82, 0]], [2.7, [x + 0.03, 0.98, -0.08]], [3, [x, 1.09, -0.3]], [3.3, [x, 1.04, z + SEAT[2]]], [seconds, [x, 1.04, z + SEAT[2]]]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.55, HOLDS[1]], [0.9, [20, 6, -4, -10, 6]], [1.25, [36, 10, -16, 0, 4]], [1.55, [38, 10, -20, 0, 0]], [1.95, [16, 6, 10, 0, 0]], [2.35, [14, 6, 14, -8, 0]], [2.7, [26, 8, -14, 0, 0]], [3, [32, 9, -22, 0, 2]], [3.3, RIDES], [seconds, RIDES]],
    facing: [[0, [0]], [0.55, [TURNED]], [0.95, [-20]], [1.4, [-24]], [1.95, [0]], [seconds, [0]]],
    leftFoot: [...treads(1, [0.13, -0.05], [0.45, ...L], [2.25, x + 0.19, -0.02, 6]), [2.75, at({ at: [x + 0.19, 0.1, -0.03], turn: [6, 6] })], [2.95, at({ at: [x + 0.2, 0.3, -0.3], turn: [30, 6], toes: -10 })], [3.3, footOn(HELD, pedal(1))]],
    rightFoot: [...treads(-1, [-0.13, -0.05], [0.7, ...R]), [0.95, at({ at: [-0.12, 0.095, -0.12], turn: [0, -26] })], [1.2, at({ at: [-0.18, 0.5, -0.62], turn: [60, -20], knee: [-0.5, 0, 1] })], [1.42, at({ at: [x + 0.02, 0.84, -0.66], turn: [70, -30], knee: [-1, 0.3, 0.3] })], [1.62, at({ at: [x - 0.24, 0.62, -0.5], turn: [40, -20], knee: [-1, 0.2, 0.6] })], [1.9, at({ at: [x - 0.17, 0.095, -0.04], turn: [0, -8] })], [2.15, at({ at: [x - 0.17, 0.095, -0.04], turn: [0, -8] })], [2.35, at({ at: [x - 0.17, 0.4, -0.08], turn: [10, -4] })], [2.55, footOn(HELD, pedal(-1))]],
    leftHand: [[0, LOOSE.leftHand], [0.5, handOn(HELD, grip(1))]],
    rightHand: [[0, LOOSE.rightHand], [0.55, handOn(HELD, onSaddle)], [1.3, handOn(HELD, onSaddle)], [1.5, handOn(HELD, { ...grip(-1), at: [-0.12, 1.25, 0] })], [1.75, handOn(HELD, grip(-1))]],
  });
  const travel = [x, z];
  make("get-on-bicycle", once(seconds, "ride-bicycle", { travel }), travelling(seconds, travel, gets));
  // Getting off is the same the other way round.
  const quick = 3.2;
  const back = [-x, -z];
  make("get-off-bicycle", once(quick, "idle", { travel: back, gun: [[0, "side"], [quick - 0.25, "right"]] }), travelling(quick, back, (time) => moved(gets(seconds * (1 - time / quick)), [-x, 0, -z])));
}
{
  // The stand is on the left, beside the crank. A foot finds it, and steps on it until the bike leans on it.
  const at = (x, y, z, pitch) => ({ at: [x, y, z], turn: [pitch, -30], knee: [-0.4, 0, 1] });
  const [[, stands]] = treads(-1, R);
  const looks = [18, 7, 14, -26, 4];
  const opens = PATHS["bicycle-open-stand"].bicycle;
  make("bicycle-open-stand", once(2.6, "idle", { gun: [[0, "side"], [2.35, "right"]] }), acting({
    place: [[0, HOLDS[0]], [0.5, [0, 0.82, -0.05]], [1.45, [-0.01, 0.81, -0.05]], [1.8, [-0.03, 0.82, -0.04]], [2.6, [0, 0.84, 0]]], moves: [[0, HOLDS[1]], [0.4, looks], [1.5, looks], [1.85, [12, 5, 4, -26, 2]], [2.6, [0, 1, 0, 0, 0]]], facing: [[0, [TURNED]], [1.8, [TURNED]], [2.4, [0]]],
    leftFoot: treads(1, L, [2.5, 0.13, -0.05]),
    rightFoot: [[0, stands], [0.35, stands], [0.6, at(-0.26, 0.3, -0.3, 6)], [0.8, at(-0.27, 0.24, -0.26, 12)], [0.95, at(-0.27, 0.26, -0.34, 12)], [1.1, at(-0.28, 0.24, -0.28, 12)], [1.45, at(-0.24, 0.13, -0.1, 4)], [1.65, at(-0.24, 0.13, -0.1, 4)], [1.85, at(-0.18, 0.2, -0.1, 6)], [2.05, stands], ...treads(-1, R, [2.35, -0.13, -0.05]).slice(1)],
    leftHand: [[0, handOn(opens, grip(1))], [1.75, handOn(opens, grip(1))], [2.4, LOOSE.leftHand]], rightHand: [[0, handOn(opens, onSaddle)], [1.95, handOn(opens, onSaddle)], [2.5, LOOSE.rightHand]],
  }));
  const closes = PATHS["bicycle-close-stand"].bicycle;
  make("bicycle-close-stand", once(2, "hold-bicycle"), acting({
    place: [[0, [0, 0.84, 0]], [0.35, HOLDS[0]], [0.7, [-0.02, 0.83, -0.05]], [1.4, [0, 0.82, -0.05]], [2, HOLDS[0]]], moves: [[0, [0, 1, 0, 0, 0]], [0.35, [14, 5, 4, -20, 4]], [0.7, [10, 4, 10, -20, 2]], [0.95, looks], [1.4, looks], [2, HOLDS[1]]], facing: [[0, [0]], [0.35, [TURNED]]],
    leftFoot: treads(1, [0.13, -0.05], [0.4, ...L]),
    rightFoot: [...treads(-1, [-0.13, -0.05], [0.6, ...R]), [0.75, stands], [0.95, at(-0.26, 0.15, -0.02, 0)], [1.08, at(-0.27, 0.16, -0.06, 4)], [1.25, at(-0.27, 0.27, -0.34, 24)], [1.45, at(-0.24, 0.27, -0.32, 20)], [1.75, stands]],
    leftHand: [[0, LOOSE.leftHand], [0.33, handOn(closes, grip(1))]], rightHand: [[0, LOOSE.rightHand], [0.35, handOn(closes, onSaddle)]],
  }));
}

// -- Tricks -----------------------------------------------------------------------

{
  // Goes down onto the bars, throws the body back, and keeps it up with the pedals.
  const seconds = 3.4;
  const path = PATHS["bicycle-wheelie"].bicycle;
  make("bicycle-wheelie", once(seconds, "ride-bicycle"), acting({
    place: seat(path, values([0, 0], [0.4, 0.03], [0.6, 0.02], [0.8, 0], [2.75, 0], [2.98, 0.05], [3.1, 0], [seconds, 0])),
    moves: [[0, RIDES], [0.38, [44, 14, -34, 0, 0]], [0.8, [2, 9, -8, 0, 0]], [1.2, [4, 10, -10, 0, 4]], [1.6, [7, 10, -14, 0, -4]], [2, [3, 10, -10, 0, 3]], [2.4, [8, 10, -14, 0, -3]], [2.75, [14, 9, -10, 0, 0]], [3.02, [36, 12, -20, 0, 0]], [seconds, RIDES]],
    ...pedals(path, values([0, 0], [0.4, 0.3], [seconds, 3])), ...grips(path),
  }));
}
{
  // The same with too much of it: over the back at 1.1 seconds, sits down hard at 1.62, and gets up again while the bike goes on alone.
  const [off, sits, joins, up] = [1.1, 1.62, 1.5, 2.2];
  const path = PATHS["bicycle-wheelie-fail"].bicycle;
  const wakes = animations["wake-up-back"];
  const seconds = up + wakes.seconds - joins;
  const gone = -1.7;
  const rides = seat(path);
  const drops = keys([off, rides(off)], [1.25, [0, 0.66, -1.54]], [1.45, [0, 0.42, -1.6]], [sits, [0, 0.14, -1.62]], [sits + 0.1, [0, 0.17, -1.61]], [up, [0, 0.14, gone + 0.1]]);
  const out = (m, y) => ({ at: [m * 0.45, 1.35 + y, 0.25], fingers: [m * 0.7, 0.4, 0.6], palm: [0, -1, 0.3], elbow: [m, -0.4, -0.2], fist: 5 });
  const back = (m) => world({ at: [m * 0.34, 0.09, gone - 0.18], fingers: [m * 0.4, 0, 0.5], palm: [0, -1, 0], elbow: [m, 0, -0.5], fist: 5 });
  const down = (m, z, y = 0.095, pitch = 0) => ({ at: [m * 0.17, y, z], turn: [pitch, m * 8], knee: [m * 0.3, 1, 0.4], toes: 0 });
  const turns = values([0, 0], [0.4, 0.3], [1.1, 1]);
  const foot = (m, lands) => [[0, (time) => footOn(path, pedal(m, turns(time)))(time)], [off - 0.06, (time) => footOn(path, pedal(m, turns(time)))(time)], [lands, down(m, -1.18)], [sits - 0.05, down(m, -1.12)], [sits + 0.08, down(m, -1.02, 0.24, -24)], [up, down(m, gone + (m > 0 ? 0.6 : 0.52), 0.095, m > 0 ? -8 : -4)]];
  const falls = acting({
    place: (time) => (time < off ? rides(time) : drops(time)),
    moves: [[0, RIDES], [0.38, [44, 14, -34, 0, 0]], [0.8, [-4, 8, -4, 0, 0]], [off, [-22, 14, 14, 0, 0]], [1.3, [-10, 16, 16, 0, 0]], [sits, [-26, 24, 26, 0, 0]], [sits + 0.12, [-30, 12, -6, 0, 0]], [up, [-24, 15, 16, 0, 0]]],
    leftFoot: foot(1, 1.28), rightFoot: foot(-1, 1.36),
    leftHand: [[0, handOn(path, grip(1))], [off, handOn(path, grip(1))], [1.3, out(1, 0.2)], [sits + 0.05, back(1)], [up, back(1)]], rightHand: [[0, handOn(path, grip(-1))], [off - 0.05, handOn(path, grip(-1))], [1.35, out(-1, 0.1)], [sits + 0.05, back(-1)], [up, back(-1)]],
  });
  const travel = [wakes.travel[0], gone + wakes.travel[1]];
  make("bicycle-wheelie-fail", once(seconds, "idle", { travel, gun: [[0, "side"], [seconds - 0.3, "right"]] }), travelling(seconds, travel, oneThen(falls, up, (time) => seenIn("wake-up-back", [0, 0, gone])(joins + time), 0.4)));
}
{
  // Swings to one side and the other with a foot out each time, and gets it back.
  const seconds = 2.7;
  const path = PATHS["bicycle-lose-balance"].bicycle;
  const out = (m, y) => ({ at: [m * 0.46, y, -0.1], turn: [-6, m * 26], knee: [m * 0.8, 0.2, 1], toes: 0 });
  const on = (m) => footOn(path, pedal(m));
  make("bicycle-lose-balance", once(seconds, "ride-bicycle"), acting({
    place: seat(path, values([0, 0], [0.75, 0.02], [1.15, 0.03], [1.9, 0], [seconds, 0])),
    moves: [[0, RIDES], [0.35, [24, 8, -14, 0, -14]], [0.75, [18, 7, -10, 6, 20]], [1.15, [16, 7, -10, -6, -24]], [1.55, [22, 8, -14, 0, 16]], [1.9, [26, 9, -16, 0, -8]], [2.3, [30, 8, -20, 0, 3]], [seconds, RIDES]],
    leftFoot: [[0, on(1)], [0.45, on(1)], [0.72, out(1, 0.24)], [0.95, out(1, 0.36)], [1.3, on(1)]], rightFoot: [[0, on(-1)], [0.85, on(-1)], [1.12, out(-1, 0.2)], [1.4, out(-1, 0.36)], [1.8, on(-1)]], ...grips(path),
  }));
}
{
  // Over a ramp: stands on the pedals, pulls the bike up under the body, and lands with bent knees.
  const seconds = 2.2;
  const path = PATHS["bicycle-jump"].bicycle;
  make("bicycle-jump", once(seconds, "ride-bicycle"), acting({
    place: seat(path, values([0, 0], [0.25, 0.08], [0.55, 0.2], [0.95, 0.12], [1.25, 0.2], [1.45, 0.16], [1.62, 0.04], [1.85, 0.06], [seconds, 0]), values([0, 0], [0.55, 0.08], [0.95, 0], [1.45, 0.04], [seconds, 0])),
    moves: [[0, RIDES], [0.25, [40, 12, -30, 0, 0]], [0.55, [24, 8, -16, 0, 0]], [0.95, [44, 13, -26, 0, 0]], [1.25, [36, 10, -10, 0, 0]], [1.45, [36, 10, -14, 0, 0]], [1.62, [48, 14, -34, 0, 0]], [seconds, RIDES]],
    ...pedals(path), ...grips(path),
  }));
}
