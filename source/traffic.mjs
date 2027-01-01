// Vehicles that come too close: getting out of their way and telling them so, and being thrown onto a bonnet or off their feet.
// All of it is worked out as if the vehicle came from ahead (+z) and turned to where it really comes from.
import { CAR_HIT, carGone } from "../src/things.ts";
import { keys, make, mirrored, rotated, wave, world } from "./rig.mjs";
import { acting, gunUntil, leading, LOOSE, moved, ON_BACK, ON_FRONT, oneThen, seenIn, treads } from "./together.mjs";

/** Degrees to the left from where somebody looks to where the vehicle comes from. */
const FROM = { front: 0, left: 90, right: -90, behind: 180 };
const around = (x, z, degrees) => {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  return [x * cos + z * sin, z * cos - x * sin];
};
/** The same movement for somebody who looks elsewhere when it begins, and ends turned to the vehicle and `back` metres away from where it began. */
const towards = (turn, seconds, back, poseAt) => {
  const [left, ahead] = around(0, -back, turn);
  return leading(seconds, [left, ahead, 0], turn, (time) => rotated(poseAt(time), turn));
};

// -- Near misses -------------------------------------------------------------

/** What the trunk does while it jumps away, as for `trunk`, and seconds in which it turns to the vehicle. The eyes are there first. */
const DODGES = {
  front: { flinch: [4, 13, -8, 0, 0], turns: [0.05, 0.1], first: -1 },
  left: { flinch: [2, 8, -4, 62, -9], turns: [0.2, 0.72], first: -1 },
  right: { flinch: [2, 8, -4, -62, 9], turns: [0.2, 0.72], first: 1 },
  behind: { flinch: [-5, -9, 4, 58, 0], turns: [0.3, 0.95], first: -1 },
};
const REST = [0, 1, 0, 0, 0];
const hand = (m, at, fingers, palm, elbow, fist = 8) => ({ at: [m * at[0], at[1], at[2]], fingers: [m * fingers[0], fingers[1], fingers[2]], palm: [m * palm[0], palm[1], palm[2]], elbow: [m * elbow[0], elbow[1], elbow[2]], fist });
const loose = (m) => LOOSE[m > 0 ? "leftHand" : "rightHand"];
const both = (listOf) => ({ leftHand: listOf(1), rightHand: listOf(-1) });
/** Hands thrown up in front of the chest. */
const wards = (m) => hand(m, [0.24, 1.36, 0.32], [-0.1, 0.95, 0.3], [-0.1, -0.1, 1], [1, -0.8, 0]);

/**
 * Five ways to take it. The first `leaps` seconds are for getting away, and all times after that count from there. `back` is how far it
 * gets, `hands` what both do, `moves` the trunk and `treadsOn` metres that it steps towards the vehicle again to be heard.
 */
const KINDS = {
  // Both palms out, twice: woah, woah.
  whoa: {
    leaps: 1, back: 0.9, lasts: 2.3, sinks: 0.05,
    moves: [[0.2, [-4, -2, -4, 0, 0]], [0.45, [-2, 5, -8, 0, 0]], [0.7, [-5, -3, -2, 0, 0]], [0.95, [-2, 6, -8, 0, 0]], [1.3, [-3, -2, 2, 0, 0]], [1.6, [0, 4, 10, 14, 0]], [1.8, [0, 4, 10, -14, 0]], [2, [0, 3, 6, 6, 0]]],
    hands: (m) => {
      const near = hand(m, [0.25, 1.32, 0.26], [0.05, 0.98, 0.15], [0, -0.1, 1], [1, -0.9, -0.1], "open");
      const out = hand(m, [0.24, 1.34, 0.5], [0.05, 0.9, 0.3], [0, -0.25, 1], [0.9, -0.9, 0], "open");
      return [[0.2, near], [0.45, out], [0.7, near], [0.95, out], [1.4, out], [1.85, loose(m)]];
    },
  },
  // Hardly stays on its feet, and has to hold its heart.
  reel: {
    leaps: 1.5, back: 1.55, lasts: 2.8, sinks: 0.1, flails: true,
    moves: [[0.25, [10, 12, 4, 0, 0]], [0.6, [16, 18, 10, 0, 0]], [0.95, [14, 11, 0, 0, 0]], [1.3, [16, 19, 10, 0, 0]], [1.65, [10, 9, -8, 0, 0]], [2.1, [-2, -5, -14, 0, 0]], [2.45, [0, 2, 2, 0, 0]]],
    hands: (m) => (m > 0
      ? [[0.45, hand(1, [0.17, 1.02, 0.24], [-0.1, -0.85, 0.5], [-0.1, -0.4, -0.9], [1, -0.1, 0], 15)], [1.6, hand(1, [0.17, 1.02, 0.24], [-0.1, -0.85, 0.5], [-0.1, -0.4, -0.9], [1, -0.1, 0], 15)], [2.3, loose(1)]]
      : [[0.4, hand(-1, [-0.03, 1.31, 0.19], [-1, 0.2, 0.05], [0, 0, -1], [1, -0.7, 0], 12)], [2.05, hand(-1, [-0.03, 1.31, 0.19], [-1, 0.2, 0.05], [0, 0, -1], [1, -0.7, 0], 12)], [2.5, loose(-1)]]),
  },
  // Points at whoever drives, three times: hey, watch it!
  "watch-it": {
    leaps: 0.85, back: 0.65, lasts: 2.4, sinks: 0.03, treadsOn: 0.32,
    moves: [[0.3, [2, -4, -4, 0, 0]], [0.5, [9, 9, -12, 10, 0]], [0.72, [5, 3, -6, 4, 0]], [0.9, [10, 10, -12, 10, 0]], [1.12, [5, 3, -6, 4, 0]], [1.32, [12, 11, -14, 10, 0]], [1.75, [7, 6, -8, 4, 0]]],
    hands: (m) => {
      if (m > 0) return [[0.4, hand(1, [0.36, 1.08, 0.12], [0.3, -0.5, 0.8], [-0.3, 0.6, 0.6], [1, -0.4, -0.7], 30)], [1.8, hand(1, [0.36, 1.08, 0.12], [0.3, -0.5, 0.8], [-0.3, 0.6, 0.6], [1, -0.4, -0.7], 30)], [2.1, loose(1)]];
      const [cocked, jabs] = [hand(-1, [0.27, 1.45, 0.16], [-0.1, 0.45, 0.9], [-0.8, -0.5, 0], [1, -0.6, -0.3], "point"), hand(-1, [0.13, 1.45, 0.6], [-0.05, 0.02, 1], [-0.3, -1, 0], [1, -0.7, 0], "point")];
      return [[0.3, cocked], [0.5, jabs], [0.72, cocked], [0.9, jabs], [1.12, cocked], [1.32, jabs], [1.75, jabs], [2.1, loose(-1)]];
    },
  },
  // Shakes a fist after it.
  fist: {
    leaps: 0.95, back: 0.8, lasts: 2.6, sinks: 0.04, treadsOn: 0.38,
    moves: [[0.35, [6, 4, -14, -8, 0]], [0.6, [9, 8, -14, -10, 0]], [1.1, [9, 6, -16, -8, 0]], [1.6, [10, 9, -14, -10, 0]], [1.95, [5, 4, -4, 0, 0]], [2.2, [0, 3, 8, 12, 0]]],
    hands: (m) => {
      if (m > 0) return [[0.4, hand(1, [0.3, 1.0, 0.1], [0, -0.7, 0.7], [-0.9, 0, 0], [1, -0.3, -0.8], 75)], [1.8, hand(1, [0.3, 1.0, 0.1], [0, -0.7, 0.7], [-0.9, 0, 0], [1, -0.3, -0.8], 75)], [2.3, loose(1)]];
      const [up, down] = [hand(-1, [0.27, 1.72, 0.27], [-0.1, 1, 0], [-0.4, 0, 1], [0.9, -0.6, 0.4], 78), hand(-1, [0.25, 1.56, 0.4], [-0.1, 0.75, 0.65], [-0.4, -0.6, 0.7], [0.9, -0.7, 0.3], 78)];
      return [[0.35, up], ...[0, 1, 2, 3].flatMap((i) => [[0.5 + i * 0.3, down], [0.65 + i * 0.3, up]]), [1.75, up], [2.2, loose(-1)]];
    },
  },
  // Throws both arms out to the sides, and sends it on with one of them.
  "what-the-hell": {
    leaps: 0.9, back: 0.75, lasts: 2.7, sinks: 0.03, treadsOn: 0.22,
    moves: [[0.25, [4, 7, 2, 0, 0]], [0.5, [2, -5, -10, 0, 0]], [0.8, [6, 3, -14, 8, 4]], [1.15, [6, 2, -14, -8, -4]], [1.5, [2, 4, 0, 0, 0]], [1.8, [2, 5, 4, -26, 0]], [2.2, [0, 4, 8, -14, 0]]],
    hands: (m) => {
      const low = hand(m, [0.22, 1.12, 0.32], [0.1, 0, 1], [-0.2, 0.9, 0], [1, -0.8, -0.3]);
      const wide = hand(m, [0.58, 1.27, 0.24], [0.85, 0.15, 0.5], [-0.1, 0.9, 0.35], [0.5, -1, -0.4]);
      const higher = hand(m, [0.56, 1.36, 0.26], [0.8, 0.35, 0.5], [-0.1, 0.85, 0.45], [0.5, -1, -0.4]);
      const rest = m > 0 ? [[1.7, loose(1)]] : [[1.5, hand(-1, [0.05, 1.38, 0.3], [-0.9, 0.3, 0.3], [0, -0.3, -1], [1, -0.4, 0.2])], [1.8, hand(-1, [0.5, 1.4, 0.36], [0.7, 0.2, 0.7], [0, -0.9, 0.4], [1, -0.5, -0.2])], [2.35, loose(-1)]];
      return [[0.22, low], [0.5, wide], [0.8, higher], [1, wide], [1.2, higher], ...rest];
    },
  },
};

for (const [side, turn] of Object.entries(FROM)) for (const [kind, { leaps, back, lasts, sinks, flails = false, treadsOn = 0, moves, hands }] of Object.entries(KINDS)) {
  const { flinch, turns, first } = DODGES[side];
  const seconds = leaps + lasts;
  /** Seconds of a share of the way back. */
  const at = (share) => share * leaps;
  const facing = keys([0, [-turn]], [at(turns[0]), [-turn]], [at(turns[1]), [0]]);
  const goes = keys([0, [0]], [at(0.12), [-0.05 * back]], [at(0.35), [-0.5 * back]], [at(0.6), [-0.82 * back]], [at(0.85), [-back]], [leaps, [-back]]);
  const presses = treadsOn === 0 ? () => [0] : keys([leaps, [0]], [leaps + 0.45, [treadsOn * 0.6]], [seconds - 0.6, [treadsOn * 0.6]], [seconds - 0.1, [0]]);
  const heights = keys([0, [0.84]], [at(0.12), [0.79]], [at(0.3), [0.85]], [at(0.55), [0.8 - sinks]], [at(0.8), [0.78 - sinks]], [leaps + 0.2, [0.82]], [seconds - 0.2, [0.83]], [seconds, [0.84]]);
  // Each foot lands where the hips are by then, turned as far as those are.
  const lands = (m, time, wide, off = 0) => {
    const [yaw] = facing(time);
    const [x, z] = around(m * wide, off, yaw);
    return [x, goes(time)[0] + z, yaw + m * 7];
  };
  const foot = (m) => {
    const isFirst = m === first;
    const steps = (flails ? (isFirst ? [0.24, 0.56, 0.86] : [0.4, 0.71, 1]) : isFirst ? [0.3, 0.78] : [0.54, 1]).map(at);
    const list = steps.map((time, i) => [time, ...lands(m, time, i === steps.length - 1 ? 0.13 : 0.19, i === steps.length - 1 ? -0.05 : -0.12), flails ? 0.1 : 0.08]);
    // One foot goes ahead again.
    if (treadsOn && m > 0) list.push([leaps + 0.42, 0.14, -back - 0.05 + treadsOn, 8, 0.07], [seconds - 0.1, 0.13, -back - 0.05, 6]);
    return treads(m, lands(m, 0, 0.13, -0.05), ...list);
  };
  /** Arms that look for balance, against each other. */
  const windmill = (m) => [0.3, 0.45, 0.6, 0.75, 0.9].map((share, i) => [at(share), hand(m, [0.52, 1.36 + (i % 2 ? 0.2 : -0.2) * m, i % 2 ? 0.2 : -0.02], [0.9, 0.2, 0.3], [0, -0.8, 0.5], [0.5, -0.8, -0.5])]);
  const armsOf = (m) => [[0, loose(m)], ...(flails ? [[at(0.13), wards(m)], ...windmill(m)] : [[at(0.24), wards(m)], [at(0.65), wards(m)]]), ...hands(m).map(([time, it]) => [leaps + time, it]), [seconds, loose(m)]];
  const sways = keys([0, [0]], [at(0.3), [flails ? 1 : 0]], [at(0.8), [flails ? 1 : 0]], [leaps, [0]]);
  const trunkAt = keys([0, REST], [at(0.14), flinch], [at(0.4), flinch.map((v, i) => (i === 3 ? v * 0.7 : v))], [at(0.8), [3, 9, -8, 0, 0]], ...moves.map(([time, it]) => [leaps + time, it]), [seconds, REST]);
  const poseAt = acting({
    place: (time) => [0, heights(time)[0], goes(time)[0] + presses(time)[0]], facing,
    moves: (time) => trunkAt(time).map((v, i) => v + (i === 4 ? wave(time / at(0.42)) * 13 * sways(time)[0] : i === 0 ? wave(time / at(0.55)) * 5 * sways(time)[0] : 0)),
    leftFoot: foot(1), rightFoot: foot(-1), ...both(armsOf),
  });
  const [leads, movement] = towards(turn, seconds, back, poseAt);
  make(`near-miss-${side}-${kind}`, { part: "whole", seconds, next: "idle", blend: 0.08, gun: gunUntil(seconds), ...leads }, movement);
}

// -- Onto the bonnet ----------------------------------------------------------

/** Metres from the ground to the hips of somebody who lies on the bonnet, and to a hand on it, and seconds at which it lies on the ground. */
const [LIES_AT, BONNET, DOWN] = [1.1, 1, 2.15];
/** Where the front of the car is. It comes from ahead, and touches the legs when this begins. */
const front = (time) => CAR_HIT.from - carGone(time);
const STOPPED = front(9);
/** Seconds of getting up at which that goes on from lying there. */
const JOINS = 0.35;

/** Goes on with getting up, from where it lies. */
const thrown = (falls, lies, wakes, wakesSeconds, down = DOWN) => ({ seconds: CAR_HIT.rises + wakesSeconds - JOINS, poseAt: oneThen(falls, down, (time) => (down + time < CAR_HIT.rises ? lies : seenIn(wakes, lies.from)(down + time - CAR_HIT.rises + JOINS)), 0.2) });
const onCar = (m, [x, y, on], fingers, palm, elbow) => (time) => world({ at: [m * x, y, front(time) + on], fingers: [m * fingers[0], fingers[1], fingers[2]], palm, elbow: [m * elbow[0], elbow[1], elbow[2]], fist: 6 });
/** A foot that hangs down from the bonnet. */
const hangs = (m, [x, y, on], pitch, knee) => (time) => ({ at: [m * x, y, front(time) + on], turn: [pitch, m * 8], knee, toes: 0 });

{
  // Seen from the front it folds over the bonnet, face down. From the side it turns over the hip on the way there. As the car stops it slides
  // back off, gets its feet under it too late, and sits and lies down on its back.
  const end = STOPPED - 1.25;
  const lies = { ...moved(ON_BACK, [0, 0, end]), from: [0, 0, end] };
  const sits = (m) => world({ at: [m * 0.36, 0.09, end - 0.05], fingers: [m * 0.5, 0, -0.6], palm: [0, -1, 0], elbow: [m * 0.6, 0.3, -0.5], fist: 6 });
  /** Metres of the hips from the front of the car onto it, and height. */
  const rides = keys([0, [-CAR_HIT.from, 0.84]], [0.1, [-0.13, 0.87]], [0.28, [0.14, 1.03]], [0.48, [0.36, LIES_AT]], [0.8, [0.4, LIES_AT - 0.01]], [1.05, [0.2, 1.05]], [1.28, [-0.27, 0.82]], [1.5, [-0.62, 0.62]], [1.72, [-0.98, 0.26]], [1.86, [-1.08, 0.17]], [DOWN, [-1.15, 0.14]]);
  const foot = (m, isLate) => (start) => [
    [0, start], [0.08, start], [0.28, hangs(m, [0.14, isLate ? 0.3 : 0.42, -0.34], 42, [m * 0.2, 0, 1])], [0.5, hangs(m, [0.17, isLate ? 0.6 : 0.78, -0.3], 62, [m * 0.2, -0.7, 0.6])], [0.8, hangs(m, [0.17, isLate ? 0.5 : 0.56, -0.2], 48, [m * 0.2, -0.5, 0.8])], [1.05, hangs(m, [0.17, 0.34, -0.3], 30, [m * 0.2, 0, 1])],
    [isLate ? 1.34 : 1.24, { at: [m * 0.18, 0.095, STOPPED - 0.42], turn: [0, m * 10], knee: [m * 0.2, 0.1, 1], toes: 0 }], [1.62, { at: [m * 0.18, 0.095, STOPPED - 0.42], turn: [-6, m * 12], knee: [m * 0.3, 0.6, 0.8], toes: 0 }], [1.86, { at: [m * 0.19, isLate ? 0.2 : 0.12, STOPPED - 0.36], turn: [-35, m * 16], knee: [m * 0.3, 1, 0.3], toes: 0 }], [DOWN, lies[m > 0 ? "leftFoot" : "rightFoot"]],
  ];
  const arms = (m) => [
    [0, loose(m)], [0.12, wards(m)], [0.3, onCar(m, [0.3, BONNET + 0.05, 0.75], [0.1, 0.1, 1], [0, -1, 0.1], [1, 0.2, -0.2])], [0.5, onCar(m, [0.36, BONNET, 1.05], [0.3, 0, 1], [0, -1, 0], [1, 0.3, -0.2])], [0.85, onCar(m, [0.36, BONNET, 0.98], [0.3, 0, 1], [0, -1, 0], [1, 0.3, -0.2])], [1.1, onCar(m, [0.33, BONNET, 0.62], [0.2, 0, 1], [0, -1, 0], [1, 0.3, -0.2])],
    [1.36, hand(m, [0.42, 1.3, 0.38], [0.4, 0.5, 0.8], [0, -0.7, 0.7], [1, -0.6, -0.2])], [1.55, hand(m, [0.5, 1.2, -0.05], [0.7, -0.4, -0.3], [0, -0.8, -0.5], [0.8, 0.2, -0.8])], [1.75, sits(m)], [1.9, sits(m)], [DOWN, lies[m > 0 ? "leftHand" : "rightHand"]],
  ];
  const TRUNK = [[0.95, [0, 4, -14, 0, 0]], [1.28, [0, 14, 4, 0, 0]], [1.5, [0, 24, 14, 0, 0]], [1.74, [0, 22, 24, 0, 0]], [1.9, [0, 9, 18, 0, 0]], [2, [0, 2, -4, 8, 0]], [DOWN, [0, 1, 4, 30, 0]]];
  const SLIDES = [[1.05, [62, 0]], [1.28, [16, 0]], [1.5, [-12, 0]], [1.74, [-46, 0]], [1.9, [-72, 0]], [DOWN, [-88, 0]]];
  const falls = (turn, facing, tilts, trunkAt) => {
    const tilt = keys(...tilts, ...SLIDES);
    const starts = (m) => {
      const [x, z] = around(m * 0.13, -0.05, -turn);
      const yaw = -turn + m * 6;
      return { at: [x, 0.095, z], turn: [0, yaw], knee: [around(0, 1, yaw)[0], 0, around(0, 1, yaw)[1]], toes: 0 };
    };
    return acting({
      place: (time) => { const [on, up] = rides(time); return [0, up, front(time) + on]; }, facing, moves: [...trunkAt, ...TRUNK],
      more: (time) => { const [pitch, roll] = tilt(time); return { hips: [pitch, 0, roll] }; },
      leftFoot: foot(1, turn === 0)(starts(1)), rightFoot: foot(-1, turn !== 0)(starts(-1)), ...both(arms),
    });
  };
  const wakes = 4.4;
  const HITS = {
    front: falls(0, [[0, [0]]], [[0, [0, 0]], [0.1, [18, 0]], [0.28, [60, 0]], [0.48, [84, 0]], [0.8, [83, 0]]], [[0, REST], [0.1, [0, 16, -20, 0, 0]], [0.3, [0, 10, -18, 0, 0]], [0.46, [0, 3, 4, 20, 0]], [0.6, [0, 1, -10, 40, 0]]]),
    left: falls(90, [[0, [-90]], [0.08, [-90]], [0.35, [-48]], [0.6, [-22]], [1.05, [0]]], [[0, [0, 0]], [0.1, [6, -14]], [0.28, [34, -40]], [0.48, [64, -38]], [0.8, [76, -18]]], [[0, REST], [0.1, [0, 5, -4, 40, -18]], [0.3, [0, 10, -8, 34, -10]], [0.46, [0, 6, 4, 10, 8]], [0.6, [0, 4, -8, -16, 4]]]),
  };
  for (const [side, falling] of Object.entries(HITS)) {
    const { seconds, poseAt } = thrown(falling, lies, "wake-up-back", wakes);
    const [{ travel, turn }, movement] = towards(FROM[side], seconds, -(end + 0.42), poseAt);
    const facts = { part: "whole", seconds, next: "idle", blend: 0.08, gun: [[0, "side"], [seconds - 0.3, "right"]] };
    make(`car-hit-${side}`, { ...facts, travel, turn }, movement);
    if (side === "left") make("car-hit-right", { ...facts, travel: [-travel[0], travel[1], travel[2]], turn: -turn }, (time) => mirrored(movement(time)));
  }
}
{
  // From behind it takes the legs away, and the back lands on the bonnet with the feet in the air. Then it slides off ahead onto its feet, runs out
  // of steps, and goes down on its knees and hands. Here the car comes from behind, so its front is at the same place with the other sign.
  const nose = (time) => -front(time);
  const end = -STOPPED + 1.25;
  const lies = { ...moved(ON_FRONT, [0, 0, end]), from: [0, 0, end] };
  const rides = keys([0, [-CAR_HIT.from, 0.84]], [0.1, [-0.13, 0.85]], [0.28, [0.16, 1]], [0.48, [0.42, LIES_AT]], [0.8, [0.46, LIES_AT - 0.01]], [1.05, [0.16, 1.03]], [1.28, [-0.34, 0.78]], [1.5, [-0.76, 0.66]], [1.72, [-1.08, 0.46]], [1.92, [-1.28, 0.24]], [DOWN, [-1.35, 0.15]]);
  const swings = (m, [x, y, off], pitch, knee) => (time) => ({ at: [m * x, y, nose(time) + off], turn: [pitch, m * 8], knee, toes: 0 });
  const foot = (m, isLate) => [
    [0, treads(m, [m * 0.13, -0.05])[0][1]], [0.06, treads(m, [m * 0.13, -0.05])[0][1]], [0.28, swings(m, [0.15, isLate ? 0.42 : 0.62, 0.52], -30, [m * 0.2, 0.7, 0.7])], [0.5, swings(m, [0.18, isLate ? 0.98 : 1.2, 0.32], -62, [m * 0.2, 1, 0.4])], [0.8, swings(m, [0.18, isLate ? 0.5 : 0.62, 0.3], -12, [m * 0.2, 1, 0.6])], [1.05, swings(m, [0.17, 0.26, 0.4], 0, [m * 0.2, 0.6, 1])],
    ...(isLate
      ? [[1.26, { at: [m * 0.16, 0.095, -STOPPED + 0.5], turn: [0, m * 8], knee: [m * 0.2, 0.1, 1], toes: 0 }], [1.52, { at: [m * 0.16, 0.165, -STOPPED + 0.52], turn: [40, m * 8], knee: [m * 0.2, 0, 1], toes: -30 }]]
      : [[1.22, { at: [m * 0.16, 0.095, -STOPPED + 0.42], turn: [0, m * 8], knee: [m * 0.2, 0.1, 1], toes: 0 }], [1.3, { at: [m * 0.16, 0.14, -STOPPED + 0.44], turn: [30, m * 8], knee: [m * 0.2, 0, 1], toes: -20 }], [1.52, { at: [m * 0.15, 0.16, -STOPPED + 0.72], turn: [34, m * 8], knee: [m * 0.2, 0, 1], toes: -24 }]]),
    [1.76, { at: [m * 0.16, 0.15, end - 0.62], turn: [92, m * 8], knee: [m * 0.2, -0.8, 0.7], toes: -30 }], [DOWN, lies[m > 0 ? "leftFoot" : "rightFoot"]],
  ];
  const ahead = (m) => world({ at: [m * 0.27, 0.09, end + 0.62], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.3, -0.3], fist: 4 });
  const slaps = (m, on, x = 0.55) => (time) => world({ at: [m * x, BONNET, nose(time) - on], fingers: [m, 0, -0.2], palm: [0, -1, 0], elbow: [m * 0.6, 0.3, 0.6], fist: 6 });
  const arms = (m) => [
    [0, loose(m)], [0.16, hand(m, [0.5, 1.5, 0.22], [0.6, 0.7, 0.3], [0, -0.3, 1], [0.8, -0.8, -0.3])], [0.34, hand(m, [0.52, 1.52, 0.02], [0.8, 0.5, 0], [0, -0.2, 1], [0.7, -0.6, -0.5])], [0.52, slaps(m, 0.86)], [0.85, slaps(m, 0.8)], [1.08, slaps(m, 0.3, 0.42)],
    [1.36, hand(m, [0.44, 1.22, 0.3], [0.4, 0, 0.9], [0, -0.9, 0.3], [1, -0.5, -0.5])], [1.6, hand(m, [0.26, 1.42, 0.48], [0, 0.5, 0.9], [0, -0.7, 0.8], [1, -0.4, 0])], [1.8, ahead(m)], [1.94, ahead(m)], [DOWN, lies[m > 0 ? "leftHand" : "rightHand"]],
  ];
  const tilt = keys([0, [0]], [0.1, [-14]], [0.28, [-54]], [0.48, [-86]], [0.8, [-84]], [1.05, [-46]], [1.28, [8]], [1.5, [36]], [1.74, [58]], [1.92, [80]], [DOWN, [88]]);
  const falls = acting({
    place: (time) => { const [on, up] = rides(time); return [0, up, nose(time) - on]; },
    moves: [[0, REST], [0.1, [0, -10, -16, 0, 0]], [0.3, [0, 6, 8, 0, 0]], [0.48, [0, 2, -8, 0, 0]], [0.6, [0, 5, 14, -14, 0]], [1.05, [0, 12, 20, 0, 0]], [1.28, [0, 10, 0, 0, 0]], [1.5, [0, 10, -20, 0, 0]], [1.8, [0, 2, -24, 0, 0]], [DOWN, [0, -1, -4, 50, 0]]],
    more: (time) => ({ hips: [tilt(time)[0], 0, 0] }), leftFoot: foot(1, false), rightFoot: foot(-1, true), ...both(arms),
  });
  const { seconds, poseAt } = thrown(falls, lies, "wake-up-front", 4);
  const [{ travel, turn }, movement] = leading(seconds, [0, end, 0], 0, poseAt);
  make("car-hit-behind", { part: "whole", seconds, next: "idle", blend: 0.08, gun: [[0, "side"], [seconds - 0.3, "right"]], travel, turn }, movement);
}

// -- Off their feet -------------------------------------------------------------

/** By anything without a bonnet, such as a bike, a tank or the back of a car: seconds of the flight until it lies there, and metres that it goes. */
const FLIGHT = { lasts: 1.35, goes: 3.2 };
/** How far it is on the way at some seconds, and how high. */
const flight = keys([0, [0, 0.84]], [0.08, [0.1, 0.86]], [0.3, [0.85, 1.02]], [0.5, [1.6, 0.96]], [0.7, [2.25, 0.62]], [0.88, [2.7, 0.22]], [1.1, [3.05, 0.15]], [FLIGHT.lasts, [FLIGHT.goes, 0.14]]);
const startsAt = (m, turn) => {
  const [x, z] = around(m * 0.13, -0.05, -turn);
  const yaw = -turn + m * 6;
  const [kneeX, kneeZ] = around(0, 1, yaw);
  return { at: [x, 0.095, z], turn: [0, yaw], knee: [kneeX, 0, kneeZ], toes: 0 };
};
/** A foot that the hips take along. `way` is 1 for a flight ahead. */
const trails = (m, way, [x, y, off], pitch, knee) => (time) => ({ at: [m * x, y, way * flight(time)[0] + off], turn: [pitch, m * 10], knee, toes: 0 });
const RUN_DOWN = { part: "whole", next: "idle", blend: 0.06 };
{
  // The legs go out from under it, and it lands on its back. From the side it is spun around on the way.
  const end = -FLIGHT.goes - 0.1;
  const lies = { ...moved(ON_BACK, [0, 0, end]), from: [0, 0, end] };
  const foot = (m, isLate, turn) => [
    [0, startsAt(m, turn)], [0.05, startsAt(m, turn)], [0.2, trails(m, -1, [0.15, isLate ? 0.16 : 0.3, 0.3], 5, [m * 0.2, 0.3, 1])], [0.4, trails(m, -1, [0.18, isLate ? 0.7 : 0.95, 0.62], -25, [m * 0.3, 0.8, 0.5])], [0.62, trails(m, -1, [0.2, isLate ? 1 : 1.12, 0.58], -50, [m * 0.3, 1, 0.3])],
    [0.88, trails(m, -1, [0.21, isLate ? 0.72 : 0.5, 0.62], -60, [m * 0.3, 1, 0.2])], [1.08, trails(m, -1, [0.2, isLate ? 0.3 : 0.12, 0.8], -66, [m * 0.3, 1, 0])], [FLIGHT.lasts, lies[m > 0 ? "leftFoot" : "rightFoot"]],
  ];
  const slaps = (m) => world({ at: [m * 0.62, 0.08, end - 0.15], fingers: [m, 0, -0.1], palm: [0, -1, 0], elbow: [m * 0.6, 0.3, -0.4], fist: 6 });
  const arms = (m) => [
    [0, loose(m)], [0.1, wards(m)], [0.3, hand(m, [0.28, 1.36, 0.56], [0.2, 0.2, 1], [0, -0.9, 0.3], [1, -0.5, 0])], [0.6, hand(m, [0.52, 1.52, 0.26], [0.7, 0.6, 0.4], [0, -0.4, 1], [0.8, -0.6, -0.4])], [0.9, slaps(m)], [1.08, slaps(m)], [FLIGHT.lasts, lies[m > 0 ? "leftHand" : "rightHand"]],
  ];
  const falls = (turn, facing, tilts) => {
    const tilt = keys([0, [0, 0]], ...tilts, [0.88, [-84, 0]], [1.08, [-90, 0]], [FLIGHT.lasts, [-88, 0]]);
    return acting({
      place: (time) => { const [gone, up] = flight(time); return [0, up, -gone]; }, facing,
      moves: [[0, REST], [0.1, [0, 20, -16, 0, 0]], [0.32, [0, 28, 10, 0, 0]], [0.65, [0, 20, 24, 0, 0]], [0.9, [0, 6, 14, 0, 0]], [1.02, [0, 0, -10, 8, 0]], [FLIGHT.lasts, [0, 1, 4, 30, 0]]],
      more: (time) => { const [pitch, roll] = tilt(time); return { hips: [pitch, 0, roll] }; },
      leftFoot: foot(1, turn === 0, turn), rightFoot: foot(-1, turn !== 0, turn), ...both(arms),
    });
  };
  const FALLS = {
    front: falls(0, [[0, [0]]], [[0.1, [10, 0]], [0.3, [-14, 0]], [0.6, [-58, 0]]]),
    left: falls(90, [[0, [-90]], [0.05, [-90]], [0.35, [-45]], [0.65, [-12]], [0.88, [0]]], [[0.1, [4, -10]], [0.3, [-8, 20]], [0.6, [-52, 14]]]),
  };
  for (const [side, falling] of Object.entries(FALLS)) {
    const { seconds, poseAt } = thrown(falling, lies, "wake-up-back", 4.4, FLIGHT.lasts);
    const [{ travel, turn }, movement] = towards(FROM[side], seconds, -(end + 0.42), poseAt);
    const facts = { ...RUN_DOWN, seconds, gun: [[0, "side"], [seconds - 0.3, "right"]] };
    make(`run-down-${side}`, { ...facts, travel, turn }, movement);
    if (side === "left") make("run-down-right", { ...facts, travel: [-travel[0], travel[1], travel[2]], turn: -turn }, (time) => mirrored(movement(time)));
  }
}
{
  // The hips go first, with the back bent and the head left behind, and then it lands on its front.
  const end = FLIGHT.goes - 0.1;
  const lies = { ...moved(ON_FRONT, [0, 0, end]), from: [0, 0, end] };
  const foot = (m, isLate) => [
    [0, startsAt(m, 0)], [0.05, startsAt(m, 0)], [0.2, trails(m, 1, [0.15, isLate ? 0.2 : 0.32, -0.34], 40, [m * 0.2, -0.3, 1])], [0.42, trails(m, 1, [0.18, isLate ? 0.55 : 0.8, -0.62], 80, [m * 0.2, -0.8, 0.6])], [0.65, trails(m, 1, [0.2, isLate ? 0.85 : 1, -0.6], 110, [m * 0.2, -1, 0.3])],
    [0.88, trails(m, 1, [0.2, isLate ? 0.62 : 0.42, -0.62], 112, [m * 0.2, -1, 0.2])], [1.08, trails(m, 1, [0.2, 0.2, -0.76], 112, [m * 0.4, -0.8, 0.2])], [FLIGHT.lasts, lies[m > 0 ? "leftFoot" : "rightFoot"]],
  ];
  const lands = (m) => world({ at: [m * 0.3, 0.09, end + 0.68], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.3, -0.3], fist: 4 });
  const arms = (m) => [
    [0, loose(m)], [0.14, hand(m, [0.5, 1.4, 0.05], [0.7, 0.6, 0], [0, -0.3, 1], [0.8, -0.8, -0.4])], [0.34, hand(m, [0.54, 1.5, 0.02], [0.8, 0.5, 0.1], [0, -0.3, 1], [0.7, -0.6, -0.5])], [0.62, hand(m, [0.28, 1.52, 0.5], [0, 0.5, 0.9], [0, -0.7, 0.8], [1, -0.4, 0])], [0.88, lands(m)], [1.08, lands(m)], [FLIGHT.lasts, lies[m > 0 ? "leftHand" : "rightHand"]],
  ];
  const tilt = keys([0, [0]], [0.1, [-14]], [0.3, [8]], [0.6, [56]], [0.88, [84]], [1.08, [90]], [FLIGHT.lasts, [88]]);
  const falls = acting({
    place: (time) => { const [gone, up] = flight(time); return [0, up, gone]; },
    moves: [[0, REST], [0.1, [0, -12, -18, 0, 0]], [0.3, [0, -8, -10, 0, 0]], [0.6, [0, 4, -22, 0, 0]], [0.88, [0, -4, -24, 0, 0]], [FLIGHT.lasts, [0, -1, -4, 50, 0]]],
    more: (time) => ({ hips: [tilt(time)[0], 0, 0] }), leftFoot: foot(1, false), rightFoot: foot(-1, true), ...both(arms),
  });
  const { seconds, poseAt } = thrown(falls, lies, "wake-up-front", 4, FLIGHT.lasts);
  const [{ travel, turn }, movement] = leading(seconds, [0, end, 0], 0, poseAt);
  make("run-down-behind", { ...RUN_DOWN, seconds, gun: [[0, "side"], [seconds - 0.3, "right"]], travel, turn }, movement);
}
