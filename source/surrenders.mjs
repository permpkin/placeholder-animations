// What somebody does who has given up: down on the knees and flat on the belly when bullets come close, hands behind the head when told to, and back to the gun when things change.
import { hands, holdsUp, KNEELS, KNEELS_UP, LOCKED, raised, STANDS_UP, tremble, UP } from "./arrests.mjs";
import { leans, looks, NO_GUN, SIDES, STAND } from "./cuffs.mjs";
import { above, add, animations, keys, make, pointOn, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_FRONT, onGround, oneThen } from "./together.mjs";

const WHOLE = { part: "whole", gun: NO_GUN };
const LOOP = { ...WHOLE, repeats: true, blend: 0.3 };
const each = (handOf) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, handOf(m, `${side}Hand`)]));

// -- What goes on ------------------------------------------------------------

/** Flat on the belly, with the arms out ahead and the palms on the ground. */
const AHEAD = (m) => world({ at: [m * 0.33, 0.07, 1.06], fingers: [m * 0.15, 0, 1], palm: [0, -1, 0], elbow: [m, 0.25, -0.2], fist: -5 });
const LIES = { ...ON_FRONT, ...each(AHEAD) };
/** Metres that the body gets ahead on its way from the knees to the belly. */
const FALLS = 0.42;
function lying(handOf, seconds) {
  return (time) => {
    const breath = wave((time * 2) / seconds);
    const [t] = keys([0, [0]], [seconds * 0.35, [0]], [seconds * 0.42, [1]], [seconds * 0.62, [1]], [seconds * 0.7, [0]], [seconds, [0]])(time);
    const by = tremble(time) * 0.6;
    const pose = { ...ON_FRONT, chest: add(ON_FRONT.chest, [-breath * 0.6 - t * 5, 0, 0]), neck: add(ON_FRONT.neck, [-t * 8, 0, by]), head: add(ON_FRONT.head, [-t * 8, t * 6, by]) };
    return { ...pose, ...each((m) => handOf(m, by)) };
  };
}
const PRONE_UP = lying((m, by) => ({ ...AHEAD(m), at: add(AHEAD(m).at, [by * 0.004, 0, 0]) }), 6);
const PRONE_HEAD = lying((m) => LOCKED(m), 6);
make("hands-up-prone", { ...LOOP, seconds: 6 }, PRONE_UP);
/** The elbows get heavy, and come up again. */
function locked(base, seconds, shakes, [nod, look]) {
  const moves = holdsUp(base, seconds, shakes, [nod, look]);
  const sinks = keys([0, [0]], [seconds * 0.55, [1]], [seconds * 0.63, [-0.2]], [seconds * 0.75, [0]], [seconds, [0]]);
  return (time) => {
    const [t] = sinks(time);
    return { ...looks(moves(time), [8, 0]), ...hands((m) => ({ ...LOCKED(m), elbow: [m, 0.05 - t * 0.35, -0.15 + t * 0.3] })) };
  };
}
const [STANDS_HEAD, KNEELS_HEAD] = [locked(leans(STAND, [0, -2]), 6, 0, [2, 24]), locked(KNEELS, 6, 0.7, [-6, 24])];
raised("hands-head", "hands-head-idle", 6, () => leans(STAND, [0, -2]), STANDS_HEAD);
make("hands-head-crouch", { ...LOOP, seconds: 6 }, KNEELS_HEAD);
make("hands-head-prone", { ...LOOP, seconds: 6 }, PRONE_HEAD);

// -- Bullets come close ------------------------------------------------------

/** Over the head, with the elbows in front of the face. */
const COVERS = (m) => ({ at: [m * 0.1, 1.72, 0.06], fingers: [-m * 0.6, 0.3, -0.7], palm: [-m * 0.2, -0.9, -0.3], elbow: [m * 0.5, -0.2, 1], fist: 12 });
/** Pulls the head in, and all of it jerks. */
const wincing = (pose, t, side = 1) => ({ ...looks(leans(pose, [t * 6, t * 26, side * t * 8]), [t * 30, side * t * 12, side * t * 8]), leftShoulder: [0, 0, 14 * t], rightShoulder: [0, 0, -14 * t] });

/** From the feet to the knees. They hit the ground at 0.42 and 0.52 seconds. */
const drops = (() => {
  const [start, end] = [STANDS_UP(0), KNEELS_UP(0)];
  const place = keys([0, start.place], [0.12, above([0, 0.77, -0.03])], [0.42, above([0, 0.5, 0.05])], [0.54, above([0, 0.41, 0.03])], [0.75, above([0, 0.45, 0.05])], [1.3, end.place]);
  const winces = keys([0, [0]], [0.12, [1]], [0.55, [1.15]], [0.8, [0.9]], [1.3, [0]]);
  const goes = smooth(0.1, 0.5);
  const right = track([0, STAND.rightFoot], [0.1, STAND.rightFoot], [0.24, { at: [-0.13, 0.2, -0.2], turn: [50, -4], knee: [0, 0, 1] }], [0.42, KNEELS.rightFoot]);
  const left = track([0, STAND.leftFoot], [0.2, STAND.leftFoot], [0.35, { at: [0.13, 0.2, -0.2], turn: [50, 4], knee: [0, 0, 1] }], [0.52, KNEELS.leftFoot]);
  const [covers, lifts] = [smooth(0, 0.16), smooth(0.75, 1.25)];
  return (time) => {
    const pose = wincing(mixed(start, end, goes(time)), winces(time)[0]);
    return onGround({ ...pose, place: place(time), leftFoot: left(time), rightFoot: right(time), ...each((m) => handOver(handOver(UP(m), COVERS(m), covers(time)), UP(m), lifts(time))) });
  };
})();
make("hands-up-flinch-crouch", { ...WHOLE, seconds: 1.3, next: "hands-up-crouch", blend: 0.1 }, drops);

/** From the knees to the belly. The hands hit the ground at 0.42 seconds, and the chest at 0.55. */
const dives = (() => {
  const lies = moved(LIES, [0, 0, FALLS]);
  const place = keys([0, KNEELS.place], [0.12, above([0, 0.42, 0.04])], [0.32, above([0, 0.38, 0.26])], [0.55, above([0, 0.17, 0.48])], [0.66, above([0, 0.2, 0.51])], [0.85, lies.place], [1.3, lies.place]);
  const moves = keys([0, [2, 1, 3]], [0.12, [12, 22, 24]], [0.32, [48, 12, -8]], [0.55, [86, -8, -20]], [0.68, [88, 2, 10]], [0.9, [88, 0, 14]], [1.3, [88, -2, -8]]);
  const right = track([0, KNEELS.rightFoot], [0.3, KNEELS.rightFoot], [0.75, lies.rightFoot]);
  const left = track([0, KNEELS.leftFoot], [0.34, KNEELS.leftFoot], [0.82, lies.leftFoot]);
  const [settles, lands, covers, out] = [smooth(0.55, 1.2), smooth(0.14, 0.42), smooth(0.58, 0.75), smooth(0.92, 1.25)];
  return (time) => {
    const [pitch, bend, nod] = moves(time);
    const falling = { place: place(time), hips: [pitch, 0, 0], spine: [bend * 0.5, 0, 0], chest: [bend * 0.5, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0] };
    const pose = { ...mixed(falling, { ...lies, place: falling.place }, settles(time)), leftFoot: { ...left(time), toes: 0 }, rightFoot: { ...right(time), toes: 0 } };
    const over = (m) => ({ ...COVERS(m), at: [m * 0.14, 1.68, -0.06], elbow: [m, 0, 0.5] });
    return onGround({ ...pose, ...each((m, hand) => handOver(handOver(handOver(inWorld(pose, UP(m)), lies[hand], lands(time)), inWorld(pose, over(m)), covers(time) * (1 - out(time))), lies[hand], out(time))) });
  };
})();
make("hands-up-flinch-prone", { ...WHOLE, seconds: 1.3, travel: [0, FALLS], next: "hands-up-prone", blend: 0.1 }, travelling(1.3, [0, FALLS], dives));
// Straight from the feet to the belly, for somebody who is terrified.
make("hands-up-dive", { ...WHOLE, seconds: 1.65, travel: [0, FALLS], next: "hands-up-prone", blend: 0.1 }, travelling(1.65, [0, FALLS], oneThen(drops, 0.47, (time) => dives(time + 0.12), 0.2)));
{
  // Flat already, so it presses itself into the ground, with the arms over the head and the knees drawn up a little.
  const seconds = 1.2;
  const flinches = keys([0, [0]], [0.13, [1]], [0.3, [0.8]], [0.42, [1]], [0.75, [0.85]], [seconds, [0]]);
  const over = (m) => ({ at: [m * 0.13, 1.69, -0.05], fingers: [-m * 0.7, 0.3, -0.5], palm: [-m * 0.2, -0.8, 0.4], elbow: [m, 0.1, 0.5], fist: 14 });
  const start = PRONE_UP(0);
  make("hands-up-flinch-lying", { ...WHOLE, seconds, next: "hands-up-prone", blend: 0.08 }, (time) => {
    const [t] = flinches(time);
    const by = tremble(time) * t;
    const pose = { ...start, place: add(start.place, [by * 0.006, -t * 0.01, 0]), chest: add(start.chest, [t * 5, 0, by]), neck: add(start.neck, [t * 12, -t * 16, 0]), head: add(start.head, [t * 12, -t * 22, by * 2]), leftShoulder: [0, 0, 12 * t], rightShoulder: [0, 0, -12 * t] };
    for (const [side, m] of SIDES) pose[`${side}Foot`] = { ...start[`${side}Foot`], at: add(start[`${side}Foot`].at, [m * t * 0.06, t * 0.03, t * 0.12]) };
    return { ...pose, ...each((m, hand) => handOver(start[hand], inWorld(pose, over(m)), t)) };
  });
}

// -- On its way up again -----------------------------------------------------

{
  // Pushes itself up with both hands, sits back on the knees, and shows the hands at once.
  const seconds = 2.1;
  const clock = keys([0, [1.3]], [0.3, [0.85]], [0.8, [0.42]], [1.25, [0.16]], [1.6, [0]], [seconds, [0]]);
  const eyes = keys([0, [0, 0]], [0.4, [-14, 0]], [1, [-10, 20]], [1.5, [0, -16]], [seconds, [0, 0]]);
  const [draws, leaves] = [smooth(0.05, 0.5), smooth(0.95, 1.6)];
  // Beside the chest, where it pushes from.
  const pushes = (m) => world({ at: [m * 0.27, 0.07, 0.78], fingers: [m * 0.1, 0, 1], palm: [0, -1, 0], elbow: [m * 0.5, 0.6, -1], fist: -5 });
  const lies = moved(LIES, [0, 0, FALLS]);
  const rises = (time) => {
    const { leftShoulder, rightShoulder, ...pose } = looks(dives(clock(time)[0]), eyes(time));
    return onGround({ ...pose, ...each((m, hand) => handOver(handOver(lies[hand], pushes(m), draws(time)), inWorld(pose, UP(m)), leaves(time))) });
  };
  make("surrender-rise", { ...WHOLE, seconds, travel: [0, -FALLS], next: "hands-up-crouch", blend: 0.2 }, travelling(seconds, [0, -FALLS], (time) => moved(rises(time), [0, 0, -FALLS])));
}

// -- Hands behind the head ---------------------------------------------------

{
  // One after the other, so that nobody thinks that it reaches for something. The fingers lock with a tug.
  const seconds = 1.5;
  const wide = (m) => ({ at: [m * 0.4, 1.66, -0.08], fingers: [-m * 0.2, 1, -0.1], palm: [-m * 0.5, 0, 0.8], elbow: [m, -0.2, -0.2], fist: "open" });
  const reaches = (m, late) => track([0, UP(m)], [0.2 + late, UP(m)], [0.55 + late, wide(m)], [0.85 + late, { ...LOCKED(m), at: add(LOCKED(m).at, [m * 0.05, 0.02, -0.03]) }], [1.05 + late, LOCKED(m)]);
  const arms = { left: reaches(1, 0.2), right: reaches(-1, 0) };
  const tugs = keys([0, [0, 0]], [0.3, [-6, 14]], [0.8, [2, 8]], [1.25, [12, 0]], [seconds, [8, 0]]);
  const lock = (name, next, from) => make(name, { ...WHOLE, seconds, next, blend: 0.25 }, (time) => ({ ...looks(from(0), tugs(time)), leftHand: arms.left(time), rightHand: arms.right(time) }));
  lock("surrender-head-stand", "hands-head-idle", STANDS_UP);
  lock("surrender-head-crouch", "hands-head-crouch", KNEELS_UP);
  // On the belly the hands come along the ground, beside the ears.
  const drag = (m, late) => {
    const beside = { at: [m * 0.36, 1.6, -0.02], fingers: [-m * 0.3, 1, 0], palm: [0, 0.1, 1], elbow: [m, -0.2, 0], fist: "open" };
    const [near, there] = [smooth(0.1 + late, 0.65 + late), smooth(0.6 + late, 1.1 + late)];
    return (pose, time) => handOver(handOver(AHEAD(m), inWorld(pose, beside), near(time)), inWorld(pose, LOCKED(m)), there(time));
  };
  const drags = { left: drag(1, 0.25), right: drag(-1, 0) };
  make("surrender-head-prone", { ...WHOLE, seconds, next: "hands-head-prone", blend: 0.25 }, (time) => {
    const pose = PRONE_HEAD(0);
    return { ...pose, leftHand: drags.left(pose, time), rightHand: drags.right(pose, time) };
  });
}
{
  // Down on both knees without the help of the hands, slowly, with a sway to each side.
  const seconds = 2.4;
  const [start, end] = [STANDS_HEAD(0), KNEELS_HEAD(0)];
  const place = keys([0, start.place], [0.4, above([0.02, 0.82, 0])], [1.05, above([0.03, 0.56, 0.02])], [1.25, above([0.02, 0.49, 0.03])], [1.6, above([-0.02, 0.5, 0.04])], [1.95, above([0, 0.46, 0.06])], [seconds, end.place]);
  const moves = keys([0, [0, 0, 0]], [0.45, [10, 6, 0]], [1.05, [14, 8, 4]], [1.3, [2, 2, -4]], [1.7, [6, 4, 3]], [2, [2, 6, 0]], [seconds, [0, 0, 0]]);
  const right = track([0, STAND.rightFoot], [0.3, STAND.rightFoot], [0.6, { at: [-0.13, 0.18, -0.24], turn: [40, -4], knee: [0, 0, 1] }], [0.8, { at: [-0.13, 0.17, -0.34], turn: [58, -4], knee: [-0.1, 0, 1] }], [1.25, KNEELS.rightFoot]);
  const left = track([0, STAND.leftFoot], [1.4, { ...STAND.leftFoot, at: [0.14, STAND.leftFoot.at[1], 0.02] }], [1.65, { at: [0.15, 0.2, -0.14], turn: [55, 6], knee: [0.1, -0.2, 1] }], [1.95, KNEELS.leftFoot]);
  const goes = smooth(0.3, 2);
  make("surrender-kneel", { ...WHOLE, seconds, next: "hands-head-crouch", blend: 0.25 }, (time) => {
    const [hips, chest, tilt] = moves(time);
    const pose = leans(mixed(start, end, goes(time)), [hips, chest]);
    return onGround({ ...pose, place: place(time), hips: add(pose.hips, [0, 0, tilt]), leftFoot: left(time), rightFoot: right(time), ...hands(LOCKED) });
  });
}

// -- The gun on the ground ---------------------------------------------------

/** Where the grip is, seen from whoever let go of the gun, in metres. */
const GUN = [-0.42, 0.3];
{
  /** On its side, with the barrel ahead. */
  const lies = world({ at: [GUN[0], 0.05, GUN[1]], along: [0.15, 0, 1], up: [1, 0.12, 0], elbow: [-1, 0.6, -0.4] });
  const inChest = (pose, { at, ...gun }) => world({ ...gun, at: pointOn(pose, "chest", at) });
  const between = (a, b, t) => ({ ...world(a), at: a.at.map((v, i) => v + (b.at[i] - v) * t), along: a.along.map((v, i) => v + (b.along[i] - v) * t), up: a.up.map((v, i) => v + (b.up[i] - v) * t), elbow: a.elbow.map((v, i) => v + (b.elbow[i] - v) * t) });
  const raised = { at: [-0.36, 1.62, 0.08], along: [0.1, 0.3, 1], up: [0.6, 0.8, 0], elbow: [-1, -0.5, 0] };
  const ready = { at: [-0.06, 1.24, 0.28], along: [0.12, -0.12, 1], up: [0, 1, 0], elbow: [-0.8, -1, -0.2] };
  /** `takes` is when the hand has the gun. */
  const grab = (name, { seconds, next, takes, body, feet, start }) => {
    const [reaches, lifts, grips] = [smooth(0.08, takes - 0.04), smooth(takes + 0.05, takes + 0.42), smooth(takes + 0.15, takes + 0.5)];
    make(name, { part: "whole", seconds, next, blend: 0.12, gun: [[0, "side"], [takes, "right"]] }, (time) => {
      const pose = { ...body(time), ...feet(time) };
      const gun = between(between(inChest(pose, raised), lies, reaches(time)), inChest(pose, ready), lifts(time));
      const support = inWorld(pose, { at: [0.03, 1.2, 0.46], fingers: [-0.5, 0.1, 0.8], palm: [-0.2, 1, 0], elbow: [0.7, -1, -0.1], fist: 40 });
      // The other hand keeps its balance on the way down.
      const out = inWorld(pose, { ...LOOSE.leftHand, at: [0.42, 1.2, 0.12], elbow: [1, -0.3, -0.4] });
      return { ...pose, gun, leftHand: handOver(handOver(inWorld(pose, start(1)), out, reaches(time)), support, grips(time)) };
    });
  };
  {
    // A glance at whoever has the gun, and then down in one go. It comes up only as far as a crouch.
    const feet = { left: track([0, STAND.leftFoot], [0.08, STAND.leftFoot], [0.2, step(0.15, 0.1, 0.05, 0, 8)], [0.32, { ...step(0.17, 0.22, 0, 0, 10), knee: [0.3, 0, 1] }]), right: track([0, STAND.rightFoot], [0.15, STAND.rightFoot], [0.36, { at: [-0.13, 0.16, -0.2], turn: [48, -8], knee: [-0.35, 0, 1] }]) };
    const place = keys([0, STAND.place], [0.12, above([0, 0.79, 0])], [0.42, above([-0.07, 0.42, 0.02])], [0.52, above([-0.07, 0.41, 0.02])], [0.95, above([0, 0.5, 0])], [1.15, above([0, 0.49, -0.02])]);
    const moves = keys([0, [0, 0, -4, 0]], [0.12, [8, 4, -4, 16]], [0.42, [36, 34, -30, 8]], [0.55, [34, 30, -34, 0]], [0.95, [10, 12, -8, 0]], [1.15, [8, 12, -8, 0]]);
    grab("grab-gun-standing", {
      seconds: 1.15, next: "crouch-idle", takes: 0.46, start: UP,
      body: (time) => {
        const [hips, bend, nod, look] = moves(time);
        return { ...looks(leans({ ...STAND, place: place(time) }, [hips, bend]), [nod, look]) };
      },
      feet: (time) => ({ leftFoot: feet.left(time), rightFoot: feet.right(time) }),
    });
  }
  {
    // From the knees it only has to lean over, and gets a foot in front while the gun comes up.
    const { crouch } = { crouch: animations["crouch-idle"].poseAt(0) };
    const place = keys([0, KNEELS.place], [0.1, above([0, 0.47, 0.05])], [0.36, above([-0.06, 0.42, 0.08])], [0.46, above([-0.06, 0.42, 0.08])], [1.05, crouch.place]);
    const moves = keys([0, [2, 0, -2, 0]], [0.1, [6, 6, -4, 16]], [0.36, [30, 36, -30, 8]], [0.48, [28, 32, -34, 0]], [0.85, [10, 14, -10, 0]], [1.05, [8, 14, -12, 0]]);
    const left = track([0, KNEELS.leftFoot], [0.45, KNEELS.leftFoot], [0.62, { at: [0.15, 0.22, 0], turn: [30, 8], knee: [0.2, 0.1, 1] }], [0.82, crouch.leftFoot]);
    const right = track([0, KNEELS.rightFoot], [0.6, KNEELS.rightFoot], [0.95, crouch.rightFoot]);
    grab("grab-gun-kneeling", {
      seconds: 1.05, next: "crouch-idle", takes: 0.4, start: UP,
      body: (time) => {
        const [hips, bend, nod, look] = moves(time);
        return looks({ place: place(time), hips: [hips, 0, 0], spine: [bend / 2, 0, 0], chest: [bend / 2, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }, [nod, look]);
      },
      feet: (time) => ({ leftFoot: left(time), rightFoot: right(time) }),
    });
  }
}
