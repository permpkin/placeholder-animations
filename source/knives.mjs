// What a knife does to somebody up close, in pairs, and how it is thrown and taken back. Stabs of the upper body alone are in melee.mjs.
import { CROUCHED } from "./basics.mjs";
import { pair } from "./enemies.mjs";
import { FIST, GUARD, held, turned } from "./melee.mjs";
import { above, add, keys, make, pointOn, rotated, smooth, step, track, travelling, world } from "./rig.mjs";
import { handAt, handOver, inWorld, leading, LOOSE, mixed, moved, ON_BACK, ON_FRONT, onGround, treads, trunk } from "./together.mjs";

const HIP = 0.84;
const standing = (m, z = -0.05) => ({ ...step(m * 0.13, z, 0, 0, m * 6), knee: [0, 0, 1], toes: 0 });
/** How it is carried, and raised, along with the chest. */
const CARRIED = { on: [-0.29, 1.02, 0.17], shaft: [0.2, -0.15, 0.95], edge: [0, -0.95, -0.2], elbow: [-0.6, -0.6, -1] };
/** The knife goes from place to place. Those with `on` go along with the chest, and those with `at` are in the world. Ways are always in the world. */
const knifeAlong = (pose, time, ...moments) => world(held(track(...moments.map(([at, { on, ...it }]) => [at, { fist: FIST, ...it, at: on ? pointOn(pose, "chest", on) : it.at }]))(time)));
const feet = (left, right) => {
  const [l, r] = [track(...left), track(...right)];
  return (time) => ({ leftFoot: { ...l(time), toes: 0 }, rightFoot: { ...r(time), toes: 0 } });
};

/**
 * Goes over and lies there: on the front, `far` metres ahead of where it stood, or on the back as far behind.
 * `before` is what it is like until `from`, standing at 0 and looking ahead.
 */
function goesOver(before, { from, down, far, isAhead }) {
  const m = isAhead ? 1 : -1;
  const lies = moved(isAhead ? ON_FRONT : ON_BACK, [0, 0, m * far]);
  const [start, mid] = [before(from), from + (down - from) * 0.55];
  const place = keys([from, start.place], [mid, above([0, 0.55, m * far * 0.42])], [down, lies.place]);
  const pitch = keys([from, [start.hips[0]]], [mid, [m * 38]], [down, [m * 88]]);
  const settles = smooth(from, down);
  const foot = (name) => track([from, start[name]], [mid, { at: add(start[name].at, [0, isAhead ? 0.03 : 0.12, isAhead ? -0.02 : 0.05]), turn: [m * 42, start[name].turn[1]], knee: isAhead ? [0, -0.2, 1] : [0, 0.5, 1] }], [down, { at: lies[name].at, turn: lies[name].turn, knee: lies[name].knee }]);
  const goes = { leftFoot: foot("leftFoot"), rightFoot: foot("rightFoot") };
  const lands = smooth(mid, down);
  return (time) => {
    if (time <= from) return before(time);
    const t = settles(time);
    const pose = { ...mixed(start, lies, t), place: place(time), hips: [pitch(time)[0], 0, 0], leftFoot: { toes: 0, ...goes.leftFoot(time) }, rightFoot: { toes: 0, ...goes.rightFoot(time) } };
    const held_ = before(time);
    for (const name of ["leftHand", "rightHand"]) {
      const side = name === "leftHand" ? 1 : -1;
      const flung = inWorld(pose, { at: [side * 0.42, 1.36, isAhead ? 0.32 : 0.12], fingers: [side * 0.6, 0.4, 0.6], palm: [0, -0.5, 1], elbow: [side, -0.5, -0.2], fist: 10 });
      pose[name] = { ...handOver(handOver(held_[name].in === "world" ? held_[name] : inWorld(pose, held_[name]), flung, isAhead ? t * 0.5 : t), lies[name], lands(time)), fist: 20 };
    }
    return time < down ? onGround(pose) : pose;
  };
}
/** Somebody who stands there. `moves` are those of the trunk (see `trunk`), `drops` how far the hips sink and get ahead, and hands go along with the chest. */
function stands({ moves, drops = [[0, [0, 0]]], left = [[0, LOOSE.leftHand]], right = [[0, LOOSE.rightHand]] }) {
  const [movesAt, dropsAt] = [keys(...moves), keys(...drops)];
  return (time) => {
    const [down, ahead] = dropsAt(time);
    const pose = { ...trunk(movesAt(time)), place: above([0, HIP - down, ahead]), leftFoot: standing(1), rightFoot: standing(-1) };
    return { ...pose, leftHand: handAt(pose, time, ...left), rightHand: handAt(pose, time, ...right) };
  };
}
const THROAT = (m) => ({ at: [m * 0.09, 1.36, 0.15], fingers: [-m * 0.4, 0.9, -0.2], palm: [-m * 0.2, -0.2, -1], elbow: [m, -0.7, 0.3], fist: 45 });
const BELLY = (m) => ({ at: [m * 0.12, 1.06, 0.2], fingers: [-m * 0.95, -0.1, 0.1], palm: [0, 0, -1], elbow: [m, -0.4, 0], fist: 35 });
const BACK = (m) => ({ at: [m * 0.42, 1.25, 0.1], fingers: [m * 0.5, 0.3, 0.7], palm: [0, -0.8, 0.6], elbow: [m, -0.3, -0.6], fist: 5 });

/** Metres from the attacker to somebody who is grabbed from behind. */
const CLOSE = 0.8;
/** Seconds of a grab, and where the attacker stands then. */
const COMES = 0.4;
const NEXT_TO = 0.38;

// -- From behind -------------------------------------------------------------

{
  // A hand over the mouth, the blade across at 0.75 to 1 seconds, and lets go at 1.55.
  const seconds = 2.7;
  const enemy = (() => {
    const own = goesOver(stands({
      moves: [[0, [0, 1, 0]], [0.35, [0, 1, 0]], [0.55, [-7, -10, -22]], [1.05, [-6, -12, -26]], [1.4, [-3, -4, -8]], [1.7, [8, 14, 22]]],
      drops: [[0, [0, 0]], [0.45, [0, 0]], [0.6, [0.03, -0.05]], [1.4, [0.07, -0.04]], [1.7, [0.16, 0.05]]],
      left: [[0, LOOSE.leftHand], [0.42, LOOSE.leftHand], [0.65, { ...THROAT(1), at: [0.14, 1.46, 0.22] }], [1.05, { ...THROAT(1), at: [0.14, 1.46, 0.22] }], [1.3, THROAT(1)]],
      right: [[0, LOOSE.rightHand], [0.45, LOOSE.rightHand], [0.7, BACK(-1)], [1.05, BACK(-1)], [1.35, THROAT(-1)]],
    }), { from: 1.7, down: 2.35, far: 0.75, isAhead: true });
    return (time) => moved(own(time), [0, 0, CLOSE]);
  })();
  const travel = [0, 0.2];
  const body = keys([0, [10, 6, -6, 0]], [COMES, [2, 6, 0, 4]], [1, [0, 4, 4, 12]], [1.25, [0, 4, 6, 0]], [1.6, [8, 12, 0, 0]], [2.1, [2, 2, 14, 0]], [seconds, [0, 1, 0, 0]]);
  const place = keys([0, above([0, 0.81, 0])], [COMES, above([-0.03, 0.82, NEXT_TO])], [1.6, above([-0.02, 0.81, NEXT_TO])], [2.2, above([0, 0.83, 0.24])], [seconds, above([0, HIP, travel[1]])]);
  const walks = feet(treads(1, [0.13, -0.02], [0.35, 0.16, 0.42], [2.1, 0.13, travel[1] - 0.05]), treads(-1, [-0.13, -0.1], [0.5, -0.16, 0.12, -18], [2.45, -0.13, travel[1] - 0.05]));
  const covers = smooth(0.15, 0.45);
  const lets = smooth(1.55, 2);
  pair("cut-throat", { seconds, next: "idle", enemyNext: "lying-on-front", travel, enemyTravel: [0, 0.75] }, enemy, (time, other) => {
    const pose = { ...trunk(body(time)), place: place(time), ...walks(time) };
    const mouth = world({ at: pointOn(other, "head", [0.1, 1.56, 0.13]), fingers: [-1, 0.15, 0.1], palm: [-0.1, 0, -1], elbow: [1, -0.3, 0.4], fist: 25 });
    const reaching = inWorld(pose, { at: [0.26, 1.42, 0.4], fingers: [-0.4, 0.3, 1], palm: [-0.8, -0.3, 0], elbow: [1, -0.4, 0], fist: 10 });
    const pushes = inWorld(pose, { at: [0.2, 1.3, 0.48], fingers: [0, 0.9, 0.4], palm: [0, -0.3, 1], elbow: [1, -0.8, 0], fist: 5 });
    const across = (x, z) => ({ at: pointOn(other, "neck", [x, 1.42, z]), shaft: [1, 0.12, -0.1], edge: [0, 0, -1], elbow: [-1, -0.5, 0.2] });
    const gun = knifeAlong(pose, time, [0, CARRIED], [0.4, { ...across(-0.3, 0.26), shaft: [0.7, 0.3, 0.6] }], [0.62, across(-0.1, 0.13)], [0.75, across(-0.09, 0.115)], [1, { ...across(-0.31, 0.1), shaft: [0.95, 0.1, 0.2] }], [1.25, { on: [-0.42, 1.2, 0.25], shaft: [0.3, 0.2, 0.9], edge: [0.6, -0.6, 0], elbow: [-1, -0.7, -0.3] }], [2.1, CARRIED]);
    return { ...pose, gun, leftHand: handOver(handOver(handOver(reaching, mouth, covers(time)), pushes, smooth(1.35, 1.6)(time)), inWorld(pose, LOOSE.leftHand), lets(time)) };
  });
}
/** Seconds at which the blade goes in, over and over again. */
const STABS = [0.5, 0.82, 1.12, 1.42];
{
  // Holds on to the shoulder, and lets go at 1.75.
  const seconds = 2.9;
  const jerks = STABS.flatMap((at, i) => [[at - 0.04, [i * 1.5, 2 + i * 2, i * 3]], [at + 0.07, [i * 1.5 - 4, -12 + i * 2, -20 + i * 4, i % 2 ? 8 : -8]]]);
  const own = goesOver(stands({
    moves: [[0, [0, 1, 0, 0]], [0.3, [0, 1, 0, 0]], ...jerks.map(([at, it]) => [at, [...it, 0, 0].slice(0, 4)]), [1.85, [9, 14, 24, 0]]],
    drops: [[0, [0, 0]], [0.45, [0, 0]], [1.1, [0.05, 0]], [1.5, [0.12, 0.02]], [1.85, [0.24, 0.06]]],
    left: [[0, LOOSE.leftHand], [0.48, LOOSE.leftHand], [0.65, BACK(1)], [1.1, { ...BACK(1), at: [0.38, 1.32, 0.2] }], [1.7, { ...LOOSE.leftHand, at: [0.32, 1.05, 0.16] }]],
    right: [[0, LOOSE.rightHand], [0.48, LOOSE.rightHand], [0.62, BACK(-1)], [1.2, { ...BACK(-1), at: [-0.36, 1.3, 0.22] }], [1.7, { ...LOOSE.rightHand, at: [-0.32, 1.05, 0.16] }]],
  }), { from: 1.85, down: 2.45, far: 0.75, isAhead: true });
  const travel = [0, 0.2];
  // The shoulder with the knife goes back before each one, and ahead with it.
  const drives = STABS.flatMap((at) => [[at - 0.15, [2, 5, -4, -10]], [at, [7, 12, -8, 12]]]);
  const body = keys([0, [10, 6, -6, 0]], ...drives, [1.75, [6, 10, 0, 0]], [2.3, [2, 2, 14, 0]], [seconds, [0, 1, 0, 0]]);
  const place = keys([0, above([0, 0.81, 0])], [COMES, above([0.02, 0.81, 0.33])], [1.42, above([0.02, 0.78, 0.36])], [1.8, above([0.01, 0.79, 0.36])], [2.4, above([0, 0.83, 0.24])], [seconds, above([0, HIP, travel[1]])]);
  const walks = feet(treads(1, [0.13, -0.02], [0.35, 0.18, 0.42], [2.3, 0.13, travel[1] - 0.05]), treads(-1, [-0.13, -0.1], [0.5, -0.18, 0.04, -20], [2.65, -0.13, travel[1] - 0.05]));
  const grabs = smooth(0.12, 0.4);
  const lets = smooth(1.72, 2.1);
  pair("stab-back", { seconds, next: "idle", enemyNext: "lying-on-front", travel, enemyTravel: [0, 0.75] }, (time) => moved(own(time), [0, 0, CLOSE]), (time, other) => {
    const pose = { ...trunk(body(time)), place: place(time), ...walks(time) };
    const shoulder = world({ at: pointOn(other, "chest", [0.2, 1.5, -0.1]), fingers: [-0.3, -0.1, 1], palm: [-0.2, -1, 0], elbow: [1, -0.4, -0.2], fist: 45 });
    const reaching = inWorld(pose, { at: [0.24, 1.4, 0.4], fingers: [-0.2, 0.2, 1], palm: [-0.4, -0.8, 0], elbow: [1, -0.4, 0], fist: 10 });
    const at = (z, y = 1.12) => ({ at: pointOn(other, "chest", [-0.08, y, z]), shaft: [0.12, 0.12, 1], edge: [0, -1, 0], elbow: [-0.8, -0.5, -1] });
    const gun = knifeAlong(pose, time, [0, CARRIED], ...STABS.flatMap((hit, i) => [[hit - 0.13, at(-0.5, 1.08 + (i % 2) * 0.1)], [hit, at(-0.19, 1.1 + (i % 2) * 0.1)], [hit + 0.05, at(-0.19, 1.1 + (i % 2) * 0.1)]]), [1.7, { on: [-0.32, 1.1, 0.12], shaft: [0.1, -0.1, 1], edge: [0, -1, 0], elbow: [-0.7, -0.5, -1] }], [2.2, CARRIED]);
    return { ...pose, gun, leftHand: handOver(handOver(reaching, shoulder, grabs(time)), inWorld(pose, LOOSE.leftHand), lets(time)) };
  });
}

// -- From the front ----------------------------------------------------------

/** Makes both halves for somebody who may look any way: `turn` is that way, and 180 looks at the attacker. `end` is where they get to and `turns` how far around, both as the attacker sees it. */
function pairTurned(name, { seconds, next, travel, enemyNext, at, turn, end, turns, blend }, enemyAt, attackerAt) {
  const enemyName = `${name}-enemy`;
  const radians = (-turn * Math.PI) / 180;
  const own = [end[0] * Math.cos(radians) + end[1] * Math.sin(radians), end[1] * Math.cos(radians) - end[0] * Math.sin(radians), 0];
  make(name, { part: "whole", seconds, next, travel, blend, partners: [{ animation: enemyName, at, turn }] }, travelling(seconds, travel, (time) => attackerAt(time, enemyAt(time))));
  const [way, poseAt] = leading(seconds, own, turns, (time) => rotated(moved(enemyAt(time), [-at[0], 0, -at[1]]), -turn));
  make(enemyName, { part: "whole", seconds, next: enemyNext, blend, ...way }, poseAt);
}

{
  // Pulls them onto the blade at 0.4, again at 0.8, and pushes them off it at 1.3.
  const seconds = 2.5;
  const [away, far] = [0.85, 0.8];
  const [first, second] = [0.4, 0.8];
  const own = goesOver(stands({
    moves: [[0, [0, 1, 0]], [first - 0.05, [0, 1, 0]], [first + 0.08, [12, 16, 16]], [second - 0.05, [9, 13, 12]], [second + 0.08, [14, 20, 20]], [1.25, [10, 16, 26]], [1.45, [-6, 4, 6]]],
    drops: [[0, [0, 0]], [first, [0, 0]], [first + 0.1, [0.03, -0.1]], [1.2, [0.09, -0.08]], [1.45, [0.12, -0.12]]],
    left: [[0, LOOSE.leftHand], [first, LOOSE.leftHand], [first + 0.2, BELLY(1)]], right: [[0, LOOSE.rightHand], [first, LOOSE.rightHand], [first + 0.22, BELLY(-1)]],
  }), { from: 1.4, down: 2, far, isAhead: false });
  const enemy = (time) => moved(rotated(own(time), 180), [0, 0, away]);
  const body = keys([0, [2, 2, 0, 0]], [0.2, [4, 4, -4, -14]], [first, [8, 10, -8, 16]], [0.62, [5, 7, -6, -8]], [second, [9, 12, -8, 16]], [1.2, [5, 8, -4, 4]], [1.42, [10, 12, -6, -8]], [2, [2, 2, 14, 0]], [seconds, [0, 1, 0, 0]]);
  const place = keys([0, above([0, HIP, 0])], [first, above([-0.02, 0.8, 0.16])], [1.2, above([-0.02, 0.8, 0.16])], [1.42, above([-0.02, 0.8, 0.2])], [seconds, above([0, HIP, 0])]);
  const walks = feet(treads(1, [0.13, -0.05], [0.35, 0.15, 0.24], [2.2, 0.13, -0.05]), [[0, standing(-1)], [0.3, standing(-1)], [first, { ...step(-0.15, -0.08, 0.05, 26, -14), knee: [0, 0, 1] }], [1.6, { ...step(-0.15, -0.08, 0.05, 26, -14), knee: [0, 0, 1] }], [1.9, standing(-1)]]);
  const grabs = smooth(0.08, first - 0.05);
  const lets = smooth(1.5, 1.9);
  pairTurned("strike-knife", { seconds, next: "idle", enemyNext: "lying-on-back", travel: [0, 0], at: [0, away], turn: 180, end: [0, far], turns: 0, blend: 0.12 }, enemy, (time, other) => {
    const pose = { ...trunk(body(time)), place: place(time), ...walks(time) };
    const shoulder = world({ at: pointOn(other, "chest", [-0.19, 1.48, 0.08]), fingers: [0.1, 0.1, 1], palm: [-0.3, -1, 0], elbow: [1, -0.5, 0], fist: 45 });
    const pushes = inWorld(pose, { at: [0.12, 1.32, 0.5], fingers: [0, 0.9, 0.4], palm: [0, -0.3, 1], elbow: [1, -0.8, 0], fist: 5 });
    const into = (z) => ({ at: pointOn(other, "chest", [0.04, 1.1, z]), shaft: [0.1, 0.25, 0.96], edge: [0, -0.96, 0.25], elbow: [-0.8, -0.7, -0.6] });
    const back = { on: [-0.29, 1.03, 0.16], shaft: [0.15, 0.15, 0.95], edge: [0, -1, 0.1], elbow: [-0.6, -0.4, -1] };
    const gun = knifeAlong(pose, time, [0, CARRIED], [0.2, back], [first, into(0.21)], [first + 0.08, into(0.21)], [0.62, back], [second, into(0.2)], [1.2, into(0.2)], [1.42, { ...back, on: [-0.28, 1.08, 0.2] }], [2, CARRIED]);
    return { ...pose, gun, leftHand: handOver(handOver(handOver(inWorld(pose, LOOSE.leftHand), shoulder, grabs(time)), pushes, smooth(1.2, 1.4)(time)), inWorld(pose, LOOSE.leftHand), lets(time)) };
  });
}

// -- A leap at somebody ------------------------------------------------------

{
  // The blade is in at 0.55, both are down at 1.05, and it goes in again at 1.5. The names say from which side of them it comes.
  const seconds = 2.6;
  const start = 2.35;
  const [hit, down, again] = [0.55, 1.05, 1.5];
  const far = 0.85;
  const travel = [0.62, 2.75];
  const end = moved(CROUCHED, [travel[0], 0, travel[1]]);
  const hips = keys([0, above([0, 0.79, 0])], [0.18, above([0, 0.66, 0.55])], [0.36, above([0, 0.95, 1.2])], [hit, above([0, 0.98, 1.72])], [0.75, above([0, 0.84, 2.3])], [down, above([0, 0.55, 2.86])], [1.2, above([0, 0.53, 2.95])], [1.75, above([0, 0.54, 2.95])], [2.15, above([0.3, 0.6, 2.85])], [seconds, end.place]);
  const body = keys([0, [8, 4, 4, -5]], [0.18, [30, 8, 8, -14]], [0.36, [34, -8, -6, -10]], [hit, [44, 8, 8, -12]], [0.75, [48, 12, 10, -14]], [down, [44, 16, 14, -8]], [1.3, [14, 2, 2, 10]], [again, [40, 18, 16, 0]], [1.7, [38, 16, 14, 0]], [2.15, [18, 10, 10, 0]], [seconds, [8, 8, 8, -8]]);
  const kneels = (m) => ({ at: [m * 0.3, 0.19, 2.56], turn: [82, m * 14], knee: [m * 0.55, -0.6, 1] });
  const walks = feet(
    [[0, { at: [0.1, 0.35, -0.3], turn: [60, 4], knee: [0, 0, 1] }], [0.2, { at: [0.1, 0.4, 0.2], turn: [60, 4], knee: [0, 0, 1] }], [0.45, { at: [0.14, 0.6, 0.85], turn: [80, 6], knee: [0.2, -0.6, 1] }], [0.78, { at: [0.24, 0.42, 1.8], turn: [90, 10], knee: [0.4, -0.7, 0.8] }], [down, kneels(1)], [1.8, kneels(1)], [2.1, { at: [0.6, 0.2, 2.85], turn: [15, 10], knee: [0.4, 0, 1] }], [2.3, { ...end.leftFoot }]],
    [[0, { at: [-0.1, 0.095, 0.2], turn: [0, -4], knee: [0, 0, 1] }], [0.2, { at: [-0.1, 0.14, 0.24], turn: [30, -4], knee: [0, 0, 1] }], [0.45, { at: [-0.14, 0.4, 0.85], turn: [80, -6], knee: [-0.2, -0.6, 1] }], [0.78, { at: [-0.24, 0.38, 1.76], turn: [94, -10], knee: [-0.4, -0.7, 0.8] }], [down, kneels(-1)], [2, kneels(-1)], [2.3, { at: [0.1, 0.45, 2.35], turn: [70, -6], knee: [-0.2, 0, 1] }], [seconds, { ...end.rightFoot, toes: undefined }]].map(([at, { toes, ...foot }]) => [at, foot]),
  );
  const [grabs, lets] = [smooth(0.32, hit), smooth(1.75, 2.2)];
  const attacker = (time, other) => {
    const [pitch, spine, chest, head] = body(time);
    const turn = smooth(2, seconds)(time);
    const pose = { place: hips(time), hips: [pitch, -8 * turn, 0], spine: [spine, 4 * turn, 0], chest: [chest, 4 * turn, 0], neck: [head, 0, 0], head: [head, 0, 0], ...walks(time) };
    // Whatever side of the body looks to the attacker.
    const [x, y, z] = pointOn(other, "chest", [0, 1.3, 0]);
    const onTop = smooth(0.7, down)(time);
    const chestAt = (left, up) => [x + left, y + up * onTop, z - up * (1 - onTop)];
    const holds = world({ at: chestAt(0.17, 0.15), fingers: [-0.2, 0.3 - onTop * 0.6, 1], palm: [-0.2, -onTop, 1 - onTop], elbow: [1, -0.2, 0], fist: 35 });
    const runs = inWorld(pose, { at: [0.24, 1.15, 0.34], fingers: [-0.2, 0.1, 1], palm: [-1, -0.4, 0], elbow: [0.7, -1, -0.4], fist: 30 });
    const raised = { on: [-0.24, 1.72, 0.2], shaft: [0.05, 0.3, 0.95], edge: [0, -1, 0.3], elbow: [-1, 0.1, 0] };
    const into = (up) => ({ at: chestAt(-0.04, up), shaft: [0.05, -0.35 - onTop * 0.6, 0.9 - onTop * 0.75], edge: [0, -0.4, -0.9], elbow: [-1, 0.3, -0.2] });
    const gun = knifeAlong(pose, time, [0, CARRIED], [0.32, raised], [hit, into(0.22)], [0.82, into(0.2)], [1.25, { ...raised, shaft: [0.05, -0.2, 0.95] }], [again, into(0.2)], [1.72, into(0.2)], [2.15, CARRIED]);
    return { ...pose, gun, leftHand: handOver(handOver(runs, holds, grabs(time)), inWorld(pose, CROUCHED.leftHand ?? LOOSE.leftHand), lets(time)) };
  };
  const jolts = (own) => (time) => {
    const pose = own(time);
    if (time < again || time > again + 0.35) return pose;
    const [t] = keys([again, [0]], [again + 0.06, [1]], [again + 0.35, [0]])(time);
    return { ...pose, neck: add(pose.neck, [t * 10, 0, 0]), head: add(pose.head, [t * 6, 0, 0]) };
  };
  const falls = (isAhead) => jolts(goesOver(stands({
    moves: isAhead ? [[0, [0, 1, 0]], [hit, [0, 1, 0]], [hit + 0.1, [4, -14, -20]]] : [[0, [0, 1, 0]], [0.3, [0, 1, 0]], [hit, [-4, -2, -8]], [hit + 0.1, [-8, 8, 14]]],
    left: isAhead ? [[0, LOOSE.leftHand], [hit, LOOSE.leftHand], [hit + 0.12, BACK(1)]] : [[0, LOOSE.leftHand], [0.3, LOOSE.leftHand], [hit, { at: [0.2, 1.4, 0.36], fingers: [-0.1, 0.9, 0.3], palm: [0, -0.2, 1], elbow: [1, -0.6, 0], fist: 5 }]],
    right: isAhead ? [[0, LOOSE.rightHand], [hit, LOOSE.rightHand], [hit + 0.12, BACK(-1)]] : [[0, LOOSE.rightHand], [0.34, LOOSE.rightHand], [hit + 0.04, { at: [-0.2, 1.36, 0.34], fingers: [0.1, 0.9, 0.3], palm: [0, -0.2, 1], elbow: [-1, -0.6, 0], fist: 5 }]],
  }), { from: hit + 0.1, down, far, isAhead }));
  for (const [side, turn] of [["back", 0], ["front", 180], ["left", 90], ["right", -90]]) {
    const own = falls(side === "back");
    // Those who are hit from the side get turned around to it, and fall on the back.
    const last = side === "back" ? 0 : turn === -90 ? -180 : 180;
    const faces = keys([0, [turn]], [hit - 0.1, [turn]], [0.85, [last]]);
    const enemy = (time) => moved(rotated(own(time), faces(time)[0]), [0, 0, start]);
    pairTurned(`dive-stab-${side}`, { seconds, next: "crouch-idle", enemyNext: side === "back" ? "lying-on-front" : "lying-on-back", travel, at: [0, start], turn, end: [0, far], turns: last - turn }, enemy, attacker);
  }
}

// -- Thrown, and taken back --------------------------------------------------

{
  // It leaves the hand at 0.45 seconds.
  const [seconds, leaves] = [1, 0.45];
  const gone = [[0, "right"], [leaves, "side"]];
  const lean = keys([0, [0, 0]], [0.25, [-34, -8]], [leaves, [18, 12]], [0.62, [32, 18]], [seconds, [0, 0]]);
  const goes = track([0, { ...CARRIED, at: CARRIED.on, fist: FIST }], [0.25, { at: [-0.27, 1.64, -0.02], shaft: [0.05, 0.6, -0.8], edge: [0, 0.8, 0.6], elbow: [-1, 0, 0.2], fist: FIST }], [0.36, { at: [-0.23, 1.68, 0.22], shaft: [0.02, 1, 0.1], edge: [0, -0.1, 1], elbow: [-1, -0.1, 0.3], fist: 55 }], [leaves, { at: [-0.14, 1.52, 0.5], shaft: [0, 0.3, 0.95], edge: [0, -0.95, 0.3], elbow: [-1, -0.5, 0.2], fist: 20 }], [0.62, { at: [0, 1.2, 0.46], shaft: [0.1, -0.4, 0.9], edge: [0, -0.9, -0.4], elbow: [-0.9, -0.9, 0], fist: 5 }], [seconds, { ...CARRIED, at: CARRIED.on, fist: 25 }]);
  const aims = keys([0, [0]], [0.22, [1]], [0.4, [1]], [0.7, [0]]);
  make("throw-knife", { part: "torso", seconds, blend: 0.1, gun: gone }, (time) => {
    const pose = turned(lean(time));
    const points = { ...GUARD, at: [0.16, 1.42, 0.46], fingers: [-0.1, 0.2, 1], palm: [-0.4, -1, 0], fist: 10 };
    const [t] = aims(time);
    const { leftHand } = LOOSE;
    return { ...pose, gun: held(goes(time)), leftHand: { ...handOver(leftHand, points, t), fist: 25 - 15 * t } };
  });
}
/** The knife is in something until `takes`, and then comes out into `out`. */
function takesBack(name, { seconds, takes, bodyAt, placeAt, walks, there, out, left }) {
  const [body, place] = [keys(...bodyAt), keys(...placeAt)];
  make(name, { part: "whole", seconds, next: "idle", blend: 0.2, gun: [[0, "side"], [takes, "right"]] }, (time) => {
    const pose = { ...trunk(body(time)), place: above(place(time)), ...walks(time) };
    const open = { on: [-0.3, 1.0, 0.1], shaft: [0.1, -0.4, 0.9], edge: [0, -1, 0], elbow: [-0.7, -0.6, -1], fist: 25 };
    const near = { ...there, at: add(there.at, [0, 0.05, -0.08]), fist: 5 };
    const gun = knifeAlong(pose, time, [0, open], [takes * 0.7, near], [takes, there], ...out, [seconds, CARRIED]);
    return { ...pose, gun, leftHand: handAt(pose, time, ...left) };
  });
}
const STILL = [[0, [0, HIP, 0]]];
{
  const [seconds, takes] = [1.45, 0.6];
  const low = [-0.02, 0.5, -0.06];
  takesBack("pick-up-knife", {
    seconds, takes,
    placeAt: [...STILL, [0.12, [0, 0.81, 0]], [takes - 0.05, low], [takes + 0.1, low], [seconds, [0, HIP, 0]]],
    bodyAt: [[0, [0, 1, 6, -6]], [0.12, [8, 5, 14, -10]], [takes - 0.05, [42, 34, -14, -6]], [takes + 0.1, [42, 32, -14, -6]], [1.1, [12, 10, 4, 0]], [seconds, [0, 1, 0, 0]]],
    walks: feet([[0, standing(1)], [0.12, standing(1)], [0.42, { at: [0.14, 0.17, -0.34], turn: [58, 6], knee: [0.3, -0.2, 1] }], [0.85, { at: [0.14, 0.17, -0.34], turn: [58, 6], knee: [0.3, -0.2, 1] }], [1.25, standing(1)]], [[0, standing(-1)], [0.06, standing(-1)], [0.2, { ...step(-0.15, 0.05, 0.06, 6, -8), knee: [-0.1, 0, 1] }], [0.36, { ...step(-0.15, 0.14, 0, 0, -8), knee: [-0.2, 0, 1] }], [0.95, { ...step(-0.15, 0.14, 0, 0, -8), knee: [-0.2, 0, 1] }], [1.12, { ...step(-0.14, 0.04, 0.05, 6, -6), knee: [0, 0, 1] }], [1.28, standing(-1)]]),
    there: { at: [-0.12, 0.11, 0.46], shaft: [0.1, -0.3, 0.95], edge: [0, -0.95, -0.3], elbow: [-0.9, 0.2, -0.4], fist: FIST },
    out: [[takes + 0.08, { at: [-0.12, 0.13, 0.45], shaft: [0.1, -0.3, 0.95], edge: [0, -0.95, -0.3], elbow: [-0.9, 0.2, -0.4] }], [1.1, { on: [-0.2, 1.1, 0.3], shaft: [0.3, 0.2, 0.9], edge: [0, -0.9, 0.2], elbow: [-0.8, -0.8, -0.4] }]],
    left: [[0, LOOSE.leftHand], [0.45, { at: [0.2, 1.05, 0.28], fingers: [-0.2, -0.6, 0.8], palm: [0, -0.8, -0.6], elbow: [1, 0, -0.3], fist: 20 }], [0.8, { at: [0.2, 1.05, 0.28], fingers: [-0.2, -0.6, 0.8], palm: [0, -0.8, -0.6], elbow: [1, 0, -0.3], fist: 20 }], [1.3, LOOSE.leftHand]],
  });
}
// The wall is 0.62 m ahead, and the grip 0.4 m. A hand against the wall, and three pulls until it comes out at 1.15 seconds.
for (const [name, high, down] of [["pull-knife-wall", 1.35, 0], ["pull-knife-wall-low", 0.8, 1]]) {
  const [seconds, takes, comes] = [2, 0.5, 1.15];
  const there = { at: [-0.08, high, 0.38], shaft: [0.05, 0, 1], edge: [0, -1, 0], elbow: [-1, -0.5, -0.4], fist: FIST };
  const bent = [14 * down, 20 * down, -10 * down];
  const pulls = [0.65, 0.85];
  takesBack(name, {
    seconds, takes,
    placeAt: [...STILL, [takes, [0, HIP - down * 0.26, 0.02]], ...pulls.flatMap((at) => [[at, [0, HIP - down * 0.26 - 0.02, -0.03]], [at + 0.1, [0, HIP - down * 0.26, 0.02]]]), [comes, [0, HIP - down * 0.24, -0.05]], [comes + 0.16, [-0.02, HIP - down * 0.12 - 0.03, -0.12]], [seconds, [0, HIP, 0]]],
    bodyAt: [[0, [0, 1, 4, 0]], [takes, [6 + bent[0], 4 + bent[1], 2 + bent[2], -6]], ...pulls.flatMap((at) => [[at, [2 + bent[0], bent[1], 6 + bent[2], -12]], [at + 0.1, [6 + bent[0], 4 + bent[1], 4 + bent[2], -6]]]), [comes, [bent[0], bent[1], 4 + bent[2], -14]], [comes + 0.16, [-4 + bent[0] * 0.4, -6 + bent[1] * 0.4, 4, -18]], [1.6, [0, 2, 20, -10]], [seconds, [0, 1, 0, 0]]],
    walks: feet([[0, standing(1)], [0.1, standing(1)], [0.25, { ...step(0.14, 0.06, 0.05, 4, 8), knee: [0.1, 0, 1] }], [0.4, { ...step(0.15, 0.2, 0, 0, 8), knee: [0.1, 0, 1] }], [1.45, { ...step(0.15, 0.2, 0, 0, 8), knee: [0.1, 0, 1] }], [1.6, { ...step(0.14, 0.06, 0.05, 4, 8), knee: [0.1, 0, 1] }], [1.75, standing(1)]], [[0, standing(-1)], [comes, standing(-1)], [comes + 0.1, { ...step(-0.14, -0.16, 0.05, 6, -10), knee: [0, 0, 1] }], [comes + 0.22, { ...step(-0.15, -0.28, 0, 0, -12), knee: [0, 0, 1] }], [1.75, { ...step(-0.15, -0.28, 0, 0, -12), knee: [0, 0, 1] }], [1.95, standing(-1)]]),
    there,
    out: [...pulls.flatMap((at) => [[at, { ...there, at: add(there.at, [0, 0.01, -0.025]), shaft: [0.05, 0.06, 1] }], [at + 0.1, { ...there, at: add(there.at, [0, -0.01, -0.02]), shaft: [0.05, -0.06, 1] }]]), [comes - 0.05, { ...there, at: add(there.at, [0, 0, -0.03]) }], [comes + 0.14, { on: [-0.32, 1.12, 0.12], shaft: [0.15, 0.1, 1], edge: [0, -1, 0.1], elbow: [-0.7, -0.4, -1] }], [1.6, { on: [-0.14, 1.26, 0.3], shaft: [0.4, 0.6, 0.6], edge: [0, -0.6, 0.6], elbow: [-0.9, -0.9, -0.2] }]],
    left: [[0, LOOSE.leftHand], [takes, world({ at: [0.24, high + 0.08, 0.55], fingers: [-0.15, 0.95, 0.2], palm: [0, -0.1, 1], elbow: [1, -0.6, -0.2], fist: "flat" })], [comes, world({ at: [0.24, high + 0.08, 0.55], fingers: [-0.15, 0.95, 0.2], palm: [0, -0.1, 1], elbow: [1, -0.6, -0.2], fist: "flat" })], [1.7, LOOSE.leftHand]],
  });
}
{
  // The body lies across, with its chest 0.5 m ahead. A hand on it, a pull until 1.05 seconds, and the blade is wiped on it twice.
  const [seconds, takes, comes] = [2.9, 0.65, 1.05];
  const low = [0, 0.48, 0];
  const there = { at: [-0.05, 0.4, 0.5], shaft: [0.02, -1, 0.15], edge: [0, 0, -1], elbow: [-1, 0.4, -0.2], fist: FIST };
  const wipe = (x) => ({ at: [x, 0.33, 0.52], shaft: [0.95, -0.02, 0.3], edge: [0, -0.3, 0.9], elbow: [-1, 0.1, -0.4] });
  const holds = world({ at: [0.18, 0.31, 0.5], fingers: [-0.3, -0.15, 1], palm: [0, -1, 0], elbow: [1, 0.2, -0.3], fist: 5 });
  takesBack("pull-knife-body", {
    seconds, takes,
    placeAt: [...STILL, [0.14, [0, 0.81, 0]], [takes - 0.05, low], [comes, [0, 0.5, -0.03]], [2.1, low], [seconds, [0, HIP, 0]]],
    bodyAt: [[0, [0, 1, 8, 0]], [0.14, [8, 5, 14, 0]], [takes - 0.05, [30, 26, 4, 0]], [comes - 0.05, [28, 22, 6, 0]], [comes + 0.12, [20, 12, 10, -6]], [1.5, [30, 26, 6, -4]], [2.05, [30, 26, 6, 4]], [2.5, [10, 8, 4, 0]], [seconds, [0, 1, 0, 0]]],
    walks: feet([[0, standing(1)], [0.06, standing(1)], [0.2, { ...step(0.15, 0.03, 0.06, 6, 8), knee: [0.1, 0, 1] }], [0.36, { ...step(0.17, 0.12, 0, 0, 12), knee: [0.35, 0, 1] }], [2.35, { ...step(0.17, 0.12, 0, 0, 12), knee: [0.35, 0, 1] }], [2.52, { ...step(0.15, 0.03, 0.05, 6, 8), knee: [0.1, 0, 1] }], [2.68, standing(1)]], [[0, standing(-1)], [0.14, standing(-1)], [0.5, { at: [-0.15, 0.17, -0.34], turn: [58, -6], knee: [-0.35, -0.2, 1] }], [2.2, { at: [-0.15, 0.17, -0.34], turn: [58, -6], knee: [-0.35, -0.2, 1] }], [2.65, standing(-1)]]),
    there,
    out: [[0.85, { ...there, at: add(there.at, [0, 0.03, 0]), shaft: [0.08, -1, 0.1] }], [comes - 0.05, { ...there, at: add(there.at, [0, 0.05, 0]) }], [comes + 0.12, { ...there, at: [-0.14, 0.75, 0.42], shaft: [0.1, -0.8, 0.6] }], [1.4, wipe(-0.22)], [1.6, wipe(-0.06)], [1.8, wipe(-0.22)], [2, wipe(-0.06)], [2.5, { on: [-0.2, 1.1, 0.28], shaft: [0.3, 0.2, 0.9], edge: [0, -0.9, 0.2], elbow: [-0.8, -0.8, -0.4] }]],
    left: [[0, LOOSE.leftHand], [takes, holds], [2.05, holds], [2.6, LOOSE.leftHand]],
  });
}
