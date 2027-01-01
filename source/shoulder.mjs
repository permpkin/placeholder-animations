// One soldier with a body over the left shoulder: lifting it alone, standing, walking and running with it, falling over with it, and throwing it off.
import { gait } from "./basics.mjs";
import { above, add, animations, ANKLE, keys, make, mix, pointOn, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_BACK, ON_FRONT, onGround } from "./together.mjs";

const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const SIDES = [["left", 1], ["right", -1]];
const SLUNG = [[0, "side"]];
/** The body looks at whoever lifts it, so its own axes are turned around. Everything about it here is in those, but around the place of the other one. */
export const FACING = 180;
export const flip = ([x, y, z]) => [-x, y, -z];

// -- The body ----------------------------------------------------------------

/** Arms that hang straight down from wherever its shoulders are, and swing. */
export function limp(pose, [aside, ahead] = [0, 0]) {
  const hands = SIDES.map(([side, m]) => {
    const from = pointOn(pose, "chest", [m * 0.17, 1.39, -0.06]);
    return [`${side}Hand`, world({ at: add(from, [m * 0.03 + aside, -0.44, ahead]), fingers: [aside * 2, -1, 0.1 + ahead * 2], palm: [-m, 0, 0], elbow: [m, 0, -0.5], fist: 28 })];
  });
  return { ...pose, ...Object.fromEntries(hands) };
}
const mixFoot = (a, b, t) => ({ at: mix(a.at, b.at, t), turn: mix([a.turn[0], a.turn[1] ?? 0], [b.turn[0], b.turn[1] ?? 0], t), knee: mix(a.knee, b.knee, t) });
/** From one pose of the body to another. The legs may come later than the rest. */
function towards(a, b, t, legs = t) {
  const pose = { ...mixed(a, b, t) };
  for (const [side] of SIDES) {
    pose[`${side}Foot`] = mixFoot(a[`${side}Foot`], b[`${side}Foot`], legs);
    pose[`${side}Hand`] = handOver(a[`${side}Hand`], b[`${side}Hand`], t);
  }
  return pose;
}
/** Folded over the left shoulder of somebody: the legs in front, and head and arms down the back. `late` is how far it is behind in a bounce, in metres, and `sway` how far it swings. */
export function over(carrier, { late = 0, sway = 0, flop = 0 } = {}) {
  const [x, y, z] = flip(pointOn(carrier, "chest", [0.25, 1.46, 0.02]));
  const hips = [x, y + 0.1 + late, z - 0.13];
  const foot = (m) => ({ at: add(hips, [m * 0.08, -0.7 - late * 0.5, -0.12 + m * 0.03 - sway * 0.4]), turn: [48 + m * 6, m * 8], knee: [m * 0.1, 0, 1] });
  const pose = { place: above(hips), hips: [72 + flop * 0.3, 0, sway * 20], spine: [30 + flop * 0.3, 0, 0], chest: [30 + flop * 0.4, 0, 0], neck: [6 + flop, sway * 30, 0], head: [8 + flop, sway * 40, 0], leftFoot: foot(1), rightFoot: foot(-1) };
  // The arms lie on the back of the other one.
  return limp(pose, [sway * 0.5, 0.15 + late * 0.8 + flop * 0.002]);
}
/** Makes the animation of the body. It begins `from` ahead of the other one and ends `to` the left and ahead of there. */
const carried = (name, options, from, to, poseAt) => {
  const travel = [-(to[0] - from[0]), -(to[1] - from[1])];
  make(name, { part: "whole", ...options, travel }, travelling(options.seconds, travel, (time) => moved(poseAt(time), [from[0], 0, from[1]])));
};
/** On its back with the feet towards the other one, whose place this is as seen from. */
const lies = (left, ahead) => moved(ON_BACK, [-left, 0, -ahead]);

// -- Whoever carries it ------------------------------------------------------

/** Bent under the weight and leaning away from it. */
export const LOADED = { place: above([-0.02, 0.77, -0.04]), hips: [13, 0, 3], spine: [9, 0, 4], chest: [8, 0, 4], neck: [-8, -4, 5], head: [-10, -6, 7] };
export const WIDE = { leftFoot: step(0.17, 0.02, 0, 0, 12), rightFoot: step(-0.17, -0.1, 0, 0, -14) };
/** An arm around the legs of the body, with the hand below or above the other one. */
const onLegs = (body, m) => world({ at: add(flip(pointOn(body, "hips", [0, 0.84, 0])), [m > 0 ? 0.05 : -0.1, m > 0 ? -0.36 : -0.24, 0.2]), fingers: [-m * 0.9, m > 0 ? -0.1 : 0.2, -0.1], palm: [0, 0, -1], elbow: [m, -0.9, 0.1], fist: 35 });
const FREE = { at: [-0.36, 1.0, 0.1], fingers: [-0.25, -1, 0.3], palm: [1, 0, 0], elbow: [-0.8, 0, -1], fist: 30 };
/** The left arm holds the body. The right one helps as much as `helps` says. */
export const holds = (pose, body, helps, swing = 0) => ({ ...pose, leftHand: onLegs(body, 1), rightHand: handOver(inWorld(pose, { ...FREE, at: add(FREE.at, [0, Math.abs(swing) * 0.2, swing]) }), onLegs(body, -1), helps) });
const HELPS = 0;

const HOLD = { seconds: 4, repeats: true };
const breathes = (time) => {
  const breath = wave(time / 2);
  const shifts = wave(time / 4);
  return { ...LOADED, ...WIDE, place: add(LOADED.place, [shifts * 0.015, breath * 0.006, 0]), chest: add(LOADED.chest, [-breath * 1.5, 0, shifts]), head: add(LOADED.head, [0, wave(time / 4, 0.2) * 12, 0]) };
};
export const withBody = (name, at = [0, 0]) => [{ animation: `${name}-carried`, at, turn: FACING }];
carried("hold-body-shoulder-carried", HOLD, [0, 0], [0, 0], (time) => over(breathes(time), { sway: wave(time / 4, -0.1) * 0.03 }));
make("hold-body-shoulder", { part: "whole", ...HOLD, gun: SLUNG, partners: withBody("hold-body-shoulder") }, (time) => {
  const pose = breathes(time);
  return holds(pose, over(pose), HELPS);
});

/** Walking and running with it. The body comes down a little after the shoulder does. */
function goes(name, look, { helps, bounce, lurch, sways }) {
  const { seconds, speed } = look;
  const travel = [0, speed * seconds];
  const legs = gait({ sway: 0, twist: 0, tilt: 0, arms: { shoulder: 0, middle: 0, swing: 0, down: 0, elbow: 0, bend: 0, fist: 40 }, ...look, hips: 0, bob: 0, lean: 0, high: 0 });
  const body = (time) => {
    const t = time / seconds;
    const { leftFoot, rightFoot } = legs(time);
    const side = wave(t, 0.07);
    // The knee under the load gives way more than the other one.
    const dips = Math.cos(4 * Math.PI * (t - look.high)) * look.bob - Math.max(0, side) * lurch;
    return {
      place: add(LOADED.place, [side * look.sway, look.hips + dips, 0]), hips: add(LOADED.hips, [look.lean * 0.4, wave(t, 0.25) * -look.twist, side * sways * 0.4]), spine: add(LOADED.spine, [look.lean * 0.3, wave(t, 0.25) * look.twist, side * sways * 0.3]), chest: add(LOADED.chest, [look.lean * 0.3 + Math.max(0, side) * lurch * 100, 0, side * sways * 0.3]),
      neck: add(LOADED.neck, [-look.lean * 0.4, 0, -side * sways * 0.4]), head: add(LOADED.head, [-look.lean * 0.4 + dips * 60, 0, -side * sways * 0.6]), leftFoot, rightFoot,
    };
  };
  const load = (time) => over(body(time), { late: Math.cos(4 * Math.PI * (time / seconds - look.high - 0.12)) * bounce, sway: wave(time / seconds, -0.08) * sways * 0.012, flop: Math.cos(4 * Math.PI * (time / seconds - look.high - 0.2)) * bounce * 250 });
  const options = { seconds, repeats: true };
  make(`${name}-carried`, { part: "whole", ...options, travel: [0, -travel[1]] }, load);
  make(name, { part: "whole", ...options, travel, gun: SLUNG, partners: withBody(name) }, (time) => {
    const pose = body(time);
    return holds(pose, load(time), helps, -wave(time / seconds, 0.25) * 0.14);
  });
  return { body, load };
}
goes("walk-body-shoulder", {
  seconds: 1.2, speed: 0.95, stance: 0.64, front: 0.31, wide: 0.14, hips: -0.05, bob: 0.014, high: 0.3, sway: 0.03, lean: 6, twist: 3,
  plant: [[0, [0.015, -12]], [0.2, [0, 0]], [0.6, [0, 0]], [1, [0.08, 34]]], swing: [[0, [0.08, 34]], [0.4, [0.1, 20]], [0.75, [0.04, -4]], [1, [0.015, -12]]],
}, { helps: HELPS, bounce: 0.012, lurch: 0.015, sways: 4 });
const RUN = {
  seconds: 0.78, speed: 1.95, stance: 0.5, front: 0.33, wide: 0.15, hips: -0.09, bob: 0.022, high: 0.36, sway: 0.045, lean: 15, twist: 4,
  plant: [[0, [0.01, -4]], [0.2, [0, 0]], [0.55, [0, 2]], [1, [0.1, 42]]], swing: [[0, [0.1, 42]], [0.4, [0.2, 44]], [0.78, [0.09, 2]], [1, [0.01, -4]]],
};
const runs = goes("run-body-shoulder", RUN, { helps: 1, bounce: 0.03, lurch: 0.04, sways: 9 });

// -- Lifting it alone --------------------------------------------------------

{
  // Steps astride its legs, pulls it up by the vest until it stands against the chest, and ducks under it. The first try gets halfway and sinks back.
  const seconds = 5.6;
  /** Metres to the body at first, and that the soldier gets ahead. All places are around where it ends. */
  const [far, gone] = [1.15, 0.35];
  const lying = lies(0, far - gone);
  const stands = limp({ place: above([0, 0.79, -0.36]), hips: [16, 0, 0], spine: [8, 0, 0], chest: [8, 0, 4], neck: [26, 0, 8], head: [26, 0, 8], leftFoot: { ...step(0.1, -0.5, 0, 0, 10), knee: [0.1, 0, 1] }, rightFoot: { ...step(-0.1, -0.46, 0, 0, -10), knee: [-0.1, 0, 1] } });
  const sits = { ...limp({ place: above([0, 0.22, -0.66]), hips: [-34, 0, 0], spine: [12, 0, 0], chest: [12, 0, 0], neck: [-24, 0, 6], head: [-26, 0, 8] }), leftFoot: { ...step(0.13, -0.2, 0, -6, 14), knee: [0.3, 1, 0.3] }, rightFoot: { ...step(-0.13, -0.16, 0, -6, -14), knee: [-0.3, 1, 0.3] } };
  const start = moved({ ...STAND, leftFoot: LEFT, rightFoot: RIGHT }, [0, 0, -gone]);
  const reaching = { place: above([0, 0.5, 0.06]), hips: [56, 0, 0], spine: [18, 0, 0], chest: [16, 0, 0], neck: [-14, 0, 0], head: [-16, 0, 0] };
  const pulling = { place: above([0, 0.6, -0.06]), hips: [34, 0, 0], spine: [12, 0, 0], chest: [10, 0, 0], neck: [-8, 0, 0], head: [-10, 0, 0] };
  const hugging = { place: above([0, 0.8, -0.06]), hips: [-2, 0, 0], spine: [-2, 0, 0], chest: [0, 0, 6], neck: [4, 0, 8], head: [4, 0, 8] };
  const ducking = { place: above([-0.13, 0.46, 0.02]), hips: [30, 0, 4], spine: [14, 0, 4], chest: [12, 0, 4], neck: [-10, -10, 6], head: [-12, -10, 8] };
  const halfway = { place: above([-0.1, 0.6, 0]), hips: [26, 0, 5], spine: [14, 0, 4], chest: [12, 0, 4], neck: [-12, 0, 4], head: [-20, 0, 4] };
  const reels = { ...LOADED, place: above([0.06, 0.78, -0.12]), hips: [4, 0, -4], spine: [3, 0, -2], chest: [2, 0, -2], head: [0, 0, 4] };
  const plan = [[0, start], [0.35, { ...start, head: [16, 0, 0] }], [1.05, reaching], [1.25, reaching], [1.75, pulling], [2.25, hugging], [2.45, hugging], [2.9, ducking], [3.2, halfway], [3.4, halfway], [3.65, { ...ducking, place: above([-0.12, 0.5, 0.02]) }], [4.25, reels], [4.75, { ...LOADED, place: add(LOADED.place, [-0.03, -0.05, 0.02]) }], [5.15, LOADED], [seconds, LOADED]];
  const parts = Object.fromEntries(["place", "hips", "spine", "chest", "neck", "head"].map((name) => [name, keys(...plan.map(([time, pose]) => [time, pose[name]]))]));
  const astride = (m) => ({ ...step(m * 0.29, 0.06 - m * 0.06, 0, 0, m * 16), knee: [m * 0.4, 0, 1] });
  const on = (it, m) => ({ ...it, knee: [m * 0.1, 0, 1] });
  const [first, second] = [moved({ place: [0, 0, 0], leftFoot: LEFT }, [0, 0, -gone]).leftFoot, moved({ place: [0, 0, 0], rightFoot: RIGHT }, [0, 0, -gone]).rightFoot];
  const feet = {
    leftFoot: track([0, on(first, 1)], [0.2, on(first, 1)], [0.36, on(step(0.24, -0.2, 0.09, 4, 10), 1)], [0.52, astride(1)], [4.05, astride(1)], [4.2, on(step(0.27, -0.06, 0.05, 0, 14), 1)], [4.35, on(step(0.25, -0.12, 0, 0, 14), 1)], [4.8, on(step(0.25, -0.12, 0, 0, 14), 1)], [4.95, on(step(0.2, -0.05, 0.04, 0, 12), 1)], [5.1, on(WIDE.leftFoot, 1)]),
    rightFoot: track([0, on(second, -1)], [0.5, on(second, -1)], [0.68, on(step(-0.24, -0.16, 0.09, 4, -10), -1)], [0.85, astride(-1)], [4.4, astride(-1)], [4.55, on(step(-0.23, 0, 0.05, 0, -14), -1)], [4.7, on(WIDE.rightFoot, -1)]),
  };
  const soldier = (time) => ({ ...Object.fromEntries(Object.entries(parts).map(([name, at]) => [name, at(time)])), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) });
  const [sitsUp, getsUp, folds, leaves] = [smooth(1.25, 1.75), smooth(1.7, 2.25), smooth(2.55, 3.05), smooth(3.7, 4.2)];
  const settles = keys([4.1, [0]], [4.3, [0.05]], [4.5, [-0.03]], [4.75, [0.012]], [5, [0]]);
  const body = (time) => {
    const up = towards(towards(lying, sits, sitsUp(time)), stands, getsUp(time));
    if (time <= 2.55) return onGround(up);
    return onGround(towards(up, over(soldier(time), { late: settles(time)[0], flop: settles(time)[0] * 200 }), folds(time), leaves(time)));
  };
  const vest = (it, m) => world({ at: flip(pointOn(it, "chest", [-m * 0.13, 1.3, 0.13])), fingers: [-m * 0.3, -0.2, 1], palm: [-m * 0.3, -0.9, -0.2], elbow: [m, -0.4, -0.3], fist: 55 });
  /** Around its back while it stands. */
  const back = (it, m) => world({ at: add(flip(pointOn(it, "chest", [-m * 0.16, 1.18, -0.06])), [m * 0.05, 0, 0]), fingers: [-m * 0.6, 0, 0.8], palm: [-m * 0.9, 0, -0.4], elbow: [m, -0.5, -0.2], fist: 30 });
  const [grabs, hugs, wraps, lets] = [smooth(0.6, 1.1), smooth(1.95, 2.3), smooth(2.5, 2.95), smooth(4.6, 5.3)];
  carried("lift-body-shoulder-carried", { seconds, next: "hold-body-shoulder-carried", blend: 0.3 }, [0, far - gone], [0, 0], body);
  make("lift-body-shoulder", { part: "whole", seconds, next: "hold-body-shoulder", gun: SLUNG, travel: [0, gone], partners: withBody("lift-body-shoulder", [0, far]) }, travelling(seconds, [0, gone], (time) => {
    const pose = soldier(time);
    const it = body(time);
    const loaded = holds(pose, it, 1 - lets(time) * (1 - HELPS));
    for (const [side, m] of SIDES) {
      const name = `${side}Hand`;
      pose[name] = handOver(handOver(handOver(inWorld(pose, LOOSE[name]), vest(it, m), grabs(time)), back(it, m), hugs(time)), loaded[name], wraps(time));
    }
    return moved(pose, [0, 0, gone]);
  }));
}

// -- Losing it ---------------------------------------------------------------

/** The body on its way from the shoulder to its back: over the feet, which touch the ground first. `path` is where the hips are, and `leans` the turns of hips, back and head. */
function falls(from, path, leans, end, [touches, lands]) {
  const [begins, last] = [path[0][0], leans.at(-1)[0]];
  const place = keys(...path);
  const turns = keys(...leans);
  const [ofLegs, ofArms, rests] = [smooth(begins, touches), smooth(begins + 0.08, lands + 0.06), smooth(lands - 0.05, last)];
  return (time) => {
    const it = from(Math.min(time, begins));
    if (time <= begins) return it;
    const [pitch, back, nod] = turns(time);
    const share = smooth(begins, begins + 0.12)(time);
    const flies = { ...mixed(it, { hips: [pitch, 0, 0], spine: [back, 0, 0], chest: [back, 0, 0], neck: [nod, 0, 0], head: [nod, 0, 0], place: above(place(time)) }, share), place: above(place(time)) };
    const pose = { ...mixed(flies, end, rests(time)), place: above(place(time)) };
    const down = [place(time)[0], 0, place(time)[2]];
    for (const [side, m] of SIDES) {
      const under = { at: [down[0] + m * 0.12, Math.max(ANKLE, place(time)[1] - 0.72), down[2] + 0.1], turn: [10, m * 14], knee: [m * 0.3, 0.3, 1] };
      pose[`${side}Foot`] = mixFoot(mixFoot(it[`${side}Foot`], under, ofLegs(time)), end[`${side}Foot`], smooth(touches, lands + 0.05)(time));
    }
    // Thrown up by the fall.
    const flung = limp(pose, [0, 0.1]);
    for (const [side, m] of SIDES) {
      const wild = { ...flung[`${side}Hand`], at: add(pointOn(pose, "chest", [m * 0.17, 1.39, -0.06]), [m * 0.26, 0.05, 0.3]), fingers: [m * 0.5, 0.1, 0.8] };
      pose[`${side}Hand`] = handOver(handOver(it[`${side}Hand`], wild, smooth(begins, lands - 0.1)(time)), end[`${side}Hand`], ofArms(time) * rests(time));
    }
    return onGround(pose);
  };
}

{
  // Dips twice, and heaves it off with the shoulder and both arms at 1.05 seconds. It hits the ground at 1.6.
  const [seconds, letsGo, lands] = [3.2, 1.05, 1.6];
  const away = [0.12, 1.5];
  const dip = { ...LOADED, place: above([0, 0.62, -0.1]), hips: [20, 0, 2], spine: [12, 0, 2], chest: [12, 0, 2], neck: [-10, 0, 0], head: [-8, 0, 0] };
  const heave = { place: above([0, 0.85, 0.14]), hips: [2, -14, -4], spine: [-2, -8, -4], chest: [-4, -10, -4], neck: [6, 10, 0], head: [8, 10, 0] };
  const spent = { place: above([0, 0.74, 0.12]), hips: [26, 0, 0], spine: [16, 0, 0], chest: [14, 0, 0], neck: [-4, 0, 0], head: [0, 0, 0] };
  const looks = { place: above([0, 0.82, 0.04]), hips: [2, 0, 0], spine: [-3, 0, 0], chest: [-4, 0, 0], neck: [10, 0, 0], head: [16, 0, 0] };
  const plan = [[0, LOADED], [0.35, { ...LOADED, place: add(LOADED.place, [0, -0.06, -0.02]) }], [0.55, LOADED], [0.85, dip], [letsGo, heave], [1.4, spent], [1.75, spent], [2.3, looks], [2.75, looks], [seconds, STAND]];
  const parts = Object.fromEntries(["place", "hips", "spine", "chest", "neck", "head"].map((name) => [name, keys(...plan.map(([time, pose]) => [time, pose[name]]))]));
  const leftFoot = track([0, WIDE.leftFoot], [0.88, WIDE.leftFoot], [1.02, step(0.17, 0.2, 0.07, 4, 10)], [1.15, step(0.17, 0.36, 0, 0, 10)], [1.95, step(0.17, 0.36, 0, 0, 10)], [2.12, step(0.15, 0.14, 0.05, 4, 8)], [2.3, LEFT]);
  const rightFoot = track([0, WIDE.rightFoot], [1, WIDE.rightFoot], [1.3, step(-0.17, -0.09, 0.04, 28, -12)], [1.7, step(-0.17, -0.1, 0, 0, -14)], [2.45, step(-0.17, -0.1, 0, 0, -14)], [2.6, step(-0.15, -0.07, 0.04, 4, -10)], [2.75, RIGHT]);
  const soldier = (time) => ({ ...Object.fromEntries(Object.entries(parts).map(([name, at]) => [name, at(time)])), leftFoot: leftFoot(time), rightFoot: rightFoot(time) });
  const on = (time) => over(soldier(time), { late: keys([0.3, [0]], [0.42, [0.03]], [0.6, [0]], [0.85, [0.02]], [letsGo, [0]])(time)[0] });
  const hips = pointOn(on(letsGo), "hips", [0, 0.84, 0]);
  const end = lies(...away);
  const rest = pointOn(end, "hips", [0, 0.84, 0]);
  const path = [[letsGo, hips], [1.2, [hips[0], hips[1] + 0.04, -0.52]], [1.42, [rest[0], 0.86, -1.04]], [lands, [rest[0], 0.17, rest[2]]], [lands + 0.09, [rest[0], 0.21, rest[2]]], [lands + 0.2, rest]];
  const body = falls(on, path, [[letsGo, [72, 30, 6]], [1.2, [38, 16, 10]], [1.42, [-28, 10, 20]], [lands, [-80, 8, 18]], [lands + 0.1, [-88, 4, -8]], [lands + 0.3, [-88, 2, 2]]], end, [1.4, lands]);
  carried("throw-body-shoulder-carried", { seconds, next: "lying-on-back" }, [0, 0], away, body);
  const [helps, lets] = [smooth(0.3, 0.75), smooth(1.6, 2.4)];
  make("throw-body-shoulder", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [seconds - 0.3, "right"]], partners: withBody("throw-body-shoulder") }, (time) => {
    const pose = soldier(time);
    const loaded = holds(pose, on(Math.min(time, letsGo)), helps(time));
    for (const [side, m] of SIDES) {
      const name = `${side}Hand`;
      const pushes = inWorld(pose, { at: [m * 0.2, 1.22, 0.44], fingers: [0, 0.5, 0.8], palm: [0, -0.6, 0.8], elbow: [m, -0.6, -0.2], fist: 8 });
      pose[name] = handOver(handOver(loaded[name], pushes, smooth(letsGo - 0.05, 1.22)(time)), inWorld(pose, LOOSE[name]), lets(time));
    }
    return pose;
  });
}
{
  // Out of the run, the right foot catches at 0.2 seconds. The body goes over ahead to the left, and the soldier lands on its hands beside it, lies there, and gets up.
  const [seconds, letsGo, lands] = [6, 0.5, 1.02];
  const [gone, right] = [1.75, -0.32];
  const travel = [right, gone];
  const away = [0.42, 2.85];
  const flat = moved(ON_FRONT, [right, 0, gone]);
  const begin = runs.body(0);
  const place = keys([0, above([0, 0, 0]).map((v, i) => begin.place[i] - v)], [0.2, [0, 0.66, 0.38]], [letsGo, [-0.06, 0.6, 0.98]], [0.72, [-0.18, 0.42, 1.4]], [0.95, [right, 0.19, 1.74]], [1.05, [right, 0.21, 1.8]], [1.25, [right, 0.15, gone + 0.1]]);
  const moves = keys([0, [19, 13, -16]], [0.2, [24, 14, -14]], [letsGo, [42, 14, -24]], [0.72, [64, 6, -32]], [0.95, [86, -6, -26]], [1.05, [89, -8, -8]], [1.4, [88, -2, -4]]);
  const left = track([0, { ...begin.leftFoot, knee: [0, 0, 1], toes: 0 }], [0.3, { at: [0.12, 0.12, 0.34], turn: [30, 4], knee: [0, 0, 1], toes: -20 }], [0.48, { at: [0.1, 0.3, 0.8], turn: [40, 6], knee: [0, 0, 1], toes: 0 }], [0.62, { at: [0.08, 0.13, 1.12], turn: [40, 8], knee: [0.2, 0, 1], toes: -20 }], [0.85, { at: [0, 0.2, 1.14], turn: [95, 14], knee: [0.5, -0.6, 0.5], toes: 0 }], [1.05, { at: [-0.12, 0.38, 1.12], turn: [125, 20], knee: [0.7, -0.4, 0.3], toes: 0 }], [1.35, { toes: 0, ...flat.leftFoot }]);
  const rightFoot = track([0, { ...begin.rightFoot, knee: [0, 0, 1], toes: 0 }], [0.2, { at: [-0.15, 0.13, 0.36], turn: [36, -4], knee: [0, 0, 1], toes: -20 }], [0.45, { at: [-0.17, 0.16, 0.46], turn: [70, -8], knee: [-0.1, -0.2, 1], toes: -10 }], [0.75, { at: [-0.35, 0.2, 0.9], turn: [100, -16], knee: [-0.5, -0.5, 0.6], toes: 0 }], [1, { at: [-0.5, 0.32, 1.1], turn: [122, -30], knee: [-0.9, -0.4, 0.3], toes: 0 }], [1.35, { toes: 0, ...flat.rightFoot }]);
  const rests = smooth(1, 1.45);
  const rises = animations["wake-up-front"].poseAt;
  /** Lies there, lifts the head, and takes its time. */
  const clock = keys([1.6, [0]], [2.2, [0.2]], [seconds, [4]]);
  const drops = (time) => {
    const [pitch, bend, nod] = moves(time);
    const down = { place: above(place(time)), hips: [pitch, 0, 0], spine: [bend * 0.5, 0, 0], chest: [bend * 0.5, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0] };
    return { ...mixed(down, flat, rests(time)), leftFoot: left(time), rightFoot: rightFoot(time) };
  };
  const on = (time) => over(drops(time), { late: keys([0, [0]], [0.25, [0.02]], [letsGo, [0.06]])(time)[0], flop: 0 });
  const hips = pointOn(on(letsGo), "hips", [0, 0.84, 0]);
  const end = lies(...away);
  const rest = pointOn(end, "hips", [0, 0.84, 0]);
  const path = [[letsGo, hips], [0.68, [mix(hips, rest, 0.35)[0], hips[1] - 0.12, mix(hips, rest, 0.38)[2]]], [0.86, [mix(hips, rest, 0.75)[0], 0.7, mix(hips, rest, 0.74)[2]]], [lands, [rest[0], 0.17, rest[2] + 0.08]], [lands + 0.09, [rest[0], 0.22, rest[2] + 0.03]], [lands + 0.22, rest]];
  const body = falls(on, path, [[letsGo, [80, 30, 6]], [0.68, [44, 16, 10]], [0.86, [-24, 10, 22]], [lands, [-78, 8, 20]], [lands + 0.1, [-88, 4, -10]], [lands + 0.32, [-88, 2, 2]]], end, [0.84, lands]);
  carried("trip-body-shoulder-carried", { seconds, next: "lying-on-back", blend: 0.12 }, [0, 0], away, body);
  const hand = (m) => track([0.45, { at: [m * 0.3 - 0.05, 0.95, 1.5], fingers: [m * 0.2, 0.4, 0.9], palm: [0, -0.9, 0.4], elbow: [m, 0, -0.4], fist: 0 }], [0.82, { at: [right + m * 0.3, 0.1, 2.3], fingers: [m * 0.2, 0.1, 1], palm: [0, -1, 0], elbow: [m, 0.4, -0.4], fist: 0 }], [1.05, { at: [right + m * 0.36, 0.09, 2.55], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.4], fist: 5 }]);
  const [breaks, lets] = [{ left: hand(1), right: hand(-1) }, smooth(0.28, 0.6)];
  make("trip-body-shoulder", { part: "whole", seconds, next: "idle", travel, blend: 0.12, gun: [[0, "side"], [seconds - 0.3, "right"]], partners: withBody("trip-body-shoulder") }, travelling(seconds, travel, (time) => {
    if (time >= 1.6) return moved(rises(clock(time)[0]), [right, 0, gone]);
    const pose = drops(time);
    const loaded = holds(pose, on(Math.min(time, letsGo)), 1);
    for (const [side] of SIDES) {
      const name = `${side}Hand`;
      pose[name] = handOver(handOver(loaded[name], world(breaks[side](time)), lets(time)), flat[name], rests(time));
    }
    return onGround(pose);
  }));
}
