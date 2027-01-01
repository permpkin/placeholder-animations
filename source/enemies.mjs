// What two soldiers do together. Both are described in the same place: where the attacker is when it begins. The enemy has the back turned.
import { CROUCHED, gait, steps } from "./basics.mjs";
import { above, add, ANKLE, keys, make, mirrored, mix, pointOn, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_BACK, ON_FRONT } from "./together.mjs";

/** Metres from the attacker to the enemy when the attacker is close enough to grab, and between their hips afterwards. */
const CLOSE = 0.8;
const BODY = 0.25;
/** Makes an animation and the one of the enemy, which has the same name with "-enemy" after it. */
export function pair(name, { seconds, next, travel = [0, 0], enemyNext, enemyTravel = travel, at = [0, CLOSE], repeats = false, blend, gun }, enemyAt, attackerAt) {
  make(name, { part: "whole", seconds, next, travel, repeats, blend, gun, partners: [{ animation: `${name}-enemy`, at, turn: 0 }] }, travelling(seconds, travel, (time) => attackerAt(time, enemyAt(time))));
  make(`${name}-enemy`, { part: "whole", seconds, next: enemyNext, travel: enemyTravel, repeats, blend }, travelling(seconds, enemyTravel, (time) => moved(enemyAt(time), [-at[0], 0, -at[1]])));
}

// -- Chokehold ---------------------------------------------------------------

/** The left arm around the neck of whoever has this pose, from behind. */
const around = (enemy, tight = 0) => ({ ...world({ fingers: [-0.9, 0.1, -0.45], palm: [0.3, -0.1, -1], elbow: [1, -0.35, 0.8], fist: 45 }), at: pointOn(enemy, "neck", [-0.11 - tight * 0.02, 1.4, 0.09 - tight * 0.02]) });
const GUN = { at: [-0.25, 1.1, 0.1], along: [0.12, -0.1, 1], elbow: [-0.9, -0.8, -0.7] };
/** Hands of the enemy on that arm. */
const pulling = (enemy) => ({
  leftHand: world({ at: pointOn(enemy, "neck", [0.12, 1.31, 0.13]), fingers: [-0.5, 0.8, -0.3], palm: [-0.2, -0.2, -1], elbow: [0.8, -1, 0.3], fist: 45 }),
  rightHand: world({ at: pointOn(enemy, "neck", [-0.08, 1.3, 0.16]), fingers: [0.4, 0.9, -0.2], palm: [0.2, -0.2, -1], elbow: [-0.8, -1, 0.3], fist: 45 }),
});
const HOLDING = { place: above([0, 0.8, 0]), hips: [0, 6, 0], spine: [3, 4, 0], chest: [4, 6, 0], neck: [0, -6, -3], head: [2, -8, -6], leftFoot: step(0.15, 0.06, 0, 0, 8), rightFoot: step(-0.16, -0.2, 0, 0, -20), gun: GUN };
const HELD = { place: above([0.01, 0.78, BODY]), hips: [-6, 0, 0], spine: [-5, 0, 0], chest: [-5, 0, 0], neck: [-6, 0, 3], head: [-8, 0, 5], leftFoot: step(0.12, 0.36, 0, 0, 8), rightFoot: step(-0.12, 0.28, 0, 0, -12) };
/** Struggling, more or less. */
function held(time, force = 1) {
  const a = wave(time / 1.1) * force;
  const b = wave(time / 0.7, 0.2) * force;
  const pose = { ...HELD, hips: add(HELD.hips, [b, a * 3, a]), chest: add(HELD.chest, [b * 2, a * 5, 0]), head: add(HELD.head, [b * 2, -a * 6, a * 3]) };
  return { ...pose, ...pulling(pose) };
}
const holds = (time, enemy) => ({ ...HOLDING, chest: add(HOLDING.chest, [0, wave(time / 1.1) * 2, 0]), leftHand: around(enemy) });

{
  const seconds = 1;
  // The attacker makes all of the way, less what is left between the bodies.
  const far = CLOSE - BODY;
  const closes = smooth(0, 0.55);
  const caught = smooth(0.4, 0.62);
  const back = smooth(0.5, 0.85);
  const standing = { place: above([0, 0.84, CLOSE]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
  const enemy = (time) => {
    const there = moved(HELD, [0, 0, far]);
    const pose = { ...mixed(standing, there, back(time)), leftFoot: track([0, step(0.13, CLOSE - 0.05, 0, 0, 6)], [0.55, step(0.13, CLOSE - 0.05, 0, 0, 6)], [0.7, step(0.13, CLOSE + 0.02, 0.06, 10, 6)], [0.85, there.leftFoot])(time), rightFoot: track([0, step(-0.13, CLOSE - 0.05, 0, 0, -6)], [0.7, step(-0.13, CLOSE - 0.05, 0.03, 10, -6)], [seconds, there.rightFoot])(time) };
    const pulls = pulling(pose);
    const t = smooth(0.55, 0.85)(time);
    return { ...pose, leftHand: handOver(inWorld(pose, LOOSE.leftHand), pulls.leftHand, t), rightHand: handOver(inWorld(pose, LOOSE.rightHand), pulls.rightHand, t) };
  };
  pair("choke-grab", { seconds, next: "choke-hold", enemyNext: "choke-hold-enemy", travel: [0, far] }, enemy, (time, other) => {
    const start = { place: above([0, 0.8, 0]), hips: [10, 0, 0], spine: [6, 0, 0], chest: [6, 0, 0], neck: [-6, 0, 0], head: [-8, 0, 0] };
    const end = moved(HOLDING, [0, 0, far]);
    const pose = { ...HOLDING, ...mixed(start, end, closes(time)), leftFoot: track([0, step(0.13, -0.02, 0, 0, 6)], [0.1, step(0.13, 0, 0.04, 14, 6)], [0.34, end.leftFoot])(time), rightFoot: track([0, step(-0.13, -0.08, 0, 0, -8)], [0.32, step(-0.13, -0.06, 0.04, 20, -8)], [0.6, end.rightFoot])(time) };
    const reaching = world({ at: [0.24, 1.42, Math.min(0.42 + time, 0.95)], fingers: [-0.2, 0.2, 1], palm: [-0.8, -0.4, 0], elbow: [1, -0.4, 0], fist: 15 });
    return { ...pose, leftHand: handOver(reaching, around(other), caught(time)) };
  });
}
// After the grab both have come as far, so the enemy still stands as far ahead as in the beginning.
const HOLD = { seconds: 7.7, repeats: true, blend: 0.2 };
pair("choke-hold", HOLD, (time) => held(time), holds);
{
  const look = { ...steps.walk, seconds: 1.4, speed: 0.55, stance: 0.68, front: 0.24, wide: 0.14, plant: [[0, [0.01, -6]], [0.2, [0, 0]], [0.6, [0, 0]], [1, [0.05, 22]]], swing: [[0, [0.05, 22]], [0.4, [0.07, 12]], [1, [0.01, -6]]] };
  const legs = gait(look);
  const travel = [0, look.speed * look.seconds];
  const walks = (pose, time, ahead, late) => {
    const { leftFoot, rightFoot } = legs((time - late + look.seconds) % look.seconds);
    const on = (foot) => ({ ...foot, at: add(foot.at, [0, 0, ahead + (travel[1] * time) / look.seconds]) });
    return { ...pose, place: add(pose.place, [wave(time / look.seconds) * 0.015, Math.abs(wave(time / look.seconds)) * 0.012, (travel[1] * time) / look.seconds]), leftFoot: on(leftFoot), rightFoot: on(rightFoot) };
  };
  pair("choke-walk", { seconds: look.seconds, repeats: true, travel }, (time) => {
    const a = wave(time / look.seconds);
    const pose = walks({ ...HELD, hips: add(HELD.hips, [0, a * 3, 0]), chest: add(HELD.chest, [0, a * 4, 0]) }, time, BODY + 0.02, 0);
    return { ...pose, ...pulling(pose) };
  }, (time, enemy) => ({ ...walks(HOLDING, time, -0.04, 0.06), leftHand: around(enemy) }));
}
/** Goes limp in the arms of the attacker, and then down on the back. `falls` is when, and the attacker is there for as long as it takes. */
function goesLimp({ seconds, limp, falls, down, end, sits }) {
  const weak = smooth(...limp);
  const lies = moved(ON_BACK, [end[0], 0, end[1]]);
  const place = keys([0, HELD.place], [falls, add(HELD.place, [0, -0.04, -0.02])], [(falls + down) / 2, above(sits)], [down, lies.place], [seconds, lies.place]);
  const lean = keys([0, [-6]], [falls, [-10]], [(falls + down) / 2, [-34]], [down, [-88]], [seconds, [-88]]);
  const slack = keys([0, [0]], [limp[1], [1]], [(falls + down) / 2, [1]], [down, [0]]);
  const middle = (falls + down) / 2;
  const left = track([0, HELD.leftFoot], [falls, HELD.leftFoot], [middle, { at: [0.14, ANKLE, sits[2] + 0.5], turn: [-10, 10], knee: [0.2, 1, 0.6] }], [down, lies.leftFoot]);
  const right = track([0, HELD.rightFoot], [falls, HELD.rightFoot], [middle, { at: [-0.14, ANKLE, sits[2] + 0.42], turn: [-6, -14], knee: [-0.3, 1, 0.6] }], [down, lies.rightFoot]);
  const drops = smooth(limp[0], limp[1]);
  const lands = smooth(middle, down);
  return (time) => {
    const struggle = held(time, 1.4 * (1 - weak(time)));
    const s = slack(time)[0];
    const l = lands(time);
    const pose = { ...mixed(struggle, lies, l), place: place(time), hips: [lean(time)[0], struggle.hips[1] * (1 - l), 0], leftFoot: { knee: [0, 0, 1], ...left(time) }, rightFoot: { knee: [0, 0, 1], ...right(time) } };
    pose.chest = add(pose.chest, [s * 8, 0, 0]);
    pose.neck = add(pose.neck, [s * 26, 0, s * 6]);
    pose.head = add(pose.head, [s * 26, 0, s * 8]);
    const pulls = pulling(pose);
    const hand = (name) => handOver(handOver(pulls[name], inWorld(pose, LOOSE[name]), drops(time)), lies[name], l);
    return { ...pose, leftHand: hand("leftHand"), rightHand: hand("rightHand") };
  };
}
{
  // Lets go, and the enemy drops.
  const seconds = 2.5;
  const travel = [0, -0.55];
  const enemyTravel = [0, -0.35];
  const enemy = goesLimp({ seconds, limp: [0.9, 1.4], falls: 1.5, down: 2.15, end: [0, CLOSE + enemyTravel[1]], sits: [0.02, 0.36, 0.4] });
  const lets = smooth(1.5, 1.75);
  const goes = smooth(1.45, 2.2);
  pair("choke-out", { seconds, next: "idle", enemyNext: "lying-on-back", travel, enemyTravel }, enemy, (time, other) => {
    const tight = smooth(0, 0.3)(time) * (1 - goes(time));
    const free = { place: above([0, 0.835, travel[1]]), hips: [2, 0, 0], spine: [3, 0, 0], chest: [4, 0, 0], neck: [8, 0, 0], head: [12, 0, 0] };
    const pose = { ...HOLDING, ...mixed({ ...HOLDING, spine: add(HOLDING.spine, [-8 * tight, 0, 0]) }, free, goes(time)), leftFoot: track([0, HOLDING.leftFoot], [1.55, HOLDING.leftFoot], [1.75, step(0.15, -0.3, 0.08, 6, 8)], [1.95, step(0.13, -0.6, 0, 0, 6)])(time), rightFoot: track([0, HOLDING.rightFoot], [1.9, HOLDING.rightFoot], [2.05, step(-0.14, -0.4, 0.07, 6, -8)], [2.25, step(-0.13, -0.6, 0, 0, -6)])(time) };
    return { ...pose, leftHand: handOver(around(other, tight), inWorld(pose, LOOSE.leftHand), lets(time)) };
  });
}
{
  // Goes down together with the enemy, and lays the head on the ground.
  const seconds = 3.8;
  const travel = [0, -0.85];
  const enemyTravel = [0, -0.5];
  const enemy = goesLimp({ seconds, limp: [1, 1.7], falls: 1.7, down: 3, end: [0, CLOSE + enemyTravel[1]], sits: [0.02, 0.34, 0.3] });
  const lets = smooth(3.05, 3.4);
  const low = { ...moved(CROUCHED, [0, 0, travel[1]]) };
  const goes = keys([0, HOLDING.place], [1.7, add(HOLDING.place, [0, -0.02, -0.04])], [2.35, above([0, 0.56, -0.42])], [3, above([0, 0.44, -0.8])], [seconds, low.place]);
  const leans = smooth(1.7, 2.8);
  const rises = smooth(3.1, seconds);
  const over = { hips: [30, 0, 0], spine: [22, 0, 0], chest: [18, 0, 0], neck: [-6, 0, 0], head: [0, 0, 0] };
  pair("choke-out-silent", { seconds, next: "crouch-idle", enemyNext: "lying-on-back", travel, enemyTravel }, enemy, (time, other) => {
    const tight = smooth(0, 0.3)(time) * (1 - leans(time));
    const pose = {
      ...HOLDING, ...mixed(mixed({ ...HOLDING, spine: add(HOLDING.spine, [-8 * tight, 0, 0]) }, over, leans(time)), low, rises(time)), place: goes(time),
      leftFoot: { knee: [0.2, 0, 1], ...track([0, HOLDING.leftFoot], [1.9, HOLDING.leftFoot], [2.1, step(0.17, -0.25, 0.07, 6, 10)], [2.35, step(0.17, -0.62, 0, 0, 10)], [3.2, step(0.17, -0.62, 0, 0, 10)], [seconds, { at: low.leftFoot.at, turn: low.leftFoot.turn }])(time) },
      rightFoot: { knee: [-0.35, -0.3, 1], ...track([0, HOLDING.rightFoot], [1.6, HOLDING.rightFoot], [1.75, step(-0.16, -0.45, 0.07, 10, -10)], [1.95, step(-0.16, -0.75, 0.02, 14, -10)], [2.6, { at: [-0.15, 0.17, -1.15], turn: [55, -6] }], [seconds, { at: low.rightFoot.at, turn: low.rightFoot.turn }])(time) },
    };
    return { ...pose, leftHand: handOver(around(other, tight), inWorld(pose, { ...LOOSE.leftHand, at: [0.2, 1.05, 0.25], fingers: [-0.3, -0.3, 1], elbow: [0.8, -0.8, -0.4] }), lets(time)) };
  });
}
{
  // Breaks the neck after 0.55 seconds, and pushes the body away.
  const seconds = 2;
  const enemyTravel = [0, 0.3];
  const falls = 0.95;
  const down = 1.65;
  const lies = moved(ON_FRONT, [0, 0, CLOSE + enemyTravel[1]]);
  const goes = smooth(1.15, down);
  const place = keys([0, HELD.place], [falls, add(HELD.place, [0, -0.03, 0.02])], [1.3, above([0, 0.55, 0.62])], [down, lies.place], [seconds, lies.place]);
  const pitch = keys([0, [-6]], [falls, [-4]], [1.3, [36]], [down, [90]], [seconds, [88]]);
  const twist = keys([0, [0]], [0.35, [-16]], [0.52, [62]], [0.8, [50]], [down, [40]]);
  const feet = [["leftFoot", 0], ["rightFoot", 0.06]].map(([name, late]) => [name, track([0, HELD[name]], [1.1 + late, HELD[name]], [1.38, { at: add(HELD[name].at, [0, 0.12, -0.02]), turn: [70, HELD[name].turn[1]] }], [down, { at: lies[name].at, turn: lies[name].turn }])]);
  const bends = keys([1.1, [0, 0, 1]], [down, [0, -1, 0.2]]);
  const enemy = (time) => {
    const struggle = held(time, time < 0.5 ? 1.2 : 0);
    const t = goes(time);
    const limp = smooth(0.5, 0.75)(time) * (1 - t);
    const pose = { ...mixed(struggle, lies, t), place: place(time), hips: [pitch(time)[0], 0, 0], ...Object.fromEntries(feet.map(([name, at]) => [name, { knee: bends(time), toes: 0, ...at(time) }])) };
    pose.neck = [struggle.neck[0] * (1 - t) + limp * 16 - 4 * t, twist(time)[0] * 0.4, limp * 10];
    pose.head = [struggle.head[0] * (1 - t) + limp * 20 - 4 * t, twist(time)[0], limp * 14];
    const pulls = pulling(pose);
    const loose = smooth(0.52, 0.75)(time);
    const hand = (name) => handOver(handOver(pulls[name], inWorld(pose, LOOSE[name]), loose), lies[name], t);
    return { ...pose, leftHand: hand("leftHand"), rightHand: hand("rightHand") };
  };
  const jerk = keys([0, [0]], [0.35, [-14]], [0.52, [30]], [0.8, [20]], [1.15, [-4]], [seconds, [0]]);
  const lean = keys([0, [0]], [0.8, [0]], [1.1, [1]], [1.3, [1]], [seconds, [0]]);
  pair("choke-kill", { seconds, next: "idle", enemyNext: "lying-on-front", travel: [0, 0], enemyTravel }, enemy, (time, other) => {
    const [y] = jerk(time);
    const [l] = lean(time);
    const free = smooth(1.3, seconds)(time);
    const pose = {
      ...HOLDING, ...mixed(HOLDING, { place: above([0, 0.835, 0]), hips: [0, 0, 0] }, free), leftFoot: track([0, HOLDING.leftFoot], [0.85, HOLDING.leftFoot], [1, step(0.14, 0.2, 0.05, 4, 8)], [1.12, step(0.14, 0.3, 0, 0, 8)], [1.5, step(0.14, 0.3, 0, 0, 8)], [1.68, step(0.13, 0.1, 0.05, 6, 6)], [1.88, step(0.13, -0.05, 0, 0, 6)])(time),
      rightFoot: track([0, HOLDING.rightFoot], [1.6, HOLDING.rightFoot], [seconds, step(-0.13, -0.05, 0, 0, -6)])(time),
    };
    pose.place = add(pose.place, [0, -0.04 * l, 0.12 * l]);
    pose.hips = add(pose.hips, [8 * l, y * 0.4, 0]);
    pose.spine = add(pose.spine, [6 * l, y * 0.6, 0]);
    pose.chest = add(pose.chest, [6 * l, y * 0.8, 0]);
    pose.head = add(pose.head, [0, -y * 0.8, 0]);
    // Both palms push the back.
    const push = (m, z = 0) => world({ at: add(pointOn(other, "chest", [m * 0.12, 1.3, -0.16]), [0, 0, z]), fingers: [0, 0.9, 0.4], palm: [0, -0.3, 1], elbow: [m, -0.8, 0], fist: 5 });
    const reach = pointOn(pose, "chest", [0.2, 1.3, 0.55]);
    const pushing = push(1);
    pushing.at = [pushing.at[0], pushing.at[1], Math.min(pushing.at[2], reach[2])];
    if (time > 1.25) pushing.at = reach;
    return { ...pose, leftHand: handOver(handOver(around(other, 1), pushing, smooth(0.72, 0.98)(time)), inWorld(pose, LOOSE.leftHand), smooth(1.35, 1.8)(time)) };
  });
}

// -- Onto an enemy -----------------------------------------------------------

{
  // Hits after 0.55 seconds, and both go down.
  const seconds = 1.9;
  const start = 2.35;
  const travel = [0.5, 2.7];
  const enemyTravel = [0, 0.85];
  const lies = moved(ON_FRONT, [0, 0, start + enemyTravel[1]]);
  const hit = 0.52;
  const down = 0.95;
  const place = keys([0, above([0, 0.84, start])], [hit, above([0, 0.84, start])], [0.72, above([0, 0.62, start + 0.35])], [down, lies.place], [seconds, lies.place]);
  const lean = keys([0, [0, 0, 0]], [hit, [0, 0, 0]], [0.6, [8, -16, -22]], [0.72, [48, -10, -14]], [down, [90, 0, 0]], [seconds, [88, 0, 0]]);
  const goes = smooth(0.65, 1.05);
  const thrown = (m) => world({ at: [m * 0.3, 1.15, start + 0.55], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], elbow: [m, -0.6, 0], fist: 5 });
  const stands = { leftFoot: step(0.13, start - 0.05, 0, 0, 6), rightFoot: step(-0.13, start - 0.05, 0, 0, -6) };
  const enemy = (time) => {
    const [pitch, spine, head] = lean(time);
    const t = goes(time);
    const pose = { place: place(time), hips: [pitch, 0, 0], spine: mix([1 + spine, 0, 0], lies.spine, t), chest: mix([1 + spine, 0, 0], lies.chest, t), neck: mix([head, 0, 0], lies.neck, t), head: mix([head, 0, 0], lies.head, t) };
    for (const name of ["leftFoot", "rightFoot"]) pose[name] = { knee: keys([0.55, [0, 0, 1]], [down, [0, -1, 0.3]])(time), toes: 0, ...track([0, stands[name]], [0.6, stands[name]], [0.76, { at: add(stands[name].at, [0, 0.2, 0.1]), turn: [70, stands[name].turn[1]] }], [1.05, { at: lies[name].at, turn: lies[name].turn }])(time) };
    const flung = smooth(hit, 0.7)(time);
    const lands = smooth(0.78, 1.05)(time);
    for (const [name, m] of [["leftHand", 1], ["rightHand", -1]]) pose[name] = handOver(handOver(inWorld(pose, LOOSE[name]), thrown(m), flung), lies[name], lands);
    return pose;
  };
  const end = moved(CROUCHED, [travel[0], 0, travel[1]]);
  const hips = keys([0, above([0, 0.79, 0])], [0.18, above([0, 0.66, 0.55])], [0.36, above([0, 0.92, 1.25])], [hit, above([0, 0.93, 1.72])], [0.72, above([0, 0.74, 2.2])], [down, above([0, 0.38, 2.62])], [1.15, above([0.06, 0.38, 2.7])], [1.5, above([0.38, 0.52, 2.68])], [seconds, end.place]);
  const body = keys([0, [8, 4, 4, -5]], [0.18, [30, 8, 8, -14]], [0.36, [54, 0, 0, -18]], [hit, [66, 0, 0, -16]], [0.72, [78, 0, 0, -10]], [down, [82, -4, -6, -8]], [1.15, [70, -4, -4, -6]], [1.5, [26, 10, 10, 0]], [seconds, [8, 8, 8, -8]]);
  const feet = {
    leftFoot: track([0, { at: [0.1, 0.35, -0.3], turn: [60, 4], knee: [0, 0, 1] }], [0.2, { at: [0.1, 0.4, 0.2], turn: [60, 4], knee: [0, 0, 1] }], [0.45, { at: [0.12, 0.72, 0.85], turn: [100, 6], knee: [0.2, -0.9, 0.5] }], [0.75, { at: [0.14, 0.6, 1.5], turn: [110, 8], knee: [0.3, -1, 0.3] }], [1, { at: [0.2, 0.16, 1.92], turn: [112, 16], knee: [0.5, -0.8, 0.4] }], [1.2, { at: [0.24, 0.16, 1.96], turn: [100, 14], knee: [0.5, -0.6, 0.6] }], [1.42, { at: [0.5, 0.24, 2.5], turn: [20, 10], knee: [0.4, 0, 1] }], [1.6, end.leftFoot]),
    rightFoot: track([0, { at: [-0.1, ANKLE, 0.2], turn: [0, -4], knee: [0, 0, 1] }], [0.2, { at: [-0.1, 0.14, 0.24], turn: [30, -4], knee: [0, 0, 1] }], [0.45, { at: [-0.12, 0.5, 0.95], turn: [90, -6], knee: [-0.2, -0.7, 0.7] }], [0.75, { at: [-0.14, 0.5, 1.5], turn: [110, -8], knee: [-0.3, -1, 0.3] }], [1, { at: [-0.2, 0.16, 1.92], turn: [112, -16], knee: [-0.5, -0.8, 0.4] }], [1.45, { at: [0.1, 0.2, 2.1], turn: [70, -6], knee: [-0.3, -0.3, 1] }], [seconds, end.rightFoot]),
  };
  const grabs = smooth(0.3, hit);
  const lets = smooth(1.05, 1.4);
  pair("tackle", { seconds, next: "crouch-idle", enemyNext: "lying-on-front", travel, enemyTravel, at: [0, start] }, enemy, (time, other) => {
    const [pitch, spine, chest, head] = body(time);
    const turn = smooth(1.3, seconds)(time);
    const pose = { place: hips(time), hips: [pitch, -8 * turn, 0], spine: [spine, 4 * turn, 0], chest: [chest, 4 * turn, 0], neck: [head, 0, 0], head: [head, 0, 0], leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
    for (const [name, m] of [["leftHand", 1], ["rightHand", -1]]) {
      const runs = inWorld(pose, { at: [m * 0.24, 1.15, 0.34], fingers: [-m * 0.2, 0.1, 1], palm: [-m, -0.4, 0], elbow: [m * 0.7, -1, -0.4], fist: 40 });
      const holdsOn = world({ at: pointOn(other, "chest", [m * 0.2, 1.24, 0.02]), fingers: [-m * 0.3, 0, 1], palm: [-m, 0, 0.2], elbow: [m, -0.3, 0], fist: 35 });
      const rests = inWorld(pose, { at: [m * 0.18, 1.08, 0.3], fingers: [-m * 0.3, -0.2, 1], palm: [-m * 0.6, -0.8, 0], elbow: [m * 0.7, -1, -0.4], fist: 40 });
      pose[name] = handOver(handOver(runs, holdsOn, grabs(time)), rests, lets(time));
    }
    return pose;
  });
}
{
  // The wall is 1 m high, and its middle is 0.55 m ahead. The enemy stands behind it, gets pulled over it on the back, and ends beside the attacker.
  const seconds = 2.3;
  const at = [0, 0.86];
  const travel = [-0.35, -0.35];
  const enemyTravel = [0.45, -1.6];
  const lies = moved(ON_BACK, [at[0] + enemyTravel[0], 0, at[1] + enemyTravel[1]]);
  const place = keys([0, above([0, 0.84, 0.86])], [0.5, above([0, 0.84, 0.86])], [0.78, above([0.02, 1.0, 0.8])], [1, above([0.08, 1.2, 0.56])], [1.22, above([0.22, 1.12, 0.12])], [1.42, above([0.36, 0.62, -0.32])], [1.6, lies.place], [seconds, lies.place]);
  const lean = keys([0, [0, 1, 0]], [0.45, [0, 1, 0]], [0.62, [-16, -8, 14]], [0.8, [-52, -8, 20]], [1, [-84, -6, 14]], [1.22, [-100, 6, 10]], [1.42, [-98, 8, 6]], [1.6, [-88, 0, 0]]);
  const left = track([0, { ...step(0.13, 0.81, 0, 0, 6), knee: [0, 0, 1] }], [0.62, { ...step(0.13, 0.81, 0.02, 10, 6), knee: [0, 0, 1] }], [0.82, { at: [0.16, 0.6, 1.3], turn: [-10, 6], knee: [0.2, 0.4, 1] }], [1, { at: [0.2, 1.2, 1.24], turn: [-50, 8], knee: [0.2, 1, 0.5] }], [1.22, { at: [0.32, 1.42, 0.86], turn: [-70, 10], knee: [0.2, 1, 0.2] }], [1.42, { at: [0.52, 1.0, 0.4], turn: [-60, 14], knee: [0.2, 1, 0.2] }], [1.62, { at: lies.leftFoot.at, turn: lies.leftFoot.turn, knee: lies.leftFoot.knee }]);
  const right = track([0, { ...step(-0.13, 0.81, 0, 0, -6), knee: [0, 0, 1] }], [0.66, { ...step(-0.13, 0.81, 0.03, 16, -6), knee: [0, 0, 1] }], [0.88, { at: [-0.08, 0.7, 1.32], turn: [-10, -6], knee: [-0.2, 0.4, 1] }], [1.05, { at: [0, 1.24, 1.2], turn: [-50, -8], knee: [-0.2, 1, 0.5] }], [1.26, { at: [0.12, 1.4, 0.76], turn: [-70, -10], knee: [-0.3, 1, 0.2] }], [1.46, { at: [0.22, 0.92, 0.36], turn: [-60, -20], knee: [-0.4, 1, 0.2] }], [1.66, { at: lies.rightFoot.at, turn: lies.rightFoot.turn, knee: lies.rightFoot.knee }]);
  const settles = smooth(1.35, 1.7);
  const flails = smooth(0.5, 0.75);
  const enemy = (time) => {
    const [pitch, spine, head] = lean(time);
    const t = settles(time);
    const pose = { place: place(time), hips: [pitch, 0, 0], spine: mix([spine, 0, 0], lies.spine, t), chest: mix([spine, 0, 0], lies.chest, t), neck: mix([head, 0, 0], lies.neck, t), head: mix([head, 0, 0], lies.head, t), leftFoot: left(time), rightFoot: right(time) };
    for (const [name, m] of [["leftHand", 1], ["rightHand", -1]]) {
      const flung = inWorld(pose, { at: [m * (0.45 + wave(time / 0.5, m * 0.2) * 0.05), 1.42, 0.24 + wave(time / 0.4) * 0.06], fingers: [m * 0.6, 0.5, 0.6], palm: [0, -0.4, 1], elbow: [m, -0.6, -0.3], fist: 8 });
      pose[name] = handOver(handOver(inWorld(pose, LOOSE[name]), flung, flails(time)), lies[name], t);
    }
    return pose;
  };
  const hips = keys([0, above([0, 0.84, 0])], [0.4, above([-0.02, 0.8, 0.12])], [0.55, above([-0.02, 0.8, 0.12])], [0.9, above([-0.14, 0.76, -0.12])], [1.25, above([-0.3, 0.7, -0.4])], [1.55, above([-0.34, 0.72, -0.4])], [seconds, above([-0.35, 0.836, -0.35])]);
  const body = keys([0, [0, 1, 0]], [0.4, [26, 10, -10]], [0.55, [26, 10, -10]], [0.9, [6, 6, 0]], [1.25, [20, 14, 4]], [1.5, [24, 14, 6]], [seconds, [0, 1, 0]]);
  // Turns after the enemy, and back again.
  const facing = keys([0, [0]], [0.6, [0]], [1.25, [62]], [1.6, [62]], [seconds, [0]]);
  const feet = {
    leftFoot: track([0, step(0.13, -0.05, 0, 0, 6)], [0.7, step(0.13, -0.05, 0, 0, 6)], [0.85, step(0.06, -0.12, 0.06, 6, 30)], [1.02, step(-0.08, -0.16, 0, 0, 56)], [1.75, step(-0.08, -0.16, 0, 0, 56)], [1.95, step(-0.14, -0.3, 0.05, 6, 20)], [2.12, step(-0.22, -0.4, 0, 0, 6)]),
    rightFoot: track([0, step(-0.13, -0.05, 0, 0, -6)], [0.55, step(-0.13, -0.05, 0, 0, -6)], [0.72, step(-0.28, -0.3, 0.07, 8, 10)], [0.9, step(-0.42, -0.58, 0, 0, 24)], [1.95, step(-0.42, -0.58, 0, 0, 24)], [2.1, step(-0.45, -0.48, 0.04, 4, 6)], [2.25, step(-0.48, -0.4, 0, 0, -6)]),
  };
  const grabs = smooth(0.08, 0.42);
  const lets = smooth(1.4, 1.75);
  const poses = [enemy, (time) => {
    const [pitch, up, head] = body(time);
    const other = enemy(time);
    const pose = { facing: facing(time)[0], place: hips(time), hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head, 0, 0], head: [head, 0, 0], leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
    for (const [name, m] of [["leftHand", 1], ["rightHand", -1]]) {
      const collar = world({ at: pointOn(other, "chest", [m * 0.13, 1.42, -0.13]), fingers: [-m * 0.2, 0.3, 1], palm: [-m * 0.3, -1, 0.2], elbow: [m, -0.7, -0.2], fist: 50 });
      pose[name] = handOver(handOver(inWorld(pose, LOOSE[name]), collar, grabs(time)), inWorld(pose, LOOSE[name]), lets(time));
    }
    return pose;
  }];
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    const way = ([x, z]) => [m * x, z];
    const [theirs, ours] = m > 0 ? poses : poses.map((poseAt) => (time) => mirrored(poseAt(time)));
    pair(`pull-over-wall-${side}`, { seconds, next: "idle", enemyNext: "lying-on-back", travel: way(travel), enemyTravel: way(enemyTravel), at }, theirs, ours);
  }
}
