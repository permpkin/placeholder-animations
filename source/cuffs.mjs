// Handcuffs: putting them on somebody, and what somebody who wears them does.
// Hands that are cuffed go along with the chest. They are behind the back, or in front of the belly for the animations with "front" in their name.
import { CROUCHED, gait, steps } from "./basics.mjs";
import { above, add, animations, keys, make, mix, pointOn, rotated, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_BACK, ON_FRONT } from "./together.mjs";
import "./waking.mjs";

export const SIDES = [["left", 1], ["right", -1]];
export const NO_GUN = [[0, "side"]];
export const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], leftFoot: { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1] }, rightFoot: { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1] } };

/** Wrists that are held together, as if the body stood in its T-pose. */
export const CUFFED = {
  behind: (m) => ({ at: [m * 0.055, 1, -0.2], fingers: [-m * 0.35, -0.9, -0.1], palm: [-m * 0.3, 0, -1], elbow: [m, 0, -0.5], fist: 35 }),
  front: (m) => ({ at: [m * 0.055, 1.04, 0.2], fingers: [-m * 0.3, -0.75, 0.5], palm: [-m, 0, -0.4], elbow: [m, -0.2, -0.5], fist: 40 }),
};
export const cuffed = (kind) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, CUFFED[kind](m)]));
/** Nods, looks to the side and leans the head. */
export const looks = (pose, [nod, look = 0, tilt = 0]) => ({ ...pose, neck: add(pose.neck, [nod * 0.4, look * 0.4, tilt * 0.4]), head: add(pose.head, [nod * 0.6, look * 0.6, tilt * 0.6]) });
export const leans = (pose, [hips, chest, twist = 0]) => ({ ...pose, hips: add(pose.hips, [hips, 0, 0]), spine: add(pose.spine, [chest / 2, twist / 2, 0]), chest: add(pose.chest, [chest / 2, twist / 2, 0]) });
/** `behind` keeps the plain name. */
export const named = (kind, what) => `handcuffed-${kind === "front" ? "front-" : ""}${what}`;

// -- What goes on ------------------------------------------------------------

/** Upright, but with the head down. Now and then it looks around, and tries whether the cuffs give. */
export function waits(base, kind, seconds, [nod, look]) {
  const glances = keys([0, [0, 0]], [seconds * 0.2, [0, 0]], [seconds * 0.27, [-nod, look]], [seconds * 0.4, [-nod, look]], [seconds * 0.47, [0, -look * 0.3]], [seconds * 0.62, [0, -look * 0.3]], [seconds * 0.8, [0, 0]], [seconds, [0, 0]]);
  const tugs = keys([0, [0]], [seconds * 0.66, [0]], [seconds * 0.7, [1]], [seconds * 0.74, [0.2]], [seconds * 0.78, [1]], [seconds * 0.84, [0]], [seconds, [0]]);
  return (time) => {
    const breath = wave((time * 2) / seconds);
    const [up, side] = glances(time);
    const [tug] = tugs(time);
    const pose = leans(looks(base, [nod + up + tug * 6, side]), [0, breath * 0.8 + tug * 3, wave(time * 3) * tug * 4]);
    const hands = Object.fromEntries(SIDES.map(([hand, m]) => [`${hand}Hand`, { ...CUFFED[kind](m), at: add(CUFFED[kind](m).at, [m * 0.015 * tug, 0.02 * tug, 0]) }]));
    return { ...pose, ...hands };
  };
}
/** On the ground with the knees up. */
const ON_SEAT = {
  place: above([0, 0.15, -0.32]), hips: [-14, 0, 0], spine: [14, 0, 0], chest: [14, 0, 0], neck: [4, 0, 0], head: [6, 0, 0],
  leftFoot: { ...step(0.15, 0.16, 0, -4, 10), knee: [0.35, 1, 0.3] }, rightFoot: { ...step(-0.17, 0.08, 0, 0, -12), knee: [-0.45, 1, 0.3] },
};
export const LOOPS = {
  idle: (kind) => waits(leans(STAND, [0, kind === "front" ? 4 : 2]), kind, 6, [12, 40]),
  crouch: (kind) => waits(CROUCHED, kind, 6, [16, 34]),
  sit: (kind) => waits(ON_SEAT, kind, 7, [18, 44]),
  facedown: () => (time) => {
    const breath = wave(time / 3);
    const [turns] = keys([0, [0]], [1.6, [0]], [2, [1]], [2.6, [0.8]], [3, [1]], [3.8, [0]], [6, [0]])(time);
    return { ...ON_FRONT, chest: add(ON_FRONT.chest, [-breath * 0.6 - turns * 4, turns * 5, 0]), neck: add(ON_FRONT.neck, [-turns * 6, 0, 0]), head: add(ON_FRONT.head, [-turns * 6, turns * 8, 0]), ...cuffed("behind") };
  },
  faceup: () => (time) => {
    const breath = wave(time / 3);
    const [lifts] = keys([0, [0]], [2.4, [0]], [3, [1]], [4, [1]], [4.6, [0]], [6, [0]])(time);
    return { ...ON_BACK, chest: add(ON_BACK.chest, [breath * 0.6 + lifts * 4, 0, 0]), neck: add(ON_BACK.neck, [lifts * 16, -lifts * 10, 0]), head: add(ON_BACK.head, [lifts * 14, -lifts * 18, 0]), ...cuffed("front") };
  },
};
const SECONDS = { idle: 6, crouch: 6, sit: 7, facedown: 6, faceup: 6 };
for (const kind of ["behind", "front"]) for (const what of ["idle", "crouch", "sit"]) make(named(kind, what), { part: "whole", seconds: SECONDS[what], repeats: true, blend: 0.3, gun: NO_GUN }, LOOPS[what](kind));
make("handcuffed-facedown", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, LOOPS.facedown());
make("handcuffed-faceup", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, LOOPS.faceup());

// -- On foot -----------------------------------------------------------------

/** Whoever is led away looks at the ground ahead of its feet. Arms that can't swing leave the balance to the shoulders and hips, so the steps are shorter and the body sways more. */
const PACES = {
  walk: { ...steps.walk, seconds: 1.12, speed: 1.05, front: 0.29, wide: 0.12, sway: 0.032, lean: 12, twist: 7, nod: 34 },
  run: { ...steps.run, seconds: 0.66, speed: 3, front: 0.26, wide: 0.11, sway: 0.03, lean: 20, twist: 13, nod: 2 },
};
const paceOf = ({ nod, ...look }, kind) => {
  const body = gait(look);
  return (time) => {
    const t = time / look.seconds;
    const pose = looks(body(time), [nod, 0, wave(t, 0.05) * 3]);
    return { ...pose, spine: add(pose.spine, [0, 0, wave(t, 0.05) * 3]), chest: add(pose.chest, [0, 0, wave(t, 0.05) * 3]), ...cuffed(kind) };
  };
};
for (const kind of ["behind", "front"]) for (const [what, look] of Object.entries(PACES)) make(named(kind, what), { part: "whole", seconds: look.seconds, repeats: true, travel: [0, look.speed * look.seconds], gun: NO_GUN }, paceOf(look, kind));

{
  // The left foot catches at 0.2 seconds. Without hands to break the fall, it lands on a shoulder and the chest at 0.85, slides, and lies there.
  const [seconds, travel] = [2.2, [0, 2]];
  const hits = 0.85;
  const LIES = moved(ON_FRONT, [0, 0, travel[1]]);
  const place = keys([0, [0, 0.79, 0]], [0.2, [0, 0.78, 0.5]], [0.42, [0.02, 0.74, 1]], [0.64, [0, 0.52, 1.5]], [hits, [0, 0.25, 1.9]], [0.96, [0, 0.24, 1.98]], [1.15, [0, 0.16, 2.07]], [seconds, [0, 0.15, 2.1]]);
  const moves = keys([0, [6, 14, 0, -4]], [0.2, [10, 18, 0, -4]], [0.42, [34, 26, 12, -22]], [0.64, [62, 14, 14, -34]], [hits, [84, -4, 12, -22]], [0.96, [88, 2, 6, -8]], [1.3, [88, -4, 0, -10]], [1.7, [88, -9, 0, -16]], [seconds, [88, -4, 0, -4]]);
  const left = track([0, { at: [0.09, 0.2, -0.1], turn: [40, 4], knee: [0, 0, 1], toes: 0 }], [0.2, { at: [0.1, 0.13, 0.55], turn: [30, 4], knee: [0, 0, 1], toes: 0 }], [0.42, { at: [0.12, 0.18, 0.68], turn: [70, 6], knee: [0.1, -0.2, 1], toes: 0 }], [0.64, { at: [0.15, 0.24, 0.9], turn: [100, 12], knee: [0.4, -0.6, 0.6], toes: 0 }], [hits, { at: [0.16, 0.34, 1.16], turn: [125, 20], knee: [0.6, -0.6, 0.3], toes: 0 }], [1.2, LIES.leftFoot]);
  const right = track([0, { at: [-0.09, 0.11, 0.25], turn: [0, -4], knee: [0, 0, 1], toes: 0 }], [0.18, { at: [-0.09, 0.1, 0.25], turn: [14, -4], knee: [0, 0, 1], toes: 0 }], [0.38, { at: [-0.1, 0.2, 0.75], turn: [30, -6], knee: [0, 0, 1], toes: 0 }], [0.5, { at: [-0.12, 0.12, 1.08], turn: [24, -8], knee: [-0.1, 0, 1], toes: 0 }], [0.7, { at: [-0.18, 0.18, 1.12], turn: [80, -16], knee: [-0.6, -0.5, 0.6], toes: 0 }], [hits + 0.05, { at: [-0.24, 0.3, 1.2], turn: [118, -28], knee: [-0.8, -0.5, 0.2], toes: 0 }], [1.25, LIES.rightFoot]);
  const settles = smooth(0.7, 1.2);
  make("handcuffed-trip", { part: "whole", seconds, travel, next: "handcuffed-facedown", blend: 0.15, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [pitch, up, roll, nod] = moves(time);
    const t = settles(time);
    return { place: above(place(time)), hips: [pitch, 0, roll], spine: [up * 0.4, 0, 3 * t], chest: [up * 0.6 - 2 * t, 0, roll * 0.5 + 3 * t], neck: [nod * 0.4, 24 * t, 0], head: [nod * 0.6, 40 * t, 0], leftFoot: left(time), rightFoot: right(time), ...cuffed("behind") };
  }));
}

// -- Down and up again -------------------------------------------------------

for (const kind of ["behind", "front"]) {
  // Down as far as the legs carry it, and the rest is a drop. Then it shifts until it sits well.
  const seconds = 1.9;
  const start = LOOPS.idle(kind)(0);
  const end = LOOPS.sit(kind)(0);
  const place = keys([0, start.place], [0.35, above([0, 0.74, -0.06])], [0.85, above([0, 0.36, -0.22])], [1.02, above([0, 0.14, -0.31])], [1.12, above([0, 0.17, -0.31])], [1.25, end.place], [1.45, add(end.place, [0.02, 0.01, -0.01])], [seconds, end.place]);
  const lean = keys([0, [0, 0]], [0.4, [26, 8]], [0.85, [40, 10]], [1.02, [6, 10]], [1.15, [-8, 6]], [1.4, [6, 6]], [seconds, [0, 0]]);
  const sits = smooth(0.8, 1.3);
  const left = track([0, start.leftFoot], [0.15, start.leftFoot], [0.3, { ...step(0.15, 0.06, 0.05, -4, 8), knee: [0.1, 0.2, 1] }], [0.45, { ...end.leftFoot, knee: [0.25, 0.3, 1] }], [1, end.leftFoot]);
  const right = track([0, start.rightFoot], [0.45, start.rightFoot], [0.6, { ...step(-0.16, 0.02, 0.04, -2, -10), knee: [-0.2, 0.2, 1] }], [0.75, { ...end.rightFoot, knee: [-0.4, 0.5, 1] }], [1, end.rightFoot]);
  const sitting = (time) => {
    const [hips, chest] = lean(time);
    const pose = leans(mixed(start, end, sits(time)), [hips, chest]);
    return { ...pose, place: place(time), leftFoot: left(time), rightFoot: right(time), ...cuffed(kind) };
  };
  make(named(kind, "sit-down"), { part: "whole", seconds, next: named(kind, "sit"), gun: NO_GUN }, sitting);
  make(named(kind, "stand-up"), { part: "whole", seconds: 2.2, next: named(kind, "idle"), gun: NO_GUN }, (time) => sitting(seconds - (time / 2.2) * seconds));
}

// Onto the feet as after being knocked out, but without the help of the hands.
for (const [kind, side] of [["behind", "front"], ["front", "back"]]) {
  const { poseAt, ...facts } = animations[`wake-up-${side}`];
  make(named(kind, "get-up"), { ...facts, next: named(kind, "idle"), gun: NO_GUN }, (time) => ({ ...poseAt(time), ...cuffed(kind) }));
}

// -- Putting them on ---------------------------------------------------------

/** Metres from the cuffed wrist to the one that holds it. */
const GRIPS = 0.07;
export const wristOf = (pose, side) => {
  const hand = pose[`${side}Hand`];
  return hand.in === "world" ? hand.at : pointOn(pose, "chest", hand.at);
};
/** A hand around a point, from where the shoulder of the soldier is. */
export function around(pose, m, point) {
  const shoulder = pointOn(pose, "chest", [m * 0.17, 1.39, -0.06]);
  const way = add(point, shoulder.map((v) => -v));
  const long = Math.hypot(...way);
  const to = way.map((v) => v / long);
  return world({ at: add(point, to.map((v) => -v * GRIPS)), fingers: add(to, [-m * 0.3, 0, 0]), palm: [-m * 0.6, -0.8, 0.1], elbow: [m, -0.2, -0.4], fist: 48 });
}
/** Where it takes the cuffs from, at the belt. */
export const BELT = { at: [-0.17, 1.02, 0.1], fingers: [0.5, -0.8, 0.1], palm: [0.4, 0, -1], elbow: [-1, 0, -0.4], fist: 40 };

/** Seconds that somebody rubs its wrists. */
const RUBS = 2.4;
/** One hand goes back and forth on the other wrist, and then the other way round. */
function rubbing(m, time) {
  const [swaps] = keys([RUBS * 0.42, [0]], [RUBS * 0.58, [1]])(time);
  const rubbed = { at: [m * 0.045, 1.06, 0.27], fingers: [-m * 0.75, 0.1, 0.65], palm: [-m * 0.3, -0.8, -0.3], elbow: [m, -0.7, -0.3], fist: 40 };
  const rubs = { at: add([m * 0.1, 1.09, 0.25], [m * wave(time * 2.2) * 0.03, 0, 0]), fingers: [-m * 0.85, -0.15, 0.4], palm: [-m * 0.2, -0.9, 0], elbow: [m, -0.3, -0.4], fist: 48 };
  return m > 0 ? handOver(rubs, rubbed, swaps) : handOver(rubbed, rubs, swaps);
}

/** From 1 to 0 between two times. */
const falls = (from, to) => {
  const go = smooth(from, to);
  return (time) => 1 - go(time);
};
/**
 * One wrist after the other, a click for each, and a tug to see whether they hold. `arrives` is when the first hand gets there.
 * `captive` is how the other one is, without the hands: it looks along +z, and the soldier is `far` ahead of it for "front", or that far behind it.
 * With `isOpening` the hands are together at first, and free after the second click. Then the other one goes on by itself and rubs its wrists.
 * `via` is a place that each hand goes through, for hands that would otherwise go through the body.
 */
export function cuffing(name, { arrives, leaves, far, from, kind, next, captive, loose, wince, low, feet, via = null, isOpening = false }) {
  const seconds = arrives + 2.4 + leaves;
  const at = (t) => arrives + t;
  const [first, second] = from === "front" ? ["right", "left"] : ["left", "right"];
  const pulls = isOpening ? { left: falls(at(2.05), at(2.6)), right: falls(at(2.15), at(2.7)) } : { [first]: smooth(at(0.1), at(0.6)), [second]: smooth(at(0.85), at(1.4)) };
  const jerks = keys([at(0), [0, 0]], [at(0.35), [0.5, 1]], [at(0.6), [1, 1]], [at(0.8), [0.2, 0.2]], [at(1.1), [0.5, -1]], [at(1.4), [1, -1]], [at(1.6), [0, 0]], [at(1.7), [0.8, 0.3]], [at(1.85), [0, 0]], [at(2), [0.9, -0.3]], [at(2.2), [0, 0]]);
  const arcs = via && Object.fromEntries(SIDES.map(([hand, m]) => [hand, track([0, loose[`${hand}Hand`]], [0.5, via(m)], [1, CUFFED[kind](m)])]));
  const [rubs, stops] = [smooth(at(2.75), at(3.2)), falls(at(3.2 + RUBS), at(3.7 + RUBS))];
  const own = (time) => {
    const [force, side] = jerks(time);
    const pose = wince(captive(time), force, side * (first === "left" ? 1 : -1));
    if (arcs) for (const [hand] of SIDES) pose[`${hand}Hand`] = inWorld(pose, arcs[hand](pulls[hand](time)));
    else for (const [hand, m] of SIDES) pose[`${hand}Hand`] = handOver(loose[`${hand}Hand`].in === "world" ? loose[`${hand}Hand`] : inWorld(pose, loose[`${hand}Hand`]), inWorld(pose, CUFFED[kind](m)), pulls[hand](time));
    if (!isOpening) return pose;
    const t = Math.min(rubs(time), stops(time));
    const looking = looks(pose, [t * 22, 0]);
    for (const [hand, m] of SIDES) looking[`${hand}Hand`] = handOver(pose[`${hand}Hand`], inWorld(looking, rubbing(m, time - at(3.2))), t);
    return looking;
  };
  const turn = from === "front" ? 180 : 0;
  const seen = (time) => moved(rotated(own(time), turn), [0, 0, far]);
  // Whoever lies there already is in the first pose.
  make(`${name}-cuffed`, { part: "whole", seconds: isOpening ? at(3.8 + RUBS) : seconds, next, blend: loose.leftHand.in === "world" ? 0 : 0.3, gun: NO_GUN }, own);

  const down = keys([0, [0]], [arrives, [1]], [at(2.35), [1]], [seconds, [0]]);
  const works = keys([at(0), [0, 0]], [at(0.6), [1, 0.4]], [at(0.85), [0.4, -0.4]], [at(1.4), [1, -0.2]], [at(1.7), [1.6, 0]], [at(1.8), [0.8, 0]], [at(2), [1.6, 0]], [at(2.15), [0.4, 0]], [at(2.4), [0, 0]]);
  const goes = { left: [smooth(0.15, arrives), smooth(at(2.25), seconds - 0.1)], right: [smooth(at(0.55), at(0.85)), smooth(at(2.2), seconds - 0.15)] };
  const takes = smooth(0.1, Math.min(0.6, arrives));
  const [leftFoot, rightFoot] = feet(arrives, at(2.4), seconds);
  make(name, { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]], partners: [{ animation: `${name}-cuffed`, at: [0, far], turn }] }, (time) => {
    const other = seen(time);
    const [t] = down(time);
    const [push, side] = works(time);
    const pose = looks(leans(mixed(STAND, low, t), [push * 1.5, push * 2, side * 6]), [0, 0, side * 6]);
    Object.assign(pose, { leftFoot: leftFoot(time), rightFoot: rightFoot(time) });
    // The wrist on its own left is the right one of somebody who faces it.
    const wrists = { left: wristOf(other, from === "front" ? "right" : "left"), right: wristOf(other, from === "front" ? "left" : "right") };
    const belt = inWorld(pose, BELT);
    pose.leftHand = handOver(handOver(inWorld(pose, LOOSE.leftHand), around(pose, 1, wrists.left), goes.left[0](time)), inWorld(pose, LOOSE.leftHand), goes.left[1](time));
    pose.rightHand = handOver(handOver(handOver(inWorld(pose, LOOSE.rightHand), belt, takes(time)), around(pose, -1, wrists.right), goes.right[0](time)), inWorld(pose, LOOSE.rightHand), goes.right[1](time));
    return pose;
  });
}

/** Feet that go somewhere before `arrives` and back from `leaves` on, in as many steps. Each place is `[x, z]`, and `end` is how the foot is there. */
export const walks = (leftWay, rightWay, ends) => (arrives, leaves, seconds) => [[leftWay, "left", 0], [rightWay, "right", 0.5]].map(([way, side, late]) => {
  const home = STAND[`${side}Foot`];
  const m = side === "left" ? 1 : -1;
  const stops = [home, ...way.map(([x, z]) => ({ ...step(x, z, 0, 0, m * 10), knee: [m * 0.2, 0, 1] }))];
  stops[stops.length - 1] = ends[side];
  const going = (list, begins, long) => {
    const each = long / (list.length - 1 + 0.5);
    return list.slice(1).flatMap((to, i) => {
      const [a, b] = [begins + (i + late) * each, begins + (i + late + 0.5) * each];
      const before = list[i];
      return [[a, before], [(a + b) / 2, { at: add(mix(before.at, to.at, 0.5), [0, 0.06, 0]), turn: mix(before.turn, to.turn, 0.5), knee: mix(before.knee, to.knee, 0.5) }], [b, to]];
    });
  };
  return track([0, home], ...going(stops, 0.05, arrives - 0.1), ...going([...stops].reverse(), leaves - 0.05, seconds - leaves - 0.05));
});

// Somebody who stands: from behind the hands go behind the back, and in front it has to hold them out.
{
  const braces = (pose, force, side) => looks(leans(pose, [force * 2, -force * 5, side * force * 9]), [-force * 8, side * 14 * force, 0]);
  const alert = keys([0, [0, 0, 0]], [0.3, [-10, 0, 0]], [0.6, [-6, 36, 0]], [1.3, [-4, 40, 0]], [1.8, [10, -10, 0]], [2.4, [12, -26, 0]], [3.4, [12, 0, 0]]);
  const uneasy = (pose) => (time) => {
    const [nod, look] = alert(time);
    const [t] = keys([0, [0]], [1.8, [0]], [3.4, [1]])(time);
    return looks(leans(pose, [0, 2 * t]), [nod, look]);
  };
  const close = (z, up) => ({ ...STAND, place: above([0, up, z]), hips: [10, 0, 0], spine: [9, 0, 0], chest: [8, 0, 0], neck: [6, 0, 0], head: [10, 0, 0] });
  const ends = { left: { ...step(0.17, 0.16, 0, 0, 10), knee: [0.2, 0, 1] }, right: { ...step(-0.15, -0.12, 0, 0, -12), knee: [-0.1, 0, 1] } };
  const sinks = keys([0, [0]], [0.5, [6]], [1.6, [18]], [2.4, [2]], [3, [2]], [3.8, [12]]);
  const [down, front] = [keys([1, [0]], [2, [3]]), (time) => looks(leans(STAND, [0, down(time)[0]]), [sinks(time)[0], 0])];
  const behindBack = { arrives: 0.6, leaves: 0.8, far: 0.68, from: "behind", kind: "behind", loose: LOOSE, wince: braces, low: close(0.08, 0.8), feet: walks([[0.17, 0.16]], [[-0.15, -0.12]], ends) };
  const heldOut = { arrives: 0.7, leaves: 0.8, far: 0.74, from: "front", kind: "front", loose: LOOSE, wince: (pose, force, side) => leans(pose, [0, force * 5, side * force * 7]), low: close(0.08, 0.78), feet: walks([[0.17, 0.16]], [[-0.15, -0.12]], ends) };
  cuffing("handcuff-standing-behind", { ...behindBack, next: "handcuffed-idle", captive: uneasy(STAND) });
  cuffing("handcuff-standing-front", { ...heldOut, next: "handcuffed-front-idle", captive: front });
  // Looks at the wrists that come free.
  const relieved = (kind) => (time) => looks(leans(STAND, [0, kind === "front" ? 4 : 2]), keys([0, [12, 0]], [1, [12, kind === "front" ? 0 : 30]], [2.4, [6, kind === "front" ? 0 : 30]], [3.6, [0, 0]])(time));
  cuffing("open-handcuffs-behind", { ...behindBack, next: "idle", captive: relieved("behind"), isOpening: true });
  cuffing("open-handcuffs-front", { ...heldOut, next: "idle", captive: relieved("front"), isOpening: true });
}
// Somebody on a knee: the soldier bends down.
{
  const LOOSE_KNEE = { leftHand: { at: [0.3, 1.05, 0.16], fingers: [-0.2, -0.6, 0.8], palm: [-0.7, -0.5, 0], elbow: [1, -0.2, -0.6], fist: 25 }, rightHand: { at: [-0.3, 1.05, 0.16], fingers: [0.2, -0.6, 0.8], palm: [0.7, -0.5, 0], elbow: [-1, -0.2, -0.6], fist: 25 } };
  const kneels = (turnsTo) => (time) => looks(CROUCHED, keys([0, [0, 0]], [0.5, [-8, turnsTo]], [1.5, [4, turnsTo]], [2.2, [16, 0]], [3.6, [16, 0]])(time));
  const wince = (pose, force, side) => looks(leans(pose, [0, force * 5, side * force * 9]), [-force * 6, 0, side * force * 8]);
  const bent = (z) => ({ ...STAND, place: above([0, 0.68, z]), hips: [34, 0, 0], spine: [16, 0, 0], chest: [12, 0, 0], neck: [-4, 0, 0], head: [-2, 0, 0] });
  const ends = { left: { ...step(0.2, 0.2, 0, 0, 14), knee: [0.4, 0, 1] }, right: { ...step(-0.2, -0.16, 0.02, 14, -12), knee: [-0.35, 0, 1] } };
  cuffing("handcuff-crouching-behind", { arrives: 0.75, leaves: 0.9, far: 0.86, from: "behind", kind: "behind", next: "handcuffed-crouch", captive: kneels(38), loose: LOOSE_KNEE, wince, low: bent(0.04), feet: walks([[0.2, 0.2]], [[-0.2, -0.16]], ends) });
  cuffing("handcuff-crouching-front", { arrives: 0.75, leaves: 0.9, far: 1.13, from: "front", kind: "front", next: "handcuffed-front-crouch", captive: kneels(0), loose: LOOSE_KNEE, wince, low: bent(0.04), feet: walks([[0.2, 0.2]], [[-0.2, -0.16]], ends) });
}
// Somebody who lies there: the soldier steps over the legs, or over the head, and goes down on a knee.
{
  const wince = (pose, force, side) => ({ ...pose, chest: add(pose.chest, [0, side * force * 5, 0]), head: add(pose.head, [0, side * force * 6, 0]) });
  const lies = (pose) => () => ({ ...pose });
  /** Astride, this far ahead of where it begins. */
  const astride = (z, up = 0.5) => ({ ...STAND, place: above([0, up, z]), hips: [40, 0, 0], spine: [20, 0, 0], chest: [16, 0, 0], neck: [-6, 0, 0], head: [-4, 0, 0] });
  const ends = (z) => ({ left: { ...step(0.36, z + 0.16, 0, 0, 16), knee: [0.7, 0.2, 1] }, right: { at: [-0.36, 0.17, z - 0.3], turn: [58, -10], knee: [-0.6, -0.2, 1] } });
  const over = (z, wide = 0.36) => walks([[wide - 0.1, z * 0.5], [wide, z + 0.16]], [[-wide + 0.08, z * 0.45], [-wide, z - 0.3]], ends(z));
  const [down, up] = [{ arrives: 1.3, leaves: 1.4 }, { next: "handcuffed-facedown", kind: "behind", captive: lies(ON_FRONT), loose: ON_FRONT, wince }];
  cuffing("handcuff-facedown-behind", { ...down, ...up, far: 1.2, from: "behind", low: astride(0.92), feet: over(0.92) });
  cuffing("handcuff-facedown-front", { ...down, ...up, far: 1.45, from: "front", low: astride(0.7), feet: over(0.7) });
  const back = { next: "handcuffed-faceup", kind: "front", captive: lies(ON_BACK), loose: ON_BACK, wince };
  cuffing("handcuff-faceup-front", { ...down, ...back, far: 1.35, from: "front", low: astride(1.05), feet: over(1.05, 0.38) });
  cuffing("handcuff-faceup-behind", { ...down, ...back, far: 1.3, from: "behind", low: astride(0.62), feet: over(0.62) });
}
