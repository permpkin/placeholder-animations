// A mug of beer, and what comes of too much of it. The mug is in the right hand, and the previewer has the same table and chairs.
import { SITS } from "./items.mjs";
import { above, add, animations, keys, make, mix, rotated, step, track, travelling, wave, world } from "./rig.mjs";
import { gunUntil, handAt, handOver, inWorld, leading, LOOSE, moved, ON_BACK, ON_FRONT, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const LEFT = { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1] };
const RIGHT = { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1] };

// -- The mug -----------------------------------------------------------------

/** How the right hand holds it, with the thumb up. `tilt` raises the fingers, so the mug pours over the back of the wrist, towards the mouth. */
const holds = ([x, y, z], tilt = 0, fingers = [0.85, 0, 0.5]) => {
  const long = Math.hypot(fingers[0], fingers[2]);
  const [sin, cos] = [Math.sin((tilt * Math.PI) / 180), Math.cos((tilt * Math.PI) / 180)];
  const [ahead, left] = [fingers[2] / long, fingers[0] / long];
  return { at: [x, y, z], fingers: [left * cos, sin, ahead * cos], palm: [ahead, 0, -left], elbow: [-1, -0.7, -0.2], fist: 58 };
};
const BEFORE_BELLY = holds([-0.2, 1.14, 0.24], 0, [0.35, 0, 0.95]);
/** At the lips, and emptied more and more. */
const AT_MOUTH = holds([-0.13, 1.4, 0.2], 14);
const TIPPED = holds([-0.14, 1.46, 0.17], 38);
const WIPES = [{ at: [0.13, 1.45, 0.16], fingers: [-0.9, 0.35, 0.1], palm: [0, 0.3, 1], elbow: [1, -0.3, 0], fist: 40 }, { at: [0.24, 1.46, 0.13], fingers: [-0.9, 0.35, 0.1], palm: [0, 0.3, 1], elbow: [1, -0.3, 0], fist: 40 }];
const HANGS = LOOSE.leftHand;
/** The head moves a little with each gulp between two times. */
const swallows = (from, until) => (time) => (time > from && time < until ? wave((time - from) / 0.55) : 0);

{
  // Raises it, drinks in three gulps, and wipes the foam off with the other hand.
  const seconds = 5;
  const gulps = swallows(1.2, 2.85);
  const moves = keys([0, [0, 1, 4, 0, 0]], [0.5, [0, 1, 8, 0, 0]], [1.05, [-1, -1, -4, 0, 0]], [2, [-3, -4, -16, 0, 0]], [2.8, [-4, -6, -24, 0, 0]], [3.2, [0, 1, 4, 0, 0]], [3.7, [1, 1, 0, 14, 0]], [4.3, [-2, -3, -8, 0, 0]], [seconds, [0, 1, 4, 0, 0]]);
  const mug = track([0, BEFORE_BELLY], [0.45, BEFORE_BELLY], [1.05, AT_MOUTH], [2.8, TIPPED], [3.35, BEFORE_BELLY]);
  const left = track([0, HANGS], [3.05, HANGS], [3.45, WIPES[0]], [3.8, WIPES[1]], [4.4, HANGS]);
  const place = keys([0, [0, 0.84, 0]], [2.8, [0, 0.83, -0.03]], [3.4, [0, 0.835, 0.01]], [seconds, [0, 0.84, 0]]);
  make("drink-standing", { part: "whole", seconds, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => ({ ...trunk(add(moves(time), [0, 0, gulps(time) * 1.8, 0, 0])), place: above(place(time)), leftFoot: LEFT, rightFoot: RIGHT, leftHand: left(time), rightHand: mug(time) }));
}

// -- Cheers ------------------------------------------------------------------

/** Makes one and that of somebody opposite, who has "-other" after the name. Both do the same at the same time, and only look and drink a little differently. */
function together(name, { seconds, next, apart, hits, blend = 0.3, gun }, poseAt) {
  make(name, { part: "whole", seconds, next, blend, gun, partners: [{ animation: `${name}-other`, at: [0, apart], turn: 180 }] }, (time) => poseAt(time, 0));
  make(`${name}-other`, { part: "whole", seconds, next, blend, gun }, (time) => poseAt(time, time > hits + 0.3 && time < seconds - 0.6 ? 1 : 0));
}
{
  // The mugs meet at 0.95 seconds, half of the way between the two.
  const [seconds, apart, hits] = [4.8, 1.1, 0.95];
  const toast = (ahead) => world(holds([-0.13, 1.36, apart / 2 - 0.14 + ahead], -6, [0.45, 0, 0.9]));
  const gulps = swallows(2, 3.3);
  const moves = keys([0, [0, 1, 4, 0, 0]], [0.45, [-2, -1, -4, 0, -2]], [hits, [7, 6, -8, 0, 3]], [1.15, [4, 3, -8, 0, 2]], [1.9, [-1, -1, -4, 0, 0]], [3.2, [-4, -5, -22, 0, 0]], [3.7, [0, 1, 0, 0, 0]], [4.2, [1, 2, 6, 0, 0]], [seconds, [0, 1, 4, 0, 0]]);
  const place = keys([0, [0, 0.84, 0]], [0.45, [0, 0.83, -0.02]], [hits, [0, 0.82, 0.07]], [1.8, [0, 0.83, 0]], [3.2, [0, 0.83, -0.03]], [seconds, [0, 0.84, 0]]);
  const back = holds([-0.24, 1.2, 0.2], 0, [0.35, 0, 0.95]);
  const mug = track([0, BEFORE_BELLY], [0.45, back]);
  const drinks = track([1.3, AT_MOUTH], [1.9, AT_MOUTH], [3.2, TIPPED], [3.7, BEFORE_BELLY]);
  const [reaches, returns] = [keys([0.45, [0]], [hits, [1]]), keys([1.2, [0]], [1.85, [1]])];
  const bounce = keys([hits, [0]], [hits + 0.08, [-0.05]], [hits + 0.25, [-0.03]]);
  together("cheers-standing", { seconds, next: "idle", apart, hits, gun: gunUntil(seconds) }, (time, other) => {
    const pose = { ...trunk(add(moves(time), [0, 0, gulps(time) * 1.8, 0, other * wave(time / 2) * 2])), place: above(place(time)), leftFoot: LEFT, rightFoot: RIGHT, leftHand: HANGS };
    return { ...pose, rightHand: handOver(handOver(inWorld(pose, mug(time)), toast(bounce(time)[0]), reaches(time)[0]), inWorld(pose, drinks(time)), returns(time)[0]) };
  });
}

// -- At a table --------------------------------------------------------------

/** The top is 0.75 m high and begins 0.14 m behind the soldier, as in seats.mjs. The mug stands on it here. */
const TOP = 0.75;
const AT_TABLE = { place: above([0, 0.56, -0.4]), leftFoot: SITS.leftFoot, rightFoot: SITS.rightFoot };
const ON_TABLE = world(holds([-0.24, TOP + 0.057, 0.06], 0, [0.4, 0, 0.92]));
const ARM = world({ at: [0.2, TOP + 0.05, 0.08], fingers: [-0.75, 0.04, 0.3], palm: [0, -1, -0.45], elbow: [1, 0, -0.4], fist: -20 });
/** Leans on the table. This is how somebody sits there between two gulps. */
const LEANS = [14, 9, 0, 0, 0];
const atTable = (moves, gulps = 0) => ({ ...trunk(add(moves, [0, 0, gulps * 1.8, 0, 0])), ...AT_TABLE });
make("table-mug", { part: "whole", seconds: 6, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
  const breath = wave(time / 3);
  const [look] = keys([0, [0]], [1.4, [0]], [2, [1]], [3.2, [1]], [3.9, [0]], [6, [0]])(time);
  return { ...atTable(add(LEANS, [breath * 0.3, breath * 0.4, 8 - look * 8, look * 26, 0])), leftHand: ARM, rightHand: ON_TABLE };
});
const START = add(LEANS, [0, 0, 8, 0, 0]);
{
  const seconds = 4.8;
  const gulps = swallows(1.2, 2.75);
  const moves = keys([0, START], [0.4, add(LEANS, [2, 1, 10, 0, 0])], [1.1, [2, 3, -2, 0, 0]], [2.7, [-5, -3, -22, 0, 0]], [3.3, [8, 6, 2, 0, 0]], [3.8, [15, 9, 6, 10, 0]], [seconds, START]);
  const mug = track([1.1, AT_MOUTH], [2.7, TIPPED], [3.1, holds([-0.18, 1.3, 0.24], 4)]);
  const [lifts, sets] = [keys([0.4, [0]], [1.1, [1]]), keys([2.85, [0]], [3.6, [1]])];
  make("drink-table", { part: "whole", seconds, next: "table-mug", blend: 0.4, gun: NO_GUN }, (time) => {
    const pose = atTable(moves(time), gulps(time));
    return { ...pose, leftHand: ARM, rightHand: handOver(handOver(ON_TABLE, inWorld(pose, mug(time)), lifts(time)[0]), ON_TABLE, sets(time)[0]) };
  });
}
{
  // The other one sits on the other side. Both lean over the table, and the mugs meet above its middle at 1 second.
  const [seconds, apart, hits] = [5, 0.37, 1];
  const toast = (ahead) => world(holds([-0.13, 1.2, apart / 2 - 0.13 + ahead], -6, [0.45, 0, 0.9]));
  const gulps = swallows(2.1, 3.3);
  const moves = keys([0, START], [0.4, [8, 6, -4, 0, 0]], [hits, [16, 9, -14, 0, 3]], [1.25, [13, 8, -12, 0, 2]], [2, [2, 2, -4, 0, 0]], [3.2, [-5, -3, -22, 0, 0]], [3.8, [8, 6, 0, 0, 0]], [seconds, START]);
  const mug = track([1.4, AT_MOUTH], [2, AT_MOUTH], [3.2, TIPPED], [3.6, holds([-0.18, 1.3, 0.24], 4)]);
  const [raises, reaches, returns, sets] = [keys([0.1, [0]], [0.5, [1]]), keys([0.45, [0]], [hits, [1]]), keys([1.25, [0]], [1.95, [1]]), keys([3.35, [0]], [4.1, [1]])];
  const bounce = keys([hits, [0]], [hits + 0.08, [-0.05]], [hits + 0.25, [-0.03]]);
  const raised = world(holds([-0.22, 1.02, 0], 0, [0.4, 0, 0.92]));
  together("cheers-table", { seconds, next: "table-mug", apart, hits, blend: 0.4, gun: NO_GUN }, (time, other) => {
    const pose = atTable(add(moves(time), [0, 0, 0, 0, other * wave(time / 2) * 2]), gulps(time));
    const up = handOver(handOver(ON_TABLE, raised, raises(time)[0]), toast(bounce(time)[0]), reaches(time)[0]);
    return { ...pose, leftHand: ARM, rightHand: handOver(handOver(up, inWorld(pose, mug(time)), returns(time)[0]), ON_TABLE, sets(time)[0]) };
  });
}

// -- Drunk -------------------------------------------------------------------

const LAX = { at: [0.34, 0.98, 0.06], fingers: [0.2, -1, 0.15], palm: [-1, 0, 0], elbow: [0.8, 0, -1], fist: 15 };
/** The mug hangs low, and nearly spills. */
const LOW_MUG = holds([-0.3, 1.1, 0.2], -10, [0.2, 0, 1]);
/** How a foot gets somewhere else: `[time, x, z]` says when it stands there, and it takes the last part of the time before to do that. */
const steps = (m, home, ...all) => {
  const on = ([x, z]) => ({ ...step(x, z, 0, 0, m * 10), knee: [m * 0.15, 0, 1] });
  let last = home;
  return track([0, on(home)], ...all.flatMap(([time, x, z]) => {
    const [from, to] = [on(last), on([x, z])];
    last = [x, z];
    return [[time - 0.3, from], [time - 0.15, { ...to, at: add(mix(from.at, to.at, 0.5), [0, 0.05, 0]) }], [time, to]];
  }));
};
const STANDS = [0.17, -0.05];
/** Where the hips are at first and how the trunk leans, which is also how the others begin. */
const PLACE = [0.01, 0.82, 0.02];
const FIRST = [3, 5, 14, 6, 3];
/** Goes around in a circle above feet that catch it now and then. */
const reeling = (time) => {
  const t = time / 6;
  const pose = {
    ...trunk(add(FIRST, [(wave(t, 0.1) - wave(0, 0.1)) * 4, wave(2 * t) * 2, wave(2 * t) * 7, wave(t) * 16, wave(t) * 7])),
    place: above(add(PLACE, [wave(t) * 0.07, wave(t) ** 2 * -0.015, (wave(2 * t, 0.25) - 1) * 0.03])),
  };
  return { ...pose, leftHand: { ...LAX, at: add(LAX.at, [wave(t) * 0.06, wave(t) * 0.05, 0]) }, rightHand: { ...LOW_MUG, at: add(LOW_MUG.at, [wave(t) * 0.02, wave(2 * t) * 0.03, 0]) } };
};
{
  const seconds = 6;
  const left = steps(1, STANDS, [1.7, 0.27, 0], [3.4, ...STANDS]);
  const right = steps(-1, [-STANDS[0], STANDS[1]], [4.7, -0.27, -0.12], [5.9, -STANDS[0], STANDS[1]]);
  make("drunk-idle", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => ({ ...reeling(time), leftFoot: left(time), rightFoot: right(time) }));
}
const DRUNK = reeling(0);
{
  // Sways, holds a hand to the mouth, and throws up at 2.3, 3.2 and 4 seconds, leaning on a knee. The mug stays upright, more or less.
  const seconds = 7;
  const place = keys([0, PLACE], [0.6, [0.08, 0.81, 0]], [1.2, [-0.06, 0.81, 0.02]], [1.9, [0, 0.8, 0]], [2.3, [0, 0.7, -0.14]], [2.8, [0, 0.72, -0.12]], [3.2, [0, 0.69, -0.15]], [3.6, [0, 0.72, -0.12]], [4, [0, 0.7, -0.14]], [4.7, [0.01, 0.73, -0.1]], [5.5, [-0.04, 0.8, 0]], [6.2, [0.06, 0.81, 0.01]], [seconds, PLACE]);
  const moves = keys([0, FIRST], [0.6, [2, 6, 12, 0, 8]], [1.2, [8, 10, 10, 0, -7]], [1.9, [2, 2, -14, 0, 0]], [2.3, [46, 20, 18, 0, 0]], [2.8, [40, 14, 4, 0, 2]], [3.2, [50, 21, 20, 0, 0]], [3.6, [42, 14, 2, 0, -2]], [4, [47, 19, 16, 0, 0]], [4.7, [38, 13, 12, 0, 0]], [5.5, [6, 7, 0, 0, -5]], [6.2, [2, 5, 4, 10, 5]], [seconds, FIRST]);
  const mouth = { at: [0.12, 1.43, 0.17], fingers: [-0.85, 0.5, 0], palm: [-0.1, -0.1, -1], elbow: [0.9, -0.6, 0.1], fist: 10 };
  const knee = world({ at: [0.24, 0.6, 0.12], fingers: [-0.2, -0.75, 0.6], palm: [-0.2, -0.6, -0.8], elbow: [1, 0.2, -0.3], fist: 20 });
  const out = world(holds([-0.42, 0.95, 0.24], 6, [0.1, 0, 1]));
  const hand = track([0, DRUNK.leftHand], [0.9, DRUNK.leftHand], [1.35, mouth], [1.95, mouth]);
  const [leans, wipes] = [keys([1.95, [0]], [2.3, [1]], [4.6, [1]], [5.1, [0]]), track([4.6, WIPES[0]], [5.15, WIPES[0]], [5.5, WIPES[1]], [5.7, WIPES[1]], [6.4, DRUNK.leftHand])];
  const holdsOut = keys([1.7, [0]], [2.3, [1]], [4.6, [1]], [5.5, [0]]);
  const left = steps(1, STANDS, [0.65, 0.27, 0], [1.9, 0.25, 0.02], [6, ...STANDS]);
  const right = steps(-1, [-STANDS[0], STANDS[1]], [1.25, -0.27, -0.08], [6.6, -STANDS[0], STANDS[1]]);
  make("drunk-vomit", { part: "whole", seconds, next: "drunk-idle", blend: 0.3, gun: NO_GUN }, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    const free = inWorld(pose, time < 3 ? hand(time) : wipes(time));
    return { ...pose, leftHand: handOver(free, knee, leans(time)[0]), rightHand: handOver(inWorld(pose, DRUNK.rightHand), out, holdsOut(time)[0]) };
  });
}

/** From falling to lying: hands end where `lies` has them. Everything is in the world. */
const lets = (pose, hand, lies, t) => handOver(inWorld(pose, hand), lies, t);
{
  // Too far back, two quick steps after it, and then flat on the back at 2.35 seconds. The mug flies.
  const [seconds, travel, hits] = [3.2, [0, -1.35], 2.35];
  const lies = moved(ON_BACK, [0, 0, travel[1]]);
  const place = keys([0, PLACE], [0.5, [0.08, 0.81, 0.04]], [1, [-0.05, 0.81, -0.02]], [1.35, [0, 0.79, -0.22]], [1.65, [0, 0.76, -0.46]], [1.95, [0, 0.62, -0.74]], [2.2, [0, 0.27, -1.12]], [hits - 0.05, [0, 0.14, -1.24]], [hits + 0.1, [0, 0.17, -1.25]], [2.65, [0, 0.14, -1.25]], [seconds, [0, 0.14, -1.25]]);
  const moves = keys([0, FIRST], [0.5, [6, 8, 12, 0, 8]], [1, [0, 2, 8, 0, -8]], [1.35, [-12, -2, 10, 0, 0]], [1.65, [-10, 6, 16, 0, 4]], [1.95, [-32, 6, 20, 0, 0]], [2.2, [-68, 4, 24, 0, 0]], [hits, [-86, 0, -10, 0, 0]], [hits + 0.14, [-86, 2, 12, 0, 0]], [2.7, [-88, 1, 3, 0, 0]], [seconds, [-88, 1, 4, 0, 0]]);
  const settles = keys([hits, [0]], [2.9, [1]]);
  const wide = (m) => ({ at: [m * 0.5, 1.36, 0.16], fingers: [m, 0.25, 0.5], palm: [0, -1, 0.2], elbow: [m * 0.6, -0.6, -0.6], fist: 5 });
  const [leftHand, rightHand] = [track([0, DRUNK.leftHand], [1, DRUNK.leftHand], [1.4, wide(1)], [2.2, wide(1)]), track([0, DRUNK.rightHand], [1.1, DRUNK.rightHand], [1.6, { ...wide(-1), palm: DRUNK.rightHand.palm }], [2.2, { ...wide(-1), palm: [0, -1, 0.2] }])];
  const lands = keys([hits - 0.25, [0]], [hits + 0.1, [1]]);
  const feet = (m, on, end, up) => {
    const planted = on(1.9);
    const at = track([1.9, { at: planted.at, turn: planted.turn, knee: planted.knee }], [2.2, { at: add(planted.at, [0, 0.05 + up * 0.3, 0.04]), turn: [-35, m * 14], knee: [m * 0.2, 0.7, 0.8] }], [hits, { at: add(planted.at, [0, 0.12 + up, 0.03]), turn: [-60, m * 20], knee: [m * 0.3, 1, 0.3] }], [hits + 0.35, end]);
    return (time) => (time < 1.9 ? on(time) : at(time));
  };
  const left = feet(1, steps(1, STANDS, [0.55, 0.26, 0.02], [1.45, 0.17, -0.42]), lies.leftFoot, 0.22);
  const right = feet(-1, steps(-1, [-STANDS[0], STANDS[1]], [1.05, -0.24, -0.1], [1.75, -0.2, -0.6]), lies.rightFoot, 0.12);
  make("drunk-fall-back", { part: "whole", seconds, travel, next: "lying-on-back", blend: 0.3, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [t] = settles(time);
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(pose[name], ON_BACK[name], t);
    const [down] = lands(time);
    return { ...pose, leftHand: lets(pose, leftHand(time), lies.leftHand, down), rightHand: lets(pose, rightHand(time), lies.rightHand, down) };
  }));
}
{
  // The knees give way at 1.3 seconds. It stays on them for a while, nods off, and falls on its face at 3.7.
  const [seconds, travel, hits] = [4.5, [0, 0.45], 3.7];
  const lies = moved(ON_FRONT, [0, 0, travel[1]]);
  const place = keys([0, PLACE], [0.5, [0.07, 0.81, 0.03]], [0.95, [-0.05, 0.8, 0.05]], [1.3, [0, 0.58, 0.12]], [1.5, [0, 0.47, 0.13]], [1.65, [0, 0.49, 0.13]], [2.3, [0.05, 0.47, 0.12]], [3, [-0.04, 0.46, 0.13]], [3.3, [0, 0.46, 0.19]], [hits, [0, 0.19, 0.5]], [hits + 0.12, [0, 0.18, 0.54]], [4.1, [0, 0.15, 0.55]], [seconds, [0, 0.15, 0.55]]);
  const moves = keys([0, FIRST], [0.5, [4, 6, 12, 0, 8]], [0.95, [10, 10, 14, 0, -8]], [1.3, [6, 14, 10, 0, 0]], [1.5, [4, 22, 24, 0, 0]], [1.75, [0, 10, 8, 0, 2]], [2.3, [2, 10, 20, 0, 8]], [2.7, [2, 8, 0, 0, -2]], [3, [6, 14, 30, 0, -7]], [3.3, [24, 14, 26, 0, 0]], [hits, [82, 2, -4, 0, 0]], [hits + 0.1, [86, -2, 6, 0, 0]], [4.1, [88, -1, -4, 0, 0]], [seconds, [88, -1, -4, 0, 0]]);
  const settles = keys([hits, [0]], [4.2, [1]]);
  const drops = (m) => ({ at: [m * 0.3, 0.97, 0.08], fingers: [0, -1, 0.1], palm: [-m, 0, 0], elbow: [m * 0.6, 0, -1], fist: 10 });
  const [leftHand, rightHand] = [track([0, DRUNK.leftHand], [1.3, DRUNK.leftHand], [1.8, drops(1)]), track([0, DRUNK.rightHand], [2.3, DRUNK.rightHand], [2.9, { ...DRUNK.rightHand, at: [-0.3, 0.99, 0.12] }], [3.3, drops(-1)])];
  const lands = keys([3.35, [0]], [hits + 0.1, [1]]);
  const kneeling = (m) => ({ at: [m * 0.16, 0.16, -0.36], turn: [100, m * 6], knee: [m * 0.15, -1, 0.6], toes: -40 });
  const foot = (m, on, end) => {
    const planted = { toes: 0, ...on(1) };
    const at = track([1, planted], [1.3, { ...planted, at: add(planted.at, [0, 0.03, -0.14]), turn: [50, m * 8], toes: -40 }], [1.5, kneeling(m)], [3.35, kneeling(m)], [hits + 0.05, { ...end, at: add(end.at, [0, 0.12, 0]) }], [4.05, end]);
    return (time) => (time < 1 ? on(time) : at(time));
  };
  const left = foot(1, steps(1, STANDS, [0.6, 0.25, 0.02]), lies.leftFoot);
  const right = foot(-1, steps(-1, [-STANDS[0], STANDS[1]], [0.98, -0.22, -0.02]), lies.rightFoot);
  make("drunk-fall-forward", { part: "whole", seconds, travel, next: "lying-on-front", blend: 0.3, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [t] = settles(time);
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(pose[name], ON_FRONT[name], t);
    // The head turns to the side before it hits the ground.
    const [turns] = lands(time);
    pose.neck = add(pose.neck, [0, 24 * turns * (1 - t), 0]);
    pose.head = add(pose.head, [0, 40 * turns * (1 - t), 0]);
    return { ...pose, leftHand: lets(pose, leftHand(time), lies.leftHand, turns), rightHand: lets(pose, rightHand(time), lies.rightHand, turns) };
  }));
}
{
  // Empties the mug with the head far back, looks into it, and collapses at 3.3 seconds: first onto the seat, and then onto the back.
  const [seconds, travel] = [4.9, [0, -0.6]];
  const [sits, hits] = [3.65, 4.15];
  const lies = moved(ON_BACK, [0, 0, travel[1]]);
  const gulps = swallows(1, 2.2);
  const place = keys([0, PLACE], [0.8, [0.05, 0.81, 0.02]], [1.5, [-0.03, 0.82, 0]], [2.2, [0, 0.81, -0.05]], [2.6, [0.05, 0.8, 0.02]], [3.1, [-0.02, 0.79, 0]], [3.3, [0, 0.68, -0.08]], [sits, [0, 0.14, -0.42]], [sits + 0.1, [0, 0.16, -0.43]], [hits, [0, 0.14, -0.48]], [seconds, [0, 0.14, -0.5]]);
  const moves = keys([0, FIRST], [0.8, [0, 2, 2, 0, 5]], [1.5, [-3, -3, -16, 0, -3]], [2.2, [-6, -7, -28, 0, 0]], [2.6, [6, 9, 22, 0, 5]], [3.1, [2, 6, 6, 0, -5]], [3.3, [12, 14, 10, 0, 0]], [sits, [-14, 18, 26, 0, 0]], [sits + 0.14, [-22, 10, 0, 0, 0]], [hits - 0.05, [-84, 4, 14, 0, 0]], [hits + 0.1, [-87, 0, -6, 0, 0]], [4.5, [-88, 1, 4, 0, 0]], [seconds, [-88, 1, 4, 0, 0]]);
  const settles = keys([hits, [0]], [seconds - 0.2, [1]]);
  const mug = track([0, DRUNK.rightHand], [0.35, DRUNK.rightHand], [0.95, AT_MOUTH], [2.2, { ...TIPPED, at: add(TIPPED.at, [0, 0.03, 0]) }], [2.6, holds([-0.17, 1.28, 0.26], 0)], [3.1, holds([-0.22, 1.16, 0.26], -10)], [sits, { ...LOW_MUG, at: [-0.36, 1.12, 0.12] }]);
  const free = track([0, DRUNK.leftHand], [2.4, DRUNK.leftHand], [3, { ...LAX, at: [0.44, 1.12, 0.12] }], [sits, { ...LAX, at: [0.44, 1.12, 0.12] }]);
  const lands = keys([sits + 0.1, [0]], [hits + 0.1, [1]]);
  const foot = (m, on, end) => {
    const planted = on(3.2);
    const at = track([3.2, planted], [sits, { at: add(planted.at, [m * 0.03, 0, 0.12]), turn: [-6, m * 16], knee: [m * 0.5, 1, 0.4] }], [hits - 0.1, { at: add(planted.at, [m * 0.03, 0, 0.2]), turn: [-20, m * 18], knee: [m * 0.5, 1, 0.3] }], [hits + 0.45, end]);
    return (time) => (time < 3.2 ? on(time) : at(time));
  };
  const left = foot(1, steps(1, STANDS, [2.65, 0.24, 0]), lies.leftFoot);
  const right = foot(-1, steps(-1, [-STANDS[0], STANDS[1]], [3.1, -0.24, -0.1]), lies.rightFoot);
  make("drunk-drink-collapse", { part: "whole", seconds, travel, next: "lying-on-back", blend: 0.3, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [t] = settles(time);
    const pose = { ...trunk(add(moves(time), [0, 0, gulps(time) * 1.8, 0, 0])), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(pose[name], ON_BACK[name], t);
    const [down] = lands(time);
    return { ...pose, leftHand: lets(pose, free(time), lies.leftHand, down), rightHand: lets(pose, mug(time), lies.rightHand, down) };
  }));
}

// -- Drunk at a table, and getting up from there -------------------------------

{
  // Goes around in a circle on the seat, and nods off for a moment on the far side of it.
  const seconds = 6;
  make("table-drunk", { part: "whole", seconds, repeats: true, blend: 0.6, gun: NO_GUN }, (time) => {
    const t = time / seconds;
    const [nod] = keys([0, [0]], [2.2, [0]], [3.3, [20]], [3.5, [-8]], [4.2, [0]], [seconds, [0]])(time);
    const pose = atTable(add(LEANS, [wave(t, 0.25) * 5 + 2, wave(2 * t) * 2 + 2, 10 + nod + wave(2 * t) * 4, wave(t, 0.1) * 14, wave(t) * 15]));
    return { ...pose, neck: add(pose.neck, [0, 0, wave(t, -0.08) * 8]), head: add(pose.head, [0, 0, wave(t, -0.12) * 12]), leftHand: ARM, rightHand: ON_TABLE };
  });
}
{
  // Hangs over the mug with the arm around it. The head comes up once, finds nobody, and sinks again in two jerks.
  const seconds = 8;
  const LOW = [29, 14, 10, 0, 5];
  const moves = keys([0, LOW], [1.8, [30, 14, 13, 0, 8]], [2.1, [29, 13, -4, 0, 2]], [2.8, [20, 10, -14, 20, -4]], [3.7, [20, 10, -10, -24, 6]], [4.5, [24, 12, 4, -6, 9]], [5.2, [28, 13, 20, 0, 3]], [5.4, [25, 12, 2, 0, 0]], [6.3, [29, 14, 14, 0, -5]], [seconds, LOW]);
  const around = world({ at: [0.17, TOP + 0.05, 0.22], fingers: [-0.9, 0.04, 0.35], palm: [0, -1, -0.45], elbow: [1, 0, -0.4], fist: -10 });
  make("table-drunk-slumped", { part: "whole", seconds, repeats: true, blend: 0.7, gun: NO_GUN }, (time) => ({ ...atTable(add(moves(time), [wave(time / 4) * 1.5, 0, 0, 0, wave(time / 8) * 4])), leftHand: around, rightHand: ON_TABLE }));
}
{
  // Pokes at whoever sits across, throws the mug and the arm up and laughs, leans in with a secret, and slaps the table at 6.3 seconds.
  const seconds = 7.4;
  const first = animations["table-drunk"].poseAt(0);
  const FROM = add(LEANS, [7, 2, 10 + wave(0) * 4, wave(0.1) * 14, 0]);
  const moves = keys([0, FROM], [0.5, [10, 7, -6, 0, -8]], [0.85, [21, 11, -14, 0, -3]], [1.1, [18, 10, -10, 0, -4]], [1.35, [22, 11, -14, 0, 0]], [1.9, [12, 6, -4, 0, 8]], [2.5, [-6, -3, -20, 8, 11]], [2.75, [-3, 0, -13, 6, 9]], [3, [-7, -3, -22, 0, 4]], [3.25, [-3, 0, -13, -6, 0]], [3.5, [-6, -3, -20, -8, -6]], [4.3, [26, 13, -14, 14, -9]], [4.8, [28, 13, -12, 20, -11]], [5.5, [27, 13, -12, -4, -6]], [6, [12, 6, -8, 0, 4]], [6.3, [25, 12, 4, 0, 6]], [6.6, [21, 10, 10, 0, 4]], [seconds, FROM]);
  const drawn = { at: [0.2, 1.24, 0.18], fingers: [-0.1, 0.35, 1], palm: [-0.4, -0.9, 0], elbow: [0.9, -0.8, 0], fist: "point" };
  const pokes = world({ ...drawn, at: [0.1, 1.12, 0.3], fingers: [-0.1, 0.05, 1] });
  const flung = { at: [0.47, 1.6, 0.12], fingers: [0.8, 0.7, 0.3], palm: [0.2, 0.2, 1], elbow: [0.8, -0.8, -0.3], fist: "open" };
  const wag = (x) => world({ at: [0.24 + x * 0.05, 1.04, 0.2], fingers: [x * 0.35, 1, 0.25], palm: [-0.3, 0, 1], elbow: [0.9, -0.8, 0], fist: "point" });
  const slaps = world({ at: [0.2, TOP + 0.055, 0.1], fingers: [-0.3, 0.04, 0.95], palm: [0, -1, -0.3], elbow: [1, 0, -0.4], fist: -20 });
  const free = [[0, first.leftHand], [0.5, drawn], [0.82, pokes], [1.05, drawn], [1.32, pokes], [1.8, drawn], [2.45, flung], [3.5, flung], [4.2, wag(0)], [4.45, wag(1)], [4.7, wag(-1)], [4.95, wag(1)], [5.2, wag(-1)], [5.5, wag(0)], [6, { ...drawn, at: [0.26, 1.42, 0.24] }], [6.3, slaps], [6.6, slaps], [seconds, first.leftHand]];
  const up = holds([-0.34, 1.5, 0.24], 6, [0.2, 0, 1]);
  const mug = [[0, ON_TABLE], [1.7, ON_TABLE], [2.45, up], [2.75, { ...up, at: [-0.36, 1.43, 0.26] }], [3, up], [3.5, { ...up, at: [-0.3, 1.46, 0.28] }], [4.2, ON_TABLE], [seconds, ON_TABLE]];
  make("table-drunk-talk", { part: "whole", seconds, next: "table-drunk", blend: 0.4, gun: NO_GUN }, (time) => {
    const pose = atTable(add(moves(time), [0, 0, 0, 0, wave(time / seconds) * 3]));
    return { ...pose, leftHand: handAt(pose, time, ...free), rightHand: handAt(pose, time, ...mug) };
  });
}
/** Metres that it steps back from the table. */
const BACK = -0.38;
/** Up from the seat at the second try: hips and trunk. */
const SEATED = [0, 0.56, -0.4];
const pushes = [[0, SEATED], [0.5, [0, 0.56, -0.36]], [0.95, [0.02, 0.7, -0.28]], [1.15, [-0.02, 0.69, -0.3]], [1.45, [0, 0.555, -0.42]], [1.6, [0, 0.575, -0.41]], [1.75, SEATED], [2.2, [0, 0.56, -0.36]], [2.75, [0.03, 0.73, -0.32]]];
const strains = [[0, START], [0.5, [25, 9, -8, 0, 0]], [0.95, [32, 10, -14, 0, 5]], [1.15, [28, 10, -8, 0, -6]], [1.45, [2, 10, 6, 0, 0]], [1.6, [-4, 6, 16, 0, 4]], [1.9, [8, 12, 20, 0, -3]], [2.2, [28, 10, -10, 0, 0]], [2.75, [32, 11, -8, 0, 6]]];
/** The free hand pushes down on the table, slips off when it sits down again, and pushes once more. */
const PRESSES = world({ at: [0.27, TOP + 0.06, 0], fingers: [-0.3, 0.02, 0.95], palm: [0, -1, 0], elbow: [1, 0.3, -0.5], fist: -20 });
const mugUp = [keys([2.3, [0]], [3, [1]]), { ...LOW_MUG, at: [-0.3, 1.16, 0.22] }];
const seatedFoot = (m) => ({ ...(m > 0 ? SITS.leftFoot : SITS.rightFoot) });
const stepsBack = (m, ...all) => {
  let last = seatedFoot(m);
  return track([0, last], ...all.flatMap(([time, x, z, yaw = m * 10]) => {
    const from = last;
    const way = (yaw * Math.PI) / 180;
    last = { ...step(x, z, 0, 0, yaw), knee: [Math.sin(way) + m * 0.12 * Math.cos(way), 0, Math.cos(way) - m * 0.12 * Math.sin(way)] };
    return [[time - 0.3, from], [time - 0.15, { ...last, at: add(mix(from.at, last.at, 0.5), [0, 0.05, 0]), turn: mix(from.turn, last.turn, 0.5) }], [time, last]];
  }));
};
{
  const [seconds, travel] = [4.6, [0, BACK]];
  const there = ([x, y, z]) => [x, y, z + BACK];
  const place = keys(...pushes, [3.1, there([0.07, 0.79, 0.06])], [3.6, there([-0.07, 0.81, 0])], [4.1, there([0.04, 0.8, 0.05])], [seconds, there(PLACE)]);
  const moves = keys(...strains, [3.1, [18, 10, 4, 0, 9]], [3.6, [-3, 3, 8, 0, -9]], [4.1, [6, 7, 14, 0, 6]], [seconds, FIRST]);
  const holdsOn = keys([0.1, [0]], [0.4, [1]], [1.2, [1]], [1.4, [0]], [1.75, [0]], [2.1, [1]], [2.8, [1]], [3.15, [0]]);
  const free = track([0, LAX], [1.4, { ...LAX, at: [0.44, 1.14, 0.12] }], [1.8, LAX], [2.8, LAX], [3.2, { ...LAX, at: [0.5, 1.22, 0.1] }], [3.8, { ...LAX, at: [0.44, 1.12, 0.05] }], [seconds, DRUNK.leftHand]);
  const left = stepsBack(1, [2.95, 0.2, BACK + 0.02], [4.35, STANDS[0], BACK + STANDS[1]]);
  const right = stepsBack(-1, [3.4, -0.24, BACK - 0.08], [4.55, -STANDS[0], BACK + STANDS[1]]);
  make("drunk-stand-up", { part: "whole", seconds, travel, next: "drunk-idle", blend: 0.4, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    const [up] = mugUp[0](time);
    const [settled] = keys([3.4, [0]], [seconds, [1]])(time);
    return { ...pose, leftHand: handOver(inWorld(pose, free(time)), PRESSES, holdsOn(time)[0]), rightHand: handOver(ON_TABLE, inWorld(pose, { ...mugUp[1], at: mix(mugUp[1].at, DRUNK.rightHand.at, settled) }), up) };
  }));
}
{
  // Gets up in the same way, reels to the left, and falls on its face beside the table at 4.1 seconds.
  const [seconds, end, turn, hits] = [4.9, [0.95, BACK, 0], 90, 4.1];
  const lies = moved(rotated(ON_FRONT, turn), [end[0], 0, end[1]]);
  const place = keys(...pushes, [3.05, [0.12, 0.79, BACK + 0.04]], [3.4, [0.27, 0.8, BACK - 0.04]], [3.65, [0.47, 0.76, BACK]], [3.9, [0.8, 0.52, BACK]], [hits, [1.02, 0.2, BACK]], [hits + 0.12, [1.04, 0.19, BACK]], [4.5, [1.05, 0.15, BACK]], [seconds, [1.05, 0.15, BACK]]);
  const moves = keys(...strains, [3.05, [16, 8, 6, 0, -10]], [3.4, [2, 4, 10, 0, 9]], [3.65, [22, 10, 10, 0, 0]], [3.9, [56, 8, -10, 0, 0]], [hits, [84, 0, -8, 0, 0]], [hits + 0.12, [86, -2, 6, 0, 0]], [4.5, [88, -1, -4, 0, 0]], [seconds, [88, -1, -4, 0, 0]]);
  const facing = keys([2.7, [0]], [3.5, [turn]]);
  const holdsOn = keys([0.1, [0]], [0.4, [1]], [1.2, [1]], [1.4, [0]], [1.75, [0]], [2.1, [1]], [2.75, [1]], [3, [0]]);
  const settles = keys([hits, [0]], [4.6, [1]]);
  const lands = keys([3.75, [0]], [hits + 0.08, [1]]);
  const wide = (m) => ({ at: [m * 0.44, 1.3, 0.22], fingers: [m * 0.7, 0.1, 0.8], palm: [0, -1, 0.2], elbow: [m, -0.6, -0.6], fist: 5 });
  const free = track([0, LAX], [2.8, LAX], [3.2, wide(1)], [seconds, wide(1)]);
  const foot = (on, lie) => {
    const planted = { toes: 0, ...on(3.7) };
    const at = track([3.7, planted], [3.95, { ...planted, at: add(planted.at, [0.02, 0.09, 0]), turn: [58, turn], toes: -30 }], [hits + 0.08, { ...lie, at: add(lie.at, [0, 0.14, 0]) }], [4.55, lie]);
    return (time) => (time < 3.7 ? on(time) : at(time));
  };
  const left = foot(stepsBack(1, [3, 0.24, BACK + 0.02, 40], [3.65, 0.42, BACK - 0.13, 90]), lies.leftFoot);
  const right = foot(stepsBack(-1, [3.35, 0.14, BACK + 0.13, 70]), lies.rightFoot);
  const [way, poseAt] = leading(seconds, end, turn, (time) => {
    const [t] = settles(time);
    const pose = { ...trunk(moves(time)), facing: facing(time)[0], place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(pose[name], ON_FRONT[name], t);
    const [down] = lands(time);
    pose.neck = add(pose.neck, [0, 24 * down * (1 - t), 0]);
    pose.head = add(pose.head, [0, 40 * down * (1 - t), 0]);
    const up = handOver(ON_TABLE, inWorld(pose, { ...mugUp[1] }), mugUp[0](time)[0]);
    return { ...pose, leftHand: handOver(handOver(inWorld(pose, free(time)), PRESSES, holdsOn(time)[0]), lies.leftHand, down), rightHand: handOver(up, lies.rightHand, down) };
  });
  make("drunk-stand-up-fall", { part: "whole", seconds, next: "lying-on-front", blend: 0.4, gun: NO_GUN, ...way }, poseAt);
}

// -- Drunk on the feet, without a mug --------------------------------------------

{
  // Far ahead with the arms going around, far back, and a knee that gives way. A foot catches it each time.
  const seconds = 7;
  const first = [4, 6, 12, 0, 4];
  const place = keys([0, PLACE], [0.8, [0.02, 0.79, 0.12]], [1.2, [0, 0.77, 0.17]], [2, [-0.03, 0.81, 0.02]], [2.9, [0.02, 0.8, -0.13]], [3.6, [0, 0.81, 0.02]], [4.5, [0.1, 0.77, 0.02]], [4.75, [0.12, 0.64, 0.04]], [5.2, [0.11, 0.66, 0.03]], [6.1, [-0.05, 0.81, 0]], [seconds, PLACE]);
  const moves = keys([0, first], [0.8, [16, 10, 2, 0, 0]], [1.2, [26, 12, -12, 0, 0]], [2, [4, 6, 16, 0, -4]], [2.9, [-13, -5, 24, 0, 3]], [3.6, [4, 8, 14, 0, 4]], [4.5, [6, 10, 10, 0, -10]], [4.75, [20, 16, 14, 0, -12]], [5.2, [18, 14, -6, 20, -8]], [6.1, [2, 4, 6, -10, 7]], [seconds, first]);
  const low = (m) => ({ at: [m * 0.38, 1, 0.08], fingers: [m * 0.3, -1, 0.15], palm: [-m, 0, 0], elbow: [m * 0.8, 0, -1], fist: 12 });
  const out = (m, up, ahead) => ({ at: [m * 0.52, 1.35 + up, ahead], fingers: [m, up * 1.5, 0.3 + ahead], palm: [0, -1, 0.2], elbow: [m * 0.6, -0.8, -0.6], fist: 2 });
  const hand = (m) => track([0, low(m)], [0.7, out(m, 0, -0.05)], [0.9, out(m, 0.2, 0.02)], [1.1, out(m, 0.05, 0.12)], [1.3, out(m, -0.12, 0)], [1.5, out(m, 0.1, -0.05)], [2.1, low(m)], [2.6, out(m, -0.05, 0.12)], [2.9, out(m, 0.05, 0.16)], [3.7, low(m)], [4.5, low(m)], [4.75, out(m, m > 0 ? -0.2 : 0.2, 0.05)], [5.3, out(m, m > 0 ? -0.15 : 0.1, 0.05)], [6.1, low(m)], [seconds, low(m)]);
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const left = steps(1, STANDS, [1.2, 0.18, 0.24], [2.3, 0.17, -0.02], [4.5, 0.27, 0], [6.6, ...STANDS]);
  const right = steps(-1, [-STANDS[0], STANDS[1]], [2.8, -0.2, -0.28], [3.7, -0.19, -0.08], [5.9, -0.24, -0.06], [seconds, -STANDS[0], STANDS[1]]);
  make("drunk-struggle", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => ({ ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time), leftHand: leftHand(time), rightHand: rightHand(time) }));
}
{
  // The eyes fall shut, it tips over to the left like a tree, and a quick step saves it. The second time it goes ahead.
  const seconds = 7.5;
  const place = keys([0, PLACE], [1.4, [0.04, 0.8, 0.02]], [2.2, [0.14, 0.78, 0.03]], [2.45, [0.22, 0.76, 0.03]], [2.8, [0.06, 0.81, 0]], [3.4, [0, 0.82, 0]], [4.6, [0, 0.8, 0.04]], [5.2, [0, 0.77, 0.12]], [5.45, [0, 0.75, 0.18]], [5.9, [-0.03, 0.82, -0.02]], [6.6, [0.04, 0.81, 0]], [seconds, PLACE]);
  const moves = keys([0, FIRST], [1.4, [4, 10, 30, 0, -5]], [2.2, [6, 12, 34, 0, -19]], [2.45, [4, 4, -12, 0, -10]], [2.8, [-3, 0, -10, 30, 5]], [3.4, [0, 4, 0, -24, 0]], [4.6, [6, 12, 32, 0, 3]], [5.2, [20, 14, 34, 0, 2]], [5.45, [18, 6, -16, 0, 0]], [5.9, [-5, -2, -8, 0, -5]], [6.2, [0, 3, 2, 30, 4]], [6.5, [0, 3, 2, -30, 2]], [seconds, FIRST]);
  const free = track([0, DRUNK.leftHand], [2.2, DRUNK.leftHand], [2.42, { ...LAX, at: [0.54, 1.3, 0.12], fingers: [0.9, 0.2, 0.4] }], [2.9, { ...LAX, at: [0.44, 1.12, 0.08] }], [3.5, DRUNK.leftHand], [5.2, DRUNK.leftHand], [5.42, { ...LAX, at: [0.46, 1.3, 0.26], fingers: [0.6, 0.2, 0.8] }], [6.2, DRUNK.leftHand]);
  const mug = track([0, DRUNK.rightHand], [2.2, DRUNK.rightHand], [2.45, { ...LOW_MUG, at: [-0.4, 1.22, 0.2] }], [3.2, DRUNK.rightHand], [5.2, DRUNK.rightHand], [5.45, { ...LOW_MUG, at: [-0.34, 1.22, 0.3] }], [6.3, DRUNK.rightHand]);
  const left = steps(1, STANDS, [2.5, 0.38, 0], [3.5, 0.2, -0.02], [7.2, ...STANDS]);
  const right = steps(-1, [-STANDS[0], STANDS[1]], [5.5, -0.18, 0.26], [6.4, -STANDS[0], STANDS[1]]);
  make("doze-standing-drunk", { part: "whole", seconds, next: "drunk-idle", blend: 0.4, gun: NO_GUN }, (time) => ({ ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time), leftHand: free(time), rightHand: mug(time) }));
}
