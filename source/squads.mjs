// What squads do together: more signs, and hands for each other.
import { LOWERED, READY, under } from "./basics.mjs";
import { BENDS, BENT, hand, kneeling, stands, upper, whole } from "./moments.mjs";
import { above, add, animations, keys, make, track, travelling, world } from "./rig.mjs";
import { gunUntil, handOver, inWorld, LOOSE, trunk } from "./together.mjs";

const HELD = { ...READY, up: [0, 1, 0] };
const LOW = { ...LOWERED, up: [0, 1, 0] };
const STILL = [0, 1, 0, 0, 0];

/** A sign of the left hand, with the gun low in the right one. */
const sign = (name, seconds, left, moves) => upper(name, seconds, { moves: [[0, STILL], ...moves, [seconds, STILL]], left: [[0, under(HELD)], ...left, [seconds, under(HELD)]], gun: track([0, HELD], [0.3, LOW], [seconds - 0.4, LOW], [seconds, HELD]) });
const lips = hand([0.075, 1.375, 0.22], [-0.1, 1, -0.05], [-0.9, 0, 0.1], [0.9, -0.9, 0], "one");
sign("signal-quiet", 1.8, [[0.35, lips], [0.7, { ...lips, at: add(lips.at, [0, 0.015, 0.015]) }], [1.3, lips]], [[0.35, [0, 7, 6, 20, 0]], [0.8, [0, 7, 6, 20, 0]], [1.3, [0, 7, 6, -14, 0]]]);
{
  const fist = hand([0.34, 1.62, 0.16], [0, 1, 0.05], [0, 0, 1], [1, -0.7, 0], 75);
  /** Fingers that go up from the fist, with a push so that it is seen from far away. */
  const shows = (count, from) => [[from, { ...fist, fist: count }], [from + 0.13, { ...fist, at: add(fist.at, [0, 0.09, 0.02]), fist: count }], [from + 0.28, { ...fist, fist: count }]];
  const chop = [{ ...fist, at: [0.28, 1.72, 0.08], fist: "flat" }, hand([0.2, 1.3, 0.42], [0, -0.1, 1], [-0.9, -0.2, 0], [0.9, -0.8, 0], "flat")];
  sign("signal-countdown", 2.6, [...shows("three", 0.35), ...shows("two", 0.77), ...shows("one", 1.19), [1.65, chop[0]], [1.8, chop[1]], [2.1, chop[1]]], [[0.35, [0, 2, 0, 24, 0]], [1.3, [0, 2, 0, 24, 0]], [1.6, [0, 0, 0, 4, 0]], [1.8, [0, 9, -4, 0, 0]], [2.1, [0, 9, -4, 0, 0]]]);
  for (const count of ["one", "two", "three"]) sign(`signal-${count}`, 1.8, [[0.3, fist], ...shows(count, 0.45), [1.4, { ...fist, fist: count }]], [[0.35, [0, 2, 0, 24, 0]], [1.4, [0, 2, 0, 24, 0]]]);
  const spread = (x, y) => hand([x, y, 0.3], [0.1, 0.9, 0.4], [0, -0.4, 1], [0.9, -0.9, 0], "open");
  sign("signal-many", 2.2, [[0.35, spread(0.24, 1.5)], [0.6, { ...spread(0.24, 1.44), fist: "fist" }], [0.85, spread(0.38, 1.52)], [1.1, { ...spread(0.38, 1.46), fist: "fist" }], [1.35, spread(0.2, 1.54)], [1.6, { ...spread(0.2, 1.48), fist: "fist" }]], [[0.35, [0, 3, 0, 24, 0]], [1.6, [0, 3, 0, 24, 0]]]);
  const circle = (t) => hand([0.22 + Math.cos(t) * 0.13, 1.88, 0.05 + Math.sin(t) * 0.13], [0, 1, 0], [-0.7, 0, 0.7], [1, -0.3, 0], "one");
  sign("signal-regroup", 2.4, Array.from({ length: 13 }, (_, i) => [0.35 + i * 0.125, circle((i / 4) * 2 * Math.PI)]), [[0.35, [0, 0, 0, 26, 0]], [1.1, [0, 0, 0, -20, 0]], [1.8, [0, 0, 0, 10, 0]]]);
}
{
  // Two fingers at the eyes, and then to where somebody is.
  const eyes = hand([0.12, 1.46, 0.27], [-0.35, 0.8, -0.45], [-0.3, -0.7, -0.6], [1, -0.7, 0], "two");
  const out = hand([0.22, 1.46, 0.42], [0.05, 0.05, 1], [-0.4, -0.9, 0], [0.8, -1, 0], "two");
  sign("signal-enemy-seen", 2, [[0.35, eyes], [0.6, eyes], [0.85, out], [1, { ...out, at: add(out.at, [0, 0, -0.06]) }], [1.12, out], [1.5, out]], [[0.35, [0, 2, 2, 22, 0]], [0.65, [0, 2, 2, 22, 0]], [0.9, [0, 6, -4, 4, 0]], [1.5, [0, 6, -4, 4, 0]]]);
  // On the shoulder of whoever stands 0.6 m ahead, with the back turned: ready.
  const on = (fist) => hand([0.1, 1.46, 0.42], [-0.1, -0.1, 1], [0, -1, 0], [0.9, -0.8, 0], fist);
  sign("squeeze-shoulder", 1.6, [[0.35, on(5)], [0.5, on(50)], [0.7, on(15)], [0.85, on(55)], [1.15, on(20)]], [[0.35, [0, 6, 0, 6, 0]], [1.15, [0, 6, 2, 6, 0]]]);
}
{
  // The magazine leaves the hand at 0.62 seconds, and is there 0.45 seconds later. They look at each other over 3 metres.
  const seconds = 1.6;
  const low = hand([0.24, 0.98, 0.02], [0, -0.4, 0.9], [0, 0.9, 0.4], [0.7, -0.4, -1], 45);
  sign("toss-magazine", seconds, [[0.35, low], [0.5, low], [0.64, hand([0.2, 1.36, 0.44], [0, 0.5, 0.9], [0, 0.9, -0.5], [0.7, -1, 0], -10)], [0.95, hand([0.2, 1.36, 0.42], [0, 0.4, 0.9], [0, 0.9, -0.4], [0.7, -1, 0], 0)]], [[0.35, [0, 7, 4, 0, 0]], [0.62, [0, 1, -10, 0, 0]], [0.95, [0, 1, 0, 0, 0]]]);
  const ready = hand([0.16, 1.32, 0.38], [0, 0.5, 0.85], [0, 0.8, -0.6], [0.8, -1, 0], "open");
  const got = { ...ready, at: [0.14, 1.24, 0.28], fist: 55 };
  sign("catch-magazine", seconds, [[0.5, ready], [1, ready], [1.08, { ...got, at: [0.15, 1.3, 0.34] }], [1.2, got], [1.35, { ...got, at: [0.2, 1.05, 0.12] }]], [[0.4, [0, 3, -6, 0, 0]], [0.75, [0, 1, -16, 0, 0]], [1.08, [0, 5, 6, 0, 0]], [1.3, [0, 4, 12, 0, 0]]]);
}

// -- Up a wall ----------------------------------------------------------------

/** How high whoever is lifted gets, so that the hands have a ledge that is 1.85 m above the feet. */
export const LIFTED = 1.05;
{
  // The hands are a step before the knees. The other one looks the same way over the head of the first, who has the back to the wall.
  const [seconds, far] = [2.6, 0.5];
  const lift = keys([0, [0.5]], [0.75, [0.5]], [1.1, [0.47]], [1.75, [LIFTED]], [2.1, [LIFTED]], [seconds, [LIFTED]]);
  const step_ = (m) => (time) => world(hand([m * 0.07, Math.max(0.46, lift(time)[0] - 0.04), 0.31], [-m * 0.9, 0.1, 0.5], [0, 1, 0], [m * 0.9, -0.6, -0.6], 15));
  whole("boost-up", seconds, {
    place: [[0, [0, 0.84, 0]], [0.5, [0, 0.62, -0.05]], [1.1, [0, 0.58, -0.05]], [1.75, [0, 0.83, -0.02]], [2.15, [0, 0.84, -0.02]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.5, [24, 14, 0, 0, 0]], [1.1, [26, 14, -4, 0, 0]], [1.75, [0, -2, -14, 0, 0]], [2.15, [0, -2, -26, 0, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1)], [0.15, stands(1)], [0.4, stands(1, 0.2, -0.02, 16)]], rightFoot: [[0, stands(-1)], [0.35, stands(-1)], [0.6, stands(-1, 0.2, -0.06, 16)]],
    left: [[0, LOOSE.leftHand], [0.5, step_(1)], [1.1, step_(1)], [1.75, step_(1)], [2.05, step_(1)], [seconds, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.5, step_(-1)], [1.1, step_(-1)], [1.75, step_(-1)], [2.05, step_(-1)], [seconds, LOOSE.rightHand]],
  }, { partners: [{ animation: "boost-up-boosted", at: [0, far], turn: 180 }] });
  const travel = [0, 0.2, LIFTED];
  const wall = travel[1];
  const hang = animations["ledge-hang"].poseAt(0);
  const up = (it) => ({ ...it, at: add(it.at, [0, LIFTED, wall]) });
  const rises = keys([0, [0.84, 0]], [0.5, [0.84, 0]], [0.9, [0.8, 0.02]], [1.1, [0.79, 0.04]], [1.75, [1.72, 0.14]], [2.1, [1.86, 0.14]], [seconds, [0.84 + LIFTED, wall - 0.06]]);
  const moves = keys([0, STILL], [0.6, [8, 6, 16, 0, 0]], [1.1, [16, 6, -20, 0, 0]], [1.75, [4, 0, -30, 0, 0]], [seconds, [5, 2, -14, 0, 0]]);
  const foot = track([0, stands(-1)], [0.55, stands(-1)], [0.75, { at: [-0.05, 0.66, 0.14], turn: [6, -4], knee: [-0.3, 0.2, 1] }], [0.95, { at: [-0.02, 0.595, 0.19], turn: [0, 0], knee: [-0.3, 0.2, 1] }], [1.1, { at: [-0.02, 0.565, 0.19], turn: [0, 0], knee: [-0.3, 0.1, 1] }], [1.75, { at: [-0.02, LIFTED + 0.095, 0.19], turn: [6, 0], knee: [-0.2, 0, 1] }], [2.05, { at: [-0.02, LIFTED + 0.095, 0.19], turn: [16, 0], knee: [-0.2, 0, 1] }], [seconds, up({ ...hang.rightFoot })]);
  const other = track([0, stands(1)], [1, stands(1)], [1.2, { ...stands(1), at: [0.13, 0.2, -0.05], turn: [40, 6] }], [1.75, { at: [0.15, 0.95, 0.0], turn: [35, 6], knee: [0.3, 0, 1], toes: 0 }], [seconds, up({ ...hang.leftFoot })]);
  const holds = keys([1.35, [0]], [1.8, [1]]);
  const shoulder = (m) => track([0, inWorldOf(LOOSE[m > 0 ? "leftHand" : "rightHand"])], [0.45, inWorldOf(LOOSE[m > 0 ? "leftHand" : "rightHand"])], [0.7, hand([m * 0.18, 1.4, 0.42], [0, 0.1, 1], [0, -1, 0], [m, -0.7, 0], 30)], [1.1, hand([m * 0.18, 1.2, 0.42], [0, 0.1, 1], [0, -1, 0], [m, -0.4, 0], 30)], [1.35, hand([m * 0.2, 1.9, 0.3], [0, 1, 0.3], [0, -0.2, 1], [m, -0.7, 0.3], 0)], [1.7, hand([m * 0.2, 2.7, 0.3], [0, 1, 0.3], [0, -0.2, 1], [m, -0.7, 0.3], 0)]);
  function inWorldOf(it) { return { at: it.at, fingers: it.fingers, palm: it.palm, elbow: it.elbow }; }
  const [left, right] = [shoulder(1), shoulder(-1)];
  make("boost-up-boosted", { part: "whole", seconds, travel, next: "ledge-hang", blend: 0.25, gun: [[0, "side"]] }, travelling(seconds, travel, (time) => {
    const [y, z] = rises(time);
    const pose = { ...trunk(moves(time)), place: above([0, y, z]), leftFoot: other(time), rightFoot: foot(time) };
    const [t] = holds(time);
    pose.leftHand = { ...handOver(world({ ...left(time) }), up(hang.leftHand), t), fist: 25 + 20 * t };
    pose.rightHand = { ...handOver(world({ ...right(time) }), up(hang.rightHand), t), fist: 25 + 20 * t };
    return pose;
  }));
}
{
  // The one above kneels at the edge with an arm down. The other one hangs there, and has that arm for the first half of the way.
  const pulled = animations["ledge-pull-up"];
  const seconds = pulled.seconds;
  // Seen from above: the wall is 0.3 m behind the edge that the one below looks at, and both look at each other.
  const [far, deep] = [0.62, 1.85];
  const wrist = track([0, { at: [0.2, 1.84, 0.24], fingers: [0, 0.6, 0.8], palm: [-0.9, -0.2, 0], elbow: [0.6, -1, 0], fist: 50 }], [0.4, { at: [0.2, 1.84, 0.24], fingers: [0, 0.8, 0.6], palm: [-0.9, 0, 0.2], elbow: [0.6, -1, 0], fist: 50 }], [1.15, { at: [0.2, 2.08, 0.26], fingers: [0, 0.8, 0.6], palm: [-0.9, 0, 0.2], elbow: [0.7, -1, 0], fist: 50 }], [1.6, { at: [0.2, 2.4, 0.36], fingers: [0, 0.6, 0.8], palm: [-0.9, 0, 0.2], elbow: [0.7, -1, 0], fist: 50 }]);
  const has = keys([0, [0]], [0.3, [1]], [1.6, [1]], [2, [0]]);
  make("pull-up-wall-pulled", { part: "whole", seconds, travel: pulled.travel, next: "idle", blend: 0.2, gun: gunUntil(seconds) }, (time) => {
    const base = pulled.poseAt(time);
    const back = [0, (pulled.travel[2] * time) / seconds, (pulled.travel[1] * time) / seconds];
    const [t] = has(time);
    const at = wrist(time);
    return { ...base, leftHand: { ...handOver(base.leftHand.in === "world" ? base.leftHand : inWorld(base, base.leftHand), world({ ...at, at: add(at.at, back.map((v) => -v)) }), t), fist: 45 } };
  });
  const reach = (time) => { const it = wrist(time); return world({ at: [-0.2, Math.max(-0.1, it.at[1] - deep + 0.05), far + 0.3 - it.at[2] - 0.16], fingers: [0, -0.8, 0.6], palm: [0.9, 0, 0], elbow: [-1, 0.3, -0.4], fist: 50 }); };
  whole("pull-up-wall", seconds, {
    place: [[0, [0, 0.42, 0.02]], [0.4, [0, 0.4, 0.04]], [1.15, [0, 0.43, -0.04]], [1.7, [0, 0.479, -0.08]], [2.3, [0, 0.479, -0.08]], [seconds, [0, 0.84, 0]]],
    moves: [[0, [46, 24, -30, -10, -4]], [0.4, [50, 26, -34, -10, -6]], [1.15, [38, 18, -28, -8, 0]], [1.7, [10, 8, -8, 0, 0]], [2.3, [8, 6, 0, 0, 0]], [seconds, STILL]],
    leftFoot: kneeling(2.3).leftFoot.filter(([t]) => t >= 0.4), rightFoot: kneeling(2.3).rightFoot.filter(([t]) => t >= 0.5),
    right: [[0, reach], [0.4, reach], [1.15, reach], [1.55, reach], [2.1, LOOSE.rightHand]], left: [[0, world(hand([0.3, 0.42, 0.24], [-0.2, -0.2, 0.9], [0, -1, 0], [1, 0, -0.4], 15))], [2, world(hand([0.3, 0.42, 0.24], [-0.2, -0.2, 0.9], [0, -1, 0], [1, 0, -0.4], 15))], [2.8, LOOSE.leftHand]],
  }, { partners: [{ animation: "pull-up-wall-pulled", at: [0, far], turn: 180 }] });
}
{
  // On one knee: a line, a corner, a cross, and up to those who look on.
  const seconds = 5.2;
  const draws = (x, z, lift = 0) => world(hand([x, 0.17 + lift, z], [0.2, -0.7, 0.6], [0.6, -0.4, -0.6], [-1, 0.4, -0.4], "point"));
  whole("draw-in-dirt", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, BENDS], [4.4, BENDS], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, BENT], [1.7, add(BENT, [0, 0, 6, -6, 0])], [2.1, [34, 14, -32, 20, 0]], [2.5, [34, 14, -32, -16, 0]], [2.8, BENT], [3.7, add(BENT, [0, 0, 4, 6, 0])], [4.1, [30, 12, -34, 0, 0]], [4.4, [30, 12, -34, 0, 0]], [seconds, STILL]],
    ...kneeling(4.4), right: [[0, LOOSE.rightHand], [0.7, draws(-0.3, 0.4)], [1.3, draws(0.02, 0.46)], [1.7, draws(0.04, 0.66)], [2.1, draws(-0.02, 0.6, 0.1)], [2.6, draws(-0.1, 0.52, 0.08)], [2.85, draws(-0.2, 0.52)], [3.1, draws(-0.1, 0.62)], [3.25, draws(-0.1, 0.52, 0.05)], [3.4, draws(-0.1, 0.52)], [3.65, draws(-0.2, 0.62)], [4, draws(-0.15, 0.57, 0.1)], [4.4, draws(-0.15, 0.55, 0.12)], [seconds, LOOSE.rightHand]],
    left: [[0, LOOSE.leftHand], [0.6, world(hand([0.17, 0.62, 0.2], [-0.4, -0.4, 0.8], [0, -1, 0], [1, 0, -0.5], 20))], [4.4, world(hand([0.17, 0.62, 0.2], [-0.4, -0.4, 0.8], [0, -1, 0], [1, 0, -0.5], 20))], [seconds, LOOSE.leftHand]],
  });
}
