// Soldiers who are not sure: they hesitate, look again, fumble and get stuck.
import { LOWERED, POUCH, READY, SHOULDERED, SIDEWAYS, SIGHTED, under } from "./basics.mjs";
import { BENDS, BENT, hand, kneeling, stands, upper, whole } from "./moments.mjs";
import { add, keys, make, track, wave, world } from "./rig.mjs";
import { LOOSE, treads } from "./together.mjs";

const HELD = { ...READY, up: [0, 1, 0] };
const LOW = { ...LOWERED, up: [0, 1, 0] };
const STILL = [0, 1, 0, 0, 0];

{
  // Has the sights on somebody, sees who it is, drops the barrel and holds up a hand.
  const open = hand([0.3, 1.42, 0.34], [0.1, 0.95, 0.2], [0, 0.2, 1], [0.9, -1, 0], "open");
  const [gun, left, head] = [track([0, SHOULDERED], [0.45, SHOULDERED], [0.85, LOW], [2.1, LOW], [2.6, HELD]), track([0, under(SHOULDERED)], [0.45, under(SHOULDERED)], [0.95, open], [1.2, { ...open, at: add(open.at, [0, 0.03, 0.02]) }], [1.8, open], [2.6, under(HELD)]), keys([0, [0, 0, 1, 0]], [0.4, [0, 0, 1, 0]], [0.6, [-14, 0, 0.8, 0]], [1, [6, 0, 0, 0]], [1.3, [-2, 10, 0, 0]], [1.5, [0, -10, 0, 0]], [1.7, [0, 6, 0, 0]], [2.6, [0, 0, 0, 1]])];
  make("lower-gun-at-friend", { part: "torso", seconds: 2.6, blend: 0.12 }, (time) => {
    const [nod, look, aims, holds] = head(time);
    const body = Object.fromEntries(Object.entries(SIGHTED).map(([bone, turn]) => [bone, turn.map((v, i) => v * aims + (SIDEWAYS[bone]?.[i] ?? 0) * holds)]));
    return { ...body, neck: add(body.neck, [nod * 0.4, look * 0.4, 0]), head: add(body.head, [nod * 0.6, look * 0.6, 0]), gun: gun(time), leftHand: left(time) };
  });
}
{
  // Looks past something on the left, goes on, and is back there at once.
  const list = (m) => [[0, STILL], [0.35, [0, 1, 0, m * 42, 0]], [0.6, [0, 1, 0, m * 42, 0]], [0.95, [0, 1, 2, -m * 6, 0]], [1.25, [0, 1, 2, -m * 6, 0]], [1.4, [0, 7, -4, m * 50, 0]], [1.55, [0, 9, 0, m * 48, 0]], [2.2, [0, 11, 0, m * 48, m * 6]], [2.7, STILL]];
  for (const [side, m] of [["left", 1], ["right", -1]]) upper(`double-take-${side}`, 2.7, { moves: list(m), left: [[0, under(HELD)]], gun: track([0, HELD], [1.25, HELD], [1.42, { ...HELD, at: add(HELD.at, [0, 0.06, 0.02]) }], [2.2, { ...HELD, at: add(HELD.at, [0, 0.04, 0.02]) }], [2.7, HELD]) }, { blend: 0.15 });
}
{
  // It was nothing: the free hand goes up and falls, with the head to one side.
  const up = hand([0.38, 1.26, 0.22], [0.5, 0.1, 0.8], [0, 1, 0.1], [0.4, -1, -0.4], "open");
  upper("shrug-off", 1.8, { moves: [[0, STILL], [0.4, [0, -2, -4, 10, 12]], [0.8, [0, -2, -4, -8, 12]], [1.2, [0, 2, 8, 0, 0]], [1.8, STILL]], left: [[0, under(HELD)], [0.4, up], [0.8, { ...up, at: add(up.at, [0.02, 0.05, 0]) }], [1.15, { ...LOOSE.leftHand }], [1.8, under(HELD)]], gun: track([0, HELD], [0.4, LOW], [1.2, LOW], [1.8, HELD]) });
  // Holds the breath, with a hand behind the ear that is turned to it.
  const ear = hand([0.21, 1.57, 0.06], [-0.1, 1, 0.1], [-0.3, 0, 1], [1, -0.7, 0.2], 5);
  const listens = [0, 5, 6, -34, 8];
  upper("cup-ear", 3.4, { moves: [[0, STILL], [0.5, listens], [1.4, add(listens, [0, 2, 2, 0, 3])], [1.7, add(listens, [0, 2, 2, 0, 3])], [2.2, add(listens, [0, 0, 0, -10, 0])], [2.8, add(listens, [0, 0, 0, -10, 0])], [3.4, STILL]], left: [[0, under(HELD)], [0.5, ear], [2.8, ear], [3.4, under(HELD)]], gun: track([0, HELD], [0.5, LOW], [2.8, LOW], [3.4, HELD]) }, { blend: 0.25 });
  const eyes = (x, y = 1.55) => hand([x, y, 0.17], [-0.7, 0.6, 0], [-0.3, 0, -1], [1, -0.7, 0.2], 55);
  upper("rub-eyes", 2.6, { moves: [[0, STILL], [0.4, [0, 5, 16, 0, 0]], [1.5, [0, 5, 14, 0, 4]], [1.75, [0, 0, -4, 0, 0]], [1.95, [0, 4, 0, 10, 0]], [2.2, [0, 4, 0, -6, 0]], [2.6, STILL]], left: [[0, under(HELD)], [0.4, eyes(0.08)], [0.6, eyes(0.05, 1.56)], [0.8, eyes(0.09, 1.54)], [1, eyes(0.02, 1.56)], [1.2, eyes(-0.01, 1.54)], [1.4, eyes(0.03, 1.56)], [1.7, { ...eyes(0.16), at: [0.24, 1.4, 0.2] }], [2.6, under(HELD)]], gun: track([0, HELD], [0.4, LOW], [1.8, LOW], [2.6, HELD]) });
}
{
  // Down on one knee at a footprint: a finger in it, a look along it, and up again.
  const seconds = 4.4;
  const mark = (x, z) => world(hand([x, 0.08, z], [-0.2, -0.6, 0.8], [0, -0.8, -0.6], [1, 0.5, -0.3], "point"));
  whole("study-tracks", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, BENDS], [2.2, BENDS], [2.8, [0, 0.479, -0.03]], [3.6, [0, 0.479, -0.03]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, BENT], [1.2, add(BENT, [0, 0, 6, 8, 0])], [2.2, add(BENT, [0, 0, -4, -6, 0])], [2.8, [10, 8, -8, 4, 0]], [3.3, [8, 6, -14, 26, 0]], [3.6, [8, 6, -14, 20, 0]], [seconds, STILL]],
    ...kneeling(3.6), left: [[0, LOOSE.leftHand], [0.7, mark(0.05, 0.42)], [1.1, mark(0.02, 0.46)], [1.4, mark(-0.04, 0.44)], [1.7, mark(0.0, 0.6)], [2.1, mark(0.04, 0.6)], [2.7, hand([0.12, 1.2, 0.26], [-0.6, 0.6, 0.4], [0, 0.4, -1], [0.8, -1, 0], 50)], [3.4, hand([0.13, 1.2, 0.26], [-0.6, 0.6, 0.4], [0, 0.4, -1], [0.8, -1, 0], 60)], [seconds, LOOSE.leftHand]],
    more: () => ({ gun: { at: [-0.24, 1.02, 0.16], along: [0.1, -0.35, 0.95], up: [0, 1, 0.3], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]] });
}
{
  // The handle is where open-door has it. The hand goes there, stops, comes back, and stays there the second time.
  const seconds = 3.2;
  const handle = (z, y = 1.02) => world(hand([0.24, y, z], [-0.3, 0, 0.95], [0, -1, 0.1], [0.9, -0.6, -0.4], 20));
  whole("hesitate-at-door", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, [0, 0.82, 0.05]], [1.2, [0, 0.82, -0.02]], [2, [0, 0.82, -0.01]], [2.5, [0, 0.82, 0.05]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, [5, 5, 10, 10, 0]], [0.95, [4, 5, 8, 10, 0]], [1.3, [-2, 0, -2, -16, 0]], [1.7, [0, -3, -10, 0, 0]], [2, [0, 6, 14, 0, 0]], [2.5, [5, 6, 6, 8, 10]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.6, handle(0.52)], [0.95, handle(0.55)], [1.2, handle(0.4, 1.08)], [1.7, handle(0.36, 1.06)], [2, handle(0.38, 1.06)], [2.45, handle(0.56)], [2.8, handle(0.56)], [seconds, LOOSE.leftHand]],
    more: () => ({ gun: { at: [-0.2, 1.1, 0.2], along: [0.2, -0.2, 1], up: [0, 1, 0.2], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]] });
}
{
  // The new magazine misses, slips and falls. A look after it, and another one from the pouch.
  const seconds = 3.6;
  const open = { at: [-0.12, 1.2, 0.18], along: [0.42, 0.22, 0.87], up: [-0.35, 1, 0], elbow: READY.elbow };
  const well = under(open, [0, -0.1, 0.15]);
  const misses = (by) => ({ ...well, at: add(well.at, by) });
  const pouch = { elbow: [0.6, -1, -0.4], ...POUCH };
  const gun = track([0, HELD], [0.25, open], [2.95, open], [3.03, { ...open, at: add(open.at, [0, 0.035, 0]) }], [3.15, open], [seconds, HELD]);
  const left = track([0, under(HELD)], [0.35, well], [0.5, misses([0.08, -0.14, 0])], [0.75, pouch], [0.95, pouch], [1.25, misses([0.04, -0.05, 0.03])], [1.35, misses([-0.02, -0.02, 0.05])], [1.45, misses([0.05, -0.04, -0.03])], [1.55, misses([0.1, -0.02, 0.05])], [1.7, { ...misses([0.14, -0.18, 0.08]), fist: -15 }], [1.95, { ...misses([0.12, -0.12, 0.06]), fist: -15 }], [2.25, pouch], [2.45, pouch], [2.8, misses([0.03, -0.06, 0])], [2.98, well], [3.15, well], [seconds, under(HELD)]);
  const head = keys([0, [0, 0, 0]], [0.3, [18, 6, 0]], [1.6, [26, 8, 0]], [1.75, [36, 16, 0]], [2.05, [36, 16, 0]], [2.25, [-6, -8, 0]], [2.5, [20, 8, 0]], [3.1, [16, 4, 0]], [seconds, [0, 0, 0]]);
  make("fumble-magazine", { part: "torso", seconds, blend: 0.12 }, (time) => {
    const [nod, look, tilt] = head(time);
    const shakes = Math.sin(time * 46) * 0.004 * Math.min(1, time * 4, (seconds - time) * 3);
    const hand_ = left(time);
    return { ...SIDEWAYS, neck: [nod * 0.4, 10 + look * 0.4, tilt], head: [nod * 0.6, 16 + look * 0.6, tilt], gun: gun(time), leftHand: { ...hand_, at: add(hand_.at, [shakes, shakes, 0]) } };
  });
}
{
  // One walks into the back of the other one, who turns the head. A hand says sorry.
  const seconds = 1.8;
  const sorry = hand([0.26, 1.36, 0.28], [0, 0.9, 0.3], [0, 0.1, 1], [0.8, -1, 0], "open");
  whole("bump-into", seconds, {
    place: [[0, [0, 0.84, 0.04]], [0.14, [0, 0.82, 0.1]], [0.45, [0, 0.8, -0.16]], [0.8, [0, 0.83, -0.18]], [seconds, [0, 0.84, -0.18]]],
    moves: [[0, [4, 4, 0, 0, 0]], [0.14, [6, 8, -8, 24, 0]], [0.4, [-6, -4, 8, 0, 0]], [0.8, [2, 5, 8, 0, 6]], [1.3, [2, 5, 10, 0, 6]], [seconds, STILL]],
    leftFoot: treads(1, [0.13, 0], [0.42, 0.14, -0.26], [seconds, 0.13, -0.23]), rightFoot: treads(-1, [-0.13, -0.05], [0.75, -0.13, -0.23]),
    left: [[0, LOOSE.leftHand], [0.16, hand([0.2, 1.3, 0.3], [0, 0.7, 0.6], [0, 0, 1], [0.8, -1, 0], -10)], [0.6, sorry], [0.8, { ...sorry, at: [0.27, 1.4, 0.3] }], [1.2, sorry], [seconds, LOOSE.leftHand]],
    more: () => ({ gun: { at: [-0.2, 1.08, 0.18], along: [0.25, -0.5, 0.85], up: [0, 1, 0.3], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]], blend: 0.1, travel: [0, -0.18], partners: [{ animation: "bump-into-bumped", at: [0, 0.52], turn: 0 }] });
  whole("bump-into-bumped", seconds, {
    place: [[0, [0, 0.84, 0]], [0.12, [0, 0.84, 0]], [0.35, [0, 0.8, 0.2]], [0.7, [0, 0.83, 0.18]], [seconds, [0, 0.84, 0.18]]],
    moves: [[0, STILL], [0.12, [0, 0, 0, 0, 0]], [0.25, [10, 8, -22, 0, 0]], [0.6, [2, 2, 0, 40, 0]], [0.9, [0, 0, 0, 68, -4]], [1.3, [0, 0, 4, 68, -4]], [seconds, STILL]],
    leftFoot: treads(1, [0.13, -0.05], [0.4, 0.13, 0.28], [1.7, 0.13, 0.13]), rightFoot: treads(-1, [-0.13, -0.05], [0.75, -0.13, 0.1]),
    more: () => ({ gun: { at: [-0.2, 1.08, 0.18], along: [0.25, -0.5, 0.85], up: [0, 1, 0.3], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]], blend: 0.1, travel: [0, 0.18] });
}
{
  // Stands there with the gun at the chest, breathes fast, and looks at nothing.
  const seconds = 2.4;
  const hugged = { at: [-0.08, 1.24, 0.17], along: [0.5, 0.45, 0.72], up: [-0.3, 1, 0], elbow: [-0.7, -1, -0.3] };
  const trembles = (time, by) => [Math.sin((time / seconds) * 2 * Math.PI * 26) * by, Math.sin((time / seconds) * 2 * Math.PI * 31) * by, 0];
  upper("freeze-panic", seconds, {
    moves: (time) => [0, 6 - wave((3 * time) / seconds) * 2, 4 + wave((3 * time) / seconds) * 2, wave(time / seconds) * 7, Math.sin((time / seconds) * 2 * Math.PI * 24) * 0.6],
    left: [[0, (time) => { const it = under(hugged); return { ...it, at: add(it.at, trembles(time, 0.004)) }; }]], gun: (time) => ({ ...hugged, at: add(hugged.at, trembles(time, 0.004)) }),
  }, { repeats: true, blend: 0.25 });
}
{
  // Both hands on the shoulders of somebody who has frozen, three shakes, and a slap on the arm.
  const [seconds, far] = [3, 0.62];
  const shakes = keys([0, [0]], [0.5, [0]], ...[0, 1, 2].flatMap((i) => [[0.62 + i * 0.34, [-1]], [0.79 + i * 0.34, [1]]]), [1.75, [0]], [seconds, [0]]);
  const on = (m) => (time) => { const [t] = shakes(time); return world(hand([m * 0.19, 1.43, far - 0.05 + t * 0.045], [-m * 0.1, 0.3, 0.9], [-m * 0.6, -0.7, 0.3], [m, -0.8, 0], 45)); };
  whole("shake-friend", seconds, {
    place: (time) => [0, 0.82, 0.04 + shakes(time)[0] * 0.02], moves: (time) => add(keys([0, STILL], [0.45, [6, 6, 2, 0, 0]], [1.8, [6, 6, 4, 0, 0]], [2.3, [4, 5, 0, 0, 10]], [seconds, STILL])(time), [shakes(time)[0] * 3, shakes(time)[0] * 2, 0, 0, 0]),
    leftFoot: [[0, stands(1, 0.15, 0.1, 8)]], rightFoot: [[0, stands(-1, 0.14, -0.14, 14)]],
    left: [[0, LOOSE.leftHand], [0.45, on(1)], [1.7, on(1)], [2.6, on(1)], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.45, on(-1)], [1.85, on(-1)], [2.05, world(hand([-0.42, 1.4, far - 0.12], [0.2, 0.5, 0.8], [0.9, 0, 0.1], [-1, -0.7, 0], 0))], [2.18, world(hand([-0.27, 1.3, far - 0.02], [0.3, 0.4, 0.8], [0.9, 0, 0.1], [-1, -0.7, 0], 0))], [2.5, world(hand([-0.27, 1.3, far - 0.02], [0.3, 0.4, 0.8], [0.9, 0, 0.1], [-1, -0.7, 0], 0))], [seconds, LOOSE.rightHand]],
  }, { partners: [{ animation: "shake-friend-shaken", at: [0, far], turn: 180 }] });
  whole("shake-friend-shaken", seconds, {
    place: (time) => [0, 0.83, -shakes(time)[0] * 0.03], moves: (time) => add(keys([0, [0, 6, 8, 0, 0]], [0.5, [0, 5, 6, 0, 0]], [1.7, [0, 3, 0, 0, 0]], [2.0, [0, 1, -6, 0, 0]], [2.4, [0, 1, 8, 0, 0]], [2.65, [0, 1, -4, 0, 0]], [seconds, STILL])(time), [-shakes(time)[0] * 5, -shakes(time)[0] * 5, shakes(time)[0] * 14, 0, 0]),
    more: () => ({ gun: { at: [-0.2, 1.06, 0.16], along: [0.25, -0.7, 0.65], up: [0, 0.8, 0.6], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]] });
}
