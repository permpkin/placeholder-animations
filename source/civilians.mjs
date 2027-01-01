// People without a gun: how they hide and run from shots, ask for help or mercy, and what they carry.
import { gait, steps } from "./basics.mjs";
import { above, add, ANKLE, animations, keys, make, mix, step, track, travelling, wave, world } from "./rig.mjs";
import { carried, handOver, LOOSE, mixed, moved, ON_FRONT, onGround } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const SIDES = [["left", 1], ["right", -1]];
const hands = (handOf) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, handOf(m)]));
const LEFT = { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1], toes: 0 };
const RIGHT = { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1], toes: 0 };
const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
/** Trembling, in parts of what is given. Too fast to follow. */
const tremble = (time) => wave(time * 5) * 0.6 + wave(time * 3, 0.3) * 0.4;
/** Trembles and still ends as it began, after a whole number of seconds. */
const shivers = (pose, by) => ({ ...pose, place: add(pose.place, [by * 0.004, 0, 0]), spine: add(pose.spine, [0, 0, by * 0.8]), chest: add(pose.chest, [0, 0, -by * 0.8]), neck: add(pose.neck, [0, 0, by * 0.7]), head: add(pose.head, [0, 0, -by * 1.5]) });
const looks = (pose, [nod, look]) => ({ ...pose, neck: add(pose.neck, [nod * 0.4, look * 0.35, 0]), head: add(pose.head, [nod * 0.6, look * 0.65, 0]) });

// -- In cover ----------------------------------------------------------------

/** As small as it gets, on the balls of the feet. */
const SMALL = {
  place: above([0, 0.36, -0.06]), hips: [22, 0, 0], spine: [18, 0, 0], chest: [20, 0, 0], neck: [10, 0, 0], head: [12, 0, 0], leftShoulder: [0, 0, 10], rightShoulder: [0, 0, -10],
  leftFoot: { at: [0.12, ANKLE + 0.045, 0.06], turn: [22, 8], knee: [0.25, 0.1, 1], toes: -14 }, rightFoot: { at: [-0.12, ANKLE + 0.06, -0.04], turn: [30, -8], knee: [-0.25, 0, 1], toes: -18 },
};
/** Both hands on the back of the head, with the elbows in front of the face. */
const overHead = (m) => ({ at: [m * 0.1, 1.68, 0.02], fingers: [-m * 0.7, 0.2, -0.6], palm: [-m * 0.4, -0.7, -0.4], elbow: [m * 0.35, -0.1, 1], fist: 14 });
const overFace = (m) => ({ at: [m * 0.075, 1.47, 0.19], fingers: [-m * 0.15, 1, -0.05], palm: [-m * 0.3, 0, -1], elbow: [m * 0.5, -1, 0.3], fist: 8 });
const hides = (time) => {
  const peeks = keys([0, [0, 0]], [1.6, [0, 0]], [1.85, [-26, 34]], [2.5, [-26, 34]], [2.7, [0, 0]], [3.4, [0, 0]], [3.6, [-22, -36]], [4.1, [-22, -36]], [4.3, [4, 0]], [5, [0, 0]]);
  return { ...shivers(looks(SMALL, peeks(time)), tremble(time)), ...hands(overHead) };
};
make("hide-shaking", { part: "whole", seconds: 5, repeats: true, blend: 0.3, gun: NO_GUN }, hides);
make("hide-face", { part: "whole", seconds: 4, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
  // Sobs behind the hands, and rocks a little.
  const sob = Math.max(0, wave(time)) * 3;
  return { ...shivers(looks({ ...SMALL, hips: add(SMALL.hips, [wave(time / 4) * 3, 0, 0]) }, [10 - sob * 2, 0]), tremble(time)), chest: add(SMALL.chest, [sob, 0, 0]), ...hands(overFace) };
});
{
  // Winces with the hands up at 0.12 seconds, stares at where it came from, and goes down all at once.
  const seconds = 1.3;
  const down = keys([0, [0]], [0.12, [0.16]], [0.4, [0.2]], [0.8, [1.06]], [1, [0.98]], [seconds, [1]]);
  const nods = keys([0, [0, 0]], [0.12, [-14, 0]], [0.35, [-16, 24]], [0.65, [6, 0]], [seconds, [0, 0]]);
  const jolt = keys([0, [0]], [0.1, [-10]], [0.4, [-4]], [0.7, [6]], [seconds, [0]]);
  const wards = (m) => ({ at: [m * 0.22, 1.42, 0.28], fingers: [-m * 0.2, 0.9, 0.3], palm: [-m * 0.2, 0, 1], elbow: [m, -0.8, 0], fist: "open" });
  const [raised, covers] = [keys([0, [0]], [0.14, [1]]), keys([0.38, [0]], [0.75, [1]])];
  const left = track([0, LEFT], [0.42, LEFT], [0.6, { ...LEFT, at: [0.13, 0.13, 0.02], turn: [12, 8], knee: [0.2, 0.1, 1], toes: -6 }], [0.8, SMALL.leftFoot]);
  const right = track([0, RIGHT], [0.5, RIGHT], [0.8, SMALL.rightFoot]);
  make("duck-scared", { part: "whole", seconds, next: "hide-shaking", blend: 0.08, gun: NO_GUN }, (time) => {
    const [t] = down(time);
    const [jolts] = jolt(time);
    const pose = looks({ ...mixed(STAND, SMALL, t), leftFoot: left(time), rightFoot: right(time), leftShoulder: [0, 0, 10], rightShoulder: [0, 0, -10] }, nods(time));
    pose.chest = add(pose.chest, [jolts, 0, 0]);
    return { ...shivers(pose, tremble(time) * t), ...hands((m) => {
      const [hangs, up, over] = [LOOSE[m > 0 ? "leftHand" : "rightHand"], wards(m), overHead(m)];
      return handOver(handOver(hangs, up, raised(time)[0]), { ...over }, covers(time)[0]);
    }) };
  });
}
{
  // A start in the shoulders and the head, and quick looks to both sides before it gets small again.
  const seconds = 1.6;
  const starts = keys([0, [0, 0, 0]], [0.08, [0.07, -14, -22]], [0.28, [0.03, -6, -16]], [0.9, [0.02, -4, -14]], [1.25, [-0.01, 3, 6]], [seconds, [0, 0, 0]]);
  const eyes = keys([0, [0]], [0.2, [0]], [0.36, [44]], [0.6, [44]], [0.8, [-44]], [1, [-44]], [1.25, [0]]);
  const opens = keys([0, [0]], [0.1, [1]], [0.95, [1]], [1.3, [0]]);
  const apart = (m) => ({ ...overHead(m), at: [m * 0.24, 1.5, 0.2], fingers: [-m * 0.2, 0.9, 0.1], palm: [-m * 0.5, 0, 1] });
  make("hide-startled", { part: "whole", seconds, next: "hide-shaking", blend: 0.08, gun: NO_GUN }, (time) => {
    const [up, jolt, nod] = starts(time);
    const pose = looks({ ...SMALL, place: add(SMALL.place, [0, up, -up * 0.4]), chest: add(SMALL.chest, [jolt, 0, 0]) }, [nod, eyes(time)[0]]);
    return { ...shivers(pose, tremble(time)), ...hands((m) => handOver(overHead(m), apart(m), opens(time)[0])) };
  });
}
{
  // Throws itself back onto the seat at 0.38 seconds, pushes away with the feet once more, and only then dares to get small again.
  const [seconds, travel] = [2.9, [0, -0.8]];
  const home = moved({ ...SMALL }, [0, 0, travel[1]]);
  const place = keys([0, SMALL.place], [0.14, above([0, 0.42, -0.2])], [0.38, above([0, 0.15, -0.55])], [0.48, above([0, 0.18, -0.57])], [0.6, above([0, 0.16, -0.58])], [0.8, above([0, 0.16, -0.58])], [1.05, above([0, 0.2, -0.86])], [1.2, above([0, 0.16, -0.9])], [1.85, above([0, 0.16, -0.9])], [2.4, above([0, 0.33, -0.9])], [seconds, home.place]);
  const moves = keys([0, [22, 38, 0]], [0.14, [-4, 10, -16]], [0.38, [-30, 10, 6]], [0.5, [-26, 18, 2]], [0.8, [-24, 18, 0]], [1.05, [-32, 14, 6]], [1.25, [-24, 20, 0]], [1.85, [-14, 26, 0]], [2.4, [26, 34, 4]], [seconds, [22, 38, 22]]);
  const foot = (m, name, kicks) => {
    const [from, to] = [SMALL[name], home[name]];
    const out = (z, lift = 0) => ({ ...step(m * 0.17, z, lift, -10 + lift * 80, m * 12), knee: [m * 0.35, 1, 0.4], toes: 0 });
    return track([0, from], [0.12, from], [0.34, out(0.08, 0.16)], [0.52, out(0.02)], [kicks, out(0.02)], [kicks + 0.28, out(0, 0)], [1.4, out(-0.12, 0.05)], [1.6, out(-0.34)], [2, out(-0.42)], [2.45, to]);
  };
  const [leftFoot, rightFoot] = [foot(1, "leftFoot", 0.7), foot(-1, "rightFoot", 0.8)];
  const props = (m) => track([0.2, { at: [m * 0.3, 0.09, -0.78], fingers: [m * 0.6, 0, -0.8], palm: [0, -1, 0], elbow: [m, 0.4, -0.6], fist: 5 }], [0.75, { at: [m * 0.3, 0.09, -0.8] }], [0.92, { at: [m * 0.32, 0.17, -1] }], [1.08, { at: [m * 0.32, 0.09, -1.14] }]);
  const [ofLeft, ofRight] = [props(1), props(-1)];
  const [falls, covers] = [keys([0.06, [0]], [0.34, [1]]), keys([1.7, [0]], [2.35, [1]])];
  make("hide-lunge-back", { part: "whole", seconds, travel, next: "hide-shaking", blend: 0.08, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [pitch, bend, nod] = moves(time);
    const pose = { ...SMALL, place: place(time), hips: [pitch, 0, 0], spine: [bend * 0.47, 0, 0], chest: [bend * 0.53, 0, 0], neck: [nod * 0.45, 0, 0], head: [nod * 0.55, 0, 0], leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    const shaking = shivers(pose, tremble(time) * 0.7);
    return { ...shaking, ...hands((m) => handOver(handOver(carried(shaking, overHead(m)), world(m > 0 ? ofLeft(time) : ofRight(time)), falls(time)[0]), carried(shaking, overHead(m)), covers(time)[0])) };
  }));
}

// -- On the ground -----------------------------------------------------------

/** Face down, with the hands on the back of the head and one knee drawn up. */
const FLAT = {
  ...ON_FRONT, place: above([0, 0.16, 0.05]), spine: [-1, 0, 0], chest: [-3, 0, 0], neck: [-2, 0, 0], head: [-6, 8, 0], leftShoulder: [0, 0, 8], rightShoulder: [0, 0, -8],
  leftFoot: { at: [0.17, 0.16, -0.72], turn: [112, 20], knee: [0.6, -0.5, 0.2], toes: 0 }, rightFoot: { at: [-0.34, 0.15, -0.42], turn: [108, -40], knee: [-1, -0.1, 0.5], toes: 0 },
  ...hands((m) => ({ at: [m * 0.1, 1.68, -0.04], fingers: [-m * 0.8, 0.3, -0.3], palm: [-m * 0.3, -0.5, 0.7], elbow: [m, 0.1, 0.5], fist: 12 })),
};
const flat = (time) => {
  const curls = keys([0, [0]], [1.8, [0]], [2, [1]], [2.4, [0.8]], [2.8, [0]], [4, [0]])(time)[0];
  const pose = shivers(FLAT, tremble(time) * 1.3);
  return onGround({ ...pose, neck: add(pose.neck, [curls * 5, 0, 0]), leftShoulder: [0, 0, 8 + curls * 8], rightShoulder: [0, 0, -8 - curls * 8] });
};
make("lie-scared", { part: "whole", seconds: 4, repeats: true, blend: 0.35, gun: NO_GUN }, flat);
/** Hands go to the head once the body is down. */
const thenCovers = (pose, ofHand, t) => hands((m) => handOver(world(ofHand(m)), carried(pose, FLAT[m > 0 ? "leftHand" : "rightHand"]), t));
{
  // Onto the knees and the hands, and flat.
  const [seconds, travel] = [1.5, [0, 0.35]];
  const lies = moved(FLAT, [0, 0, travel[1]]);
  const low = { place: above([0, 0.45, 0.12]), hips: [62, 0, 0], spine: [10, 0, 0], chest: [6, 0, 0], neck: [-10, 0, 0], head: [-14, 0, 0] };
  const [kneels, drops] = [keys([0, [0]], [0.5, [1]]), keys([0.5, [0]], [0.92, [1]])];
  const kneeling = (m) => ({ at: [m * 0.16, 0.16, -0.34], turn: [100, m * 6], knee: [m * 0.15, -1, 0.6], toes: -40 });
  const left = track([0, LEFT], [0.15, { ...LEFT, at: [0.14, 0.14, -0.12], turn: [30, 6] }], [0.5, kneeling(1)], [0.95, lies.leftFoot]);
  const right = track([0, RIGHT], [0.1, RIGHT], [0.5, kneeling(-1)], [1, lies.rightFoot]);
  const hand = (m) => track([0, { at: [m * 0.3, 0.95, 0.1], fingers: [0, -1, 0.3], palm: [-m, -0.2, 0], elbow: [m, 0, -0.6], fist: 5 }], [0.42, { at: [m * 0.26, 0.09, 0.62], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0, -0.4], fist: 5 }], [0.95, { at: [m * 0.34, 0.09, 0.74], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.4], fist: 5 }]);
  const [ofLeft, ofRight] = [hand(1), hand(-1)];
  const covers = keys([0.85, [0]], [1.35, [1]]);
  make("lie-down-scared", { part: "whole", seconds, travel, next: "lie-scared", blend: 0.12, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const pose = { ...mixed(mixed(STAND, low, kneels(time)[0]), lies, drops(time)[0]), leftFoot: left(time), rightFoot: right(time) };
    return onGround({ ...pose, ...thenCovers(pose, (m) => (m > 0 ? ofLeft : ofRight)(time), covers(time)[0]) });
  }));
}
{
  // The right foot catches at 0.15 seconds. The hands break the fall at 0.68, and the body slides on.
  const [seconds, travel] = [2, [0, 2.9]];
  const lies = moved(FLAT, [0, 0, travel[1]]);
  const place = keys([0, [0, 0.76, 0]], [0.15, [0, 0.77, 0.7]], [0.4, [0.02, 0.7, 1.65]], [0.6, [0, 0.46, 2.2]], [0.8, [0, 0.21, 2.6]], [0.95, [0, 0.21, 2.78]], [1.2, [0, 0.16, 2.93]], [seconds, [0, 0.16, 2.95]]);
  const moves = keys([0, [10, 22, -6]], [0.15, [14, 26, -10]], [0.4, [46, 18, -26]], [0.6, [68, 6, -34]], [0.8, [84, -8, -30]], [0.95, [88, -10, -14]], [1.3, [88, -4, -8]], [seconds, [88, -4, -8]]);
  const left = track([0, { at: [0.09, 0.11, 0.3], turn: [0, 4], knee: [0, 0, 1], toes: 0 }], [0.13, { at: [0.09, 0.12, 0.3], turn: [30, 4], knee: [0, 0, 1], toes: -20 }], [0.36, { at: [0.12, 0.34, 1.3], turn: [40, 6], knee: [0, 0, 1], toes: 0 }], [0.48, { at: [0.14, 0.13, 1.72], turn: [35, 8], knee: [0.2, 0, 1], toes: 0 }], [0.7, { at: [0.17, 0.2, 1.84], turn: [95, 14], knee: [0.6, -0.6, 0.5], toes: 0 }], [0.86, { at: [0.17, 0.42, 2.02], turn: [130, 18], knee: [0.6, -0.6, 0.3], toes: 0 }], [1.2, lies.leftFoot]);
  const right = track([0, { at: [-0.09, 0.45, -0.2], turn: [65, -4], knee: [0, 0, 1], toes: 0 }], [0.15, { at: [-0.09, 0.14, 0.62], turn: [30, -4], knee: [0, 0, 1], toes: -10 }], [0.38, { at: [-0.12, 0.17, 0.9], turn: [75, -8], knee: [-0.1, -0.2, 1], toes: 0 }], [0.62, { at: [-0.2, 0.24, 1.6], turn: [105, -20], knee: [-0.6, -0.5, 0.6], toes: 0 }], [0.86, { at: [-0.28, 0.32, 2.05], turn: [122, -32], knee: [-0.9, -0.4, 0.4], toes: 0 }], [1.25, lies.rightFoot]);
  const hand = (m) => track([0, { at: [m * 0.3, 1.1, 0.25], fingers: [0, 0.2, 1], palm: [-m, -0.3, 0], elbow: [m, -0.6, -0.4], fist: 5 }], [0.3, { at: [m * 0.38, 1.1, 1.75], fingers: [m * 0.2, 0.4, 0.9], palm: [0, -0.9, 0.4], elbow: [m, 0, -0.4], fist: 0 }], [0.66, { at: [m * 0.3, 0.1, 2.85], fingers: [m * 0.2, 0.1, 1], palm: [0, -1, 0], elbow: [m, 0.4, -0.4], fist: 0 }], [0.95, { at: [m * 0.36, 0.09, 3.35], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.4], fist: 5 }], [1.2, { at: [m * 0.36, 0.09, 3.45], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.4], fist: 5 }]);
  const [ofLeft, ofRight] = [hand(1), hand(-1)];
  const [covers, settles] = [keys([1.3, [0]], [1.85, [1]]), keys([0.95, [0]], [1.5, [1]])];
  make("scared-trip", { part: "whole", seconds, travel, next: "lie-scared", blend: 0.12, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [pitch, bend, nod] = moves(time);
    const falls = { place: above(place(time)), hips: [pitch, 0, 0], spine: [bend * 0.5, 0, 0], chest: [bend * 0.5, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0] };
    const pose = { ...mixed(falls, lies, settles(time)[0]), leftFoot: left(time), rightFoot: right(time) };
    return onGround({ ...pose, ...thenCovers(pose, (m) => (m > 0 ? ofLeft : ofRight)(time), covers(time)[0]) });
  }));
}
{
  // In a hurry, unlike somebody who was knocked out, but the same way up.
  const seconds = 1.9;
  const clock = keys([0, [0.4]], [0.5, [1.3]], [0.75, [2.35]], [1.3, [3.3]], [seconds, [4]]);
  const eyes = keys([0, [0]], [0.7, [0]], [0.95, [40]], [1.2, [40]], [1.6, [0]]);
  make("trip-get-up", { part: "whole", seconds, next: "idle", blend: 0.3, gun: NO_GUN }, (time) => looks(animations["wake-up-front"].poseAt(clock(time)[0]), [0, eyes(time)[0]]));
}

// -- With the arms -----------------------------------------------------------

const TORSO = { part: "torso", blend: 0.3, gun: NO_GUN };
{
  // Both arms up and across each other, and a hand beside the mouth to shout in between.
  const seconds = 3;
  const high = (m, out) => ({ at: [m * (0.2 + out * 0.2), 1.8, 0.1], fingers: [m * (out * 0.6 - 0.25), 1, 0], palm: [0, 0, 1], elbow: [m, 0, 0.1], fist: "open" });
  const shouts = (m) => ({ at: [m * 0.15, 1.44, 0.2], fingers: [-m * 0.1, 0.8, 0.5], palm: [-m, 0, 0.1], elbow: [m, -0.8, 0], fist: "flat" });
  const calls = keys([0, [0]], [1.8, [0]], [2.05, [1]], [2.6, [1]], [2.9, [0]], [seconds, [0]]);
  make("call-for-help", { ...TORSO, seconds, repeats: true }, (time) => {
    const swings = Math.cos((time / 0.6) * 2 * Math.PI);
    const [t] = calls(time);
    return { spine: [t * 5, 0, 0], chest: [t * 7 - 4 * (1 - t), swings * 3 * (1 - t), 0], neck: [-3, 0, 0], head: [-4 - t * 6, 0, 0], ...hands((m) => handOver(high(m, swings * 0.5 + 0.5), shouts(m), t)) };
  });
}
{
  // Palms out and the head goes from side to side. Both come closer when it ducks away.
  const seconds = 2.4;
  const ducks = keys([0, [0]], [1.5, [0]], [1.7, [1]], [2, [1]], [seconds, [0]]);
  make("plead", { ...TORSO, seconds, repeats: true, blend: 0.2 }, (time) => {
    const no = wave(time / 0.6);
    const [t] = ducks(time);
    const palm = (m) => ({ at: [m * 0.2 + no * 0.035, 1.27 + t * 0.17, 0.36 - t * 0.13], fingers: [-m * 0.05 + no * 0.15, 1, 0.12], palm: [0, 0, 1], elbow: [m, -1, 0], fist: "open" });
    return { spine: [-4 + t * 8, 0, 0], chest: [-5 + t * 12, 0, 0], neck: [4 + t * 6, no * 8 * (1 - t), 0], head: [4 + t * 8, no * 14 * (1 - t) + t * 24, 0], leftShoulder: [0, 0, 7], rightShoulder: [0, 0, -7], ...hands(palm) };
  });
}
{
  // Points twice with the right arm, looks back at whoever listens, and points again while the other hand waves them on.
  const seconds = 2.8;
  const out = { at: [-0.27, 1.45, 0.4], fingers: [-0.22, 0.12, 1], palm: [0.5, -0.8, 0], elbow: [-0.8, -1, 0], fist: "point" };
  const back = { ...out, at: [-0.26, 1.4, 0.2] };
  const right = track([0, LOOSE.rightHand], [0.3, out], [0.5, back], [0.68, out], [1.7, out], [1.85, back], [2.02, out], [2.35, out], [seconds, LOOSE.rightHand]);
  const near = { at: [0.2, 1.2, 0.24], fingers: [-0.2, 0.6, 0.6], palm: [-0.6, 0.2, -0.7], elbow: [1, -0.8, 0], fist: 10 };
  const away = { ...near, at: [0.32, 1.24, 0.3], fingers: [0.4, 0.3, 0.8] };
  const left = track([0, LOOSE.leftHand], [0.8, LOOSE.leftHand], [1.05, away], [1.25, near], [1.45, away], [1.65, near], [1.9, away], [2.2, near], [seconds, LOOSE.leftHand]);
  const moves = keys([0, [0, 0, 0]], [0.3, [6, 12, -14]], [0.75, [6, 12, -14]], [1, [3, 8, 46]], [1.6, [3, 8, 46]], [1.9, [7, 14, -16]], [2.35, [7, 14, -16]], [seconds, [0, 0, 0]]);
  make("point-there", { ...TORSO, seconds, blend: 0.15 }, (time) => {
    const [lean, twist, look] = moves(time);
    return { spine: [lean * 0.5, twist * 0.4, 0], chest: [lean * 0.5, twist * 0.6, 0], neck: [0, look * 0.4, 0], head: [-2, look * 0.6, 0], leftHand: left(time), rightHand: right(time) };
  });
}
make("carry-bags", { ...TORSO, seconds: 3, repeats: true }, (time) => {
  // The weight pulls the shoulders down, and the bags swing a little.
  const sway = wave(time / 1.5) * 0.02;
  return { spine: [2, 0, 0], chest: [2, 0, wave(time / 3) * 1.2], neck: [-2, 0, 0], head: [-2, 0, 0], leftShoulder: [0, 0, -7], rightShoulder: [0, 0, 7], ...hands((m) => ({ at: [m * 0.29, 0.905, sway], fingers: [0, -1, 0.05], palm: [-m, 0, 0], elbow: [m * 0.5, 0, -1], fist: 70 })) };
});
/** The left arm is around the bag, and the right hand under it. */
const HUGS = {
  spine: [-3, 0, 0], chest: [-4, 0, 0], neck: [3, 0, 0], head: [2, 0, 0],
  leftHand: { at: [0.06, 1.24, 0.36], fingers: [-1, 0.05, 0.05], palm: [0, 0, -1], elbow: [1, -0.6, 0.2], fist: 15 }, rightHand: { at: [-0.14, 0.96, 0.1], fingers: [0.75, 0, 0.6], palm: [0, 1, 0], elbow: [-0.8, -1, -0.3], fist: 5 },
};
make("carry-groceries", { ...TORSO, seconds: 4, repeats: true }, (time) => {
  const breath = [0, wave(time / 4) * 0.004, 0];
  return { ...HUGS, leftHand: { ...HUGS.leftHand, at: add(HUGS.leftHand.at, breath) }, rightHand: { ...HUGS.rightHand, at: add(HUGS.rightHand.at, breath) } };
});
{
  // A start at 0.15 seconds, and the arms fly open. The bag hits the ground at 0.55, and it stares at whatever scared it with the hands at the mouth before it looks at the mess.
  const seconds = 3;
  const home = { ...STAND, ...HUGS };
  const place = keys([0, [0, 0.84, 0]], [0.1, [0, 0.8, 0.01]], [0.24, [0, 0.87, -0.05]], [0.42, [0, 0.77, -0.13]], [0.7, [0, 0.79, -0.12]], [1.7, [0, 0.8, -0.12]], [2.3, [0, 0.8, -0.1]], [seconds, [0, 0.84, 0]]);
  // Hips, back, nod and look.
  const moves = keys([0, [0, -7, 5, 0]], [0.1, [4, 2, 6, 0]], [0.24, [-6, -14, -8, 0]], [0.42, [4, 2, -8, 0]], [0.6, [5, 8, -6, 0]], [1.5, [4, 8, -6, 4]], [1.8, [8, 14, 26, 0]], [2.3, [8, 14, 28, 0]], [2.5, [3, 6, -4, 30]], [2.75, [2, 4, -4, 30]], [seconds, [0, 1, 0, 0]]);
  const flies = (m) => ({ at: [m * 0.42, 1.44, 0.24], fingers: [m * 0.5, 0.75, 0.4], palm: [0, 0, 1], elbow: [m, -0.6, -0.2], fist: "open" });
  const mouth = (m) => ({ at: [m * 0.09, 1.42, 0.2], fingers: [-m * 0.25, 1, -0.1], palm: [-m * 0.3, 0, -1], elbow: [m * 0.6, -1, 0.1], fist: 8 });
  const sorry = (m) => ({ at: [m * 0.32, 1.1, 0.26], fingers: [m * 0.3, 0, 1], palm: [0, 1, 0.1], elbow: [m * 0.7, -1, -0.4], fist: "open" });
  const hand = (m) => track([0, HUGS[m > 0 ? "leftHand" : "rightHand"]], [0.12, HUGS[m > 0 ? "leftHand" : "rightHand"]], [0.3, flies(m)], [0.5, flies(m)], [0.82, mouth(m)], [1.6, mouth(m)], [1.95, sorry(m)], [2.4, sorry(m)], [seconds, LOOSE[m > 0 ? "leftHand" : "rightHand"]]);
  const [ofLeft, ofRight] = [hand(1), hand(-1)];
  const back = { ...step(-0.16, -0.27, 0, 0, -14), knee: [0, 0, 1], toes: 0 };
  const right = track([0, RIGHT], [0.16, RIGHT], [0.28, { ...RIGHT, at: [-0.15, 0.17, -0.16], turn: [10, -10] }], [0.4, back], [2.5, back], [2.65, { ...RIGHT, at: [-0.15, 0.15, -0.16], turn: [8, -10] }], [2.82, RIGHT]);
  make("drop-groceries", { part: "whole", seconds, next: "idle", blend: 0.08, gun: NO_GUN }, (time) => {
    const [pitch, bend, nod, look] = moves(time);
    const t = keys([0, [0]], [0.3, [1]], [1.6, [1]], [2.2, [0]])(time)[0];
    const pose = looks({ ...home, place: above(place(time)), hips: [pitch, 0, 0], spine: [bend * 0.45, 0, 0], chest: [bend * 0.55, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }, [nod, look]);
    return { ...shivers(pose, tremble(time) * t), leftFoot: LEFT, rightFoot: right(time), leftHand: ofLeft(time), rightHand: ofRight(time) };
  });
}
/** What lies around the bag, from left to right, and the seconds at which a hand has it and at which it is in the bag. The same as in src/preview/props.ts. */
const SPILLED = [{ at: [-0.3, 0.42], takes: 1.35, puts: 1.85 }, { at: [-0.16, 0.66], takes: 2.35, puts: 2.8 }, { at: [-0.36, 0.6], takes: 3.55, puts: 4.05 }];
{
  // Down on a knee, the bag upright at 0.9 seconds, and one thing after the other into it. In between it looks whether anybody comes.
  const seconds = 6;
  const low = { place: above([0, 0.4, 0.02]), hips: [32, 0, 0], spine: [18, 0, 0], chest: [16, 0, 0], neck: [0, 0, 0], head: [6, 0, 0] };
  const kneelLeft = { ...step(0.2, 0.24, 0, 0, 14), knee: [0.5, 0.2, 1], toes: 0 };
  const kneelRight = { at: [-0.15, 0.17, -0.34], turn: [66, -8], knee: [-0.35, -0.4, 1], toes: -50 };
  const left = track([0, LEFT], [0.1, LEFT], [0.28, { ...LEFT, at: [0.17, 0.16, 0.1], turn: [-4, 10], knee: [0.2, 0.1, 1] }], [0.45, kneelLeft], [5.15, kneelLeft], [5.4, { ...LEFT, at: [0.17, 0.15, 0.1], turn: [4, 10], knee: [0.2, 0.1, 1] }], [5.6, LEFT]);
  const right = track([0, RIGHT], [0.3, RIGHT], [0.55, { ...RIGHT, at: [-0.14, 0.16, -0.24], turn: [34, -7], knee: [-0.15, 0, 1], toes: -26 }], [0.8, kneelRight], [4.75, kneelRight], [5.1, { ...RIGHT, at: [-0.14, 0.15, -0.2], turn: [34, -7], knee: [-0.15, 0, 1], toes: -26 }], [5.35, RIGHT]);
  const down = keys([0, [0]], [0.8, [1]], [4.6, [1]], [5.4, [0]], [seconds, [0]]);
  const hugs = keys([4.7, [0]], [5.4, [1]]);
  // How far it bends down to reach for something, and its nod and look.
  const reaches = keys([0, [0]], [0.75, [0.8]], [1, [0.4]], ...SPILLED.flatMap(({ takes, puts }) => [[takes, [1]], [puts, [0.25]]]), [4.35, [0.7]], [4.8, [0]]);
  const eyes = keys([0, [10, 0]], [0.8, [16, 0]], [1.35, [14, -16]], [1.85, [16, 6]], [2.35, [14, -10]], [2.8, [10, 4]], [2.95, [-22, 48]], [3.25, [-22, 48]], [3.55, [14, -18]], [4.05, [14, 6]], [4.5, [12, 0]], [5.1, [-6, -34]], [5.45, [-4, -34]], [seconds, [5, 0]]);
  const rim = { at: [0.15, 0.27, 0.46], fingers: [-0.5, -0.6, 0.5], palm: [-0.9, 0.1, 0], elbow: [1, 0.2, -0.4], fist: 30 };
  const over = { at: [-0.06, 0.42, 0.42], fingers: [0.4, -0.75, 0.5], palm: [0.2, -0.7, -0.6], elbow: [-1, 0.4, -0.2], fist: 40 };
  const into = { ...over, at: [-0.02, 0.33, 0.44] };
  const on = ([x, z]) => ({ at: [x + 0.02, 0.13, z - 0.075], fingers: [-0.1, -0.55, 0.8], palm: [0.15, -0.8, -0.5], elbow: [-1, 0.4, -0.3], fist: 45 });
  const rightAt = track([0, over], [0.6, over], [0.75, { ...over, at: [-0.16, 0.2, 0.42] }], [0.95, { ...over, at: [-0.13, 0.3, 0.42] }], ...SPILLED.flatMap(({ at, takes, puts }) => [[takes - 0.06, on(at)], [takes + 0.04, on(at)], [puts - 0.1, over], [puts, into], [puts + 0.12, over]]), [4.4, { at: [-0.12, 0.1, 0.44], fingers: [0.7, 0, 0.7], palm: [0, 1, 0], elbow: [-1, 0.2, -0.4], fist: 5 }], [4.7, { at: [-0.12, 0.1, 0.44], fingers: [0.7, 0, 0.7], palm: [0, 1, 0], elbow: [-1, 0.2, -0.4], fist: 5 }]);
  const leftAt = track([0, rim], [0.7, { ...rim, at: [0.16, 0.2, 0.44] }], [0.95, rim], [4.2, rim], [4.5, { ...rim, at: [0.14, 0.27, 0.52], fingers: [-1, 0, 0.2], palm: [0, 0, -1] }]);
  const comes = keys([0.15, [0]], [0.7, [1]]);
  make("pick-up-groceries", { part: "whole", seconds, next: "idle", blend: 0.3, gun: NO_GUN }, (time) => {
    const [t] = down(time);
    const [r] = reaches(time);
    const [nod, look] = eyes(time);
    const [h] = hugs(time);
    const base = mixed(mixed(STAND, { ...STAND, ...HUGS }, h), low, t);
    const pose = looks({ ...base, place: add(base.place, [0, -0.03 * r * t, 0.05 * r * t]), hips: add(base.hips, [18 * r * t, 0, 0]), spine: add(base.spine, [8 * r * t, 0, 0]), chest: add(base.chest, [8 * r * t, 0, 0]) }, [nod - 10 * r * t, look]);
    const grabs = (name, at) => handOver(handOver(carried(pose, LOOSE[name]), world(at), comes(time)[0]), carried(pose, HUGS[name]), h);
    return onGround({ ...pose, leftFoot: left(time), rightFoot: right(time), leftHand: grabs("leftHand", leftAt(time)), rightHand: grabs("rightHand", rightAt(time)) });
  });
}
{
  // The dog pulls at 1.6 and 3.4 seconds, and the arm and the shoulder give way to it.
  const seconds = 5;
  const pulls = keys([0, [0]], [1.5, [0]], [1.65, [1]], [2, [0.7]], [2.5, [0]], [3.3, [0]], [3.45, [0.8]], [3.9, [0]], [seconds, [0]]);
  const holds = { at: [-0.26, 1.03, 0.2], fingers: [0.1, -0.35, 1], palm: [1, 0, 0.1], elbow: [-0.6, -0.4, -1], fist: 70 };
  make("hold-leash", { ...TORSO, seconds, repeats: true }, (time) => {
    const [t] = pulls(time);
    return { spine: [t * 3, t * 5, 0], chest: [t * 4, t * 9, 0], neck: [4, -t * 6, 0], head: [6, -6 - t * 6, 0], leftHand: { ...LOOSE.leftHand, at: add(LOOSE.leftHand.at, [t * 0.05, t * 0.02, wave((time * 2) / seconds) * 0.03]) }, rightHand: { ...holds, at: add(holds.at, [0, t * 0.05, t * 0.17]) } };
  });
}

// -- In pain -----------------------------------------------------------------

{
  /** Quick short steps of somebody bent over, with every second one weaker. */
  const look = { ...steps.walk, seconds: 0.78, speed: 1.9, stance: 0.55, front: 0.36, wide: 0.12, hips: -0.09, bob: 0.022, sway: 0.03, tilt: 10, lean: 30, twist: 4 };
  const walk = gait(look);
  const clutches = {
    stomach: (m) => ({ at: [m * 0.02 + 0.02, 1.08 - m * 0.035, 0.2], fingers: [-m, -0.1, 0.05], palm: [0, 0, -1], elbow: [m, -0.4, 0.1], fist: 25 }),
    chest: (m) => (m > 0 ? { at: [0.04, 1.31, 0.19], fingers: [-0.9, 0.35, 0], palm: [0, 0, -1], elbow: [1, -0.5, 0.1], fist: 30 } : { at: [-0.03, 1.22, 0.21], fingers: [0.9, 0.35, 0], palm: [0, 0, -1], elbow: [-1, -0.5, 0.1], fist: 30 }),
  };
  for (const [where, hand] of Object.entries(clutches)) {
    const bent = where === "stomach" ? 7 : -3;
    // Two strides, so that a wave of pain goes through every other one.
    make(`pain-walk-${where}`, { part: "whole", seconds: look.seconds * 2, repeats: true, travel: [0, look.speed * look.seconds * 2], blend: 0.3, gun: NO_GUN }, (time) => {
      const t = time / look.seconds;
      const pose = walk(time % look.seconds);
      const ache = Math.max(0, wave(t / 2)) ** 2;
      const limps = wave(t, 0.05) * 4;
      return { ...pose, hips: add(pose.hips, [0, 0, limps * 0.5]), spine: add(pose.spine, [bent * 0.5 + ache * 5, 0, limps]), chest: add(pose.chest, [bent * 0.5 + ache * 7, 0, limps]), neck: add(pose.neck, [ache * 5, 0, 0]), head: add(pose.head, [6 + ache * 8, 0, -limps]), leftShoulder: [0, 0, 6], rightShoulder: [0, 0, -6], ...hands(hand) };
    });
  }
}

// -- To somebody they like ---------------------------------------------------

make("nod", { ...TORSO, seconds: 1.4, blend: 0.2 }, (time) => {
  // The chin goes up a little first, then down slowly, and once more but less.
  const [nod] = keys([0, [0]], [0.25, [-8]], [0.55, [20]], [0.8, [2]], [1.02, [11]], [1.4, [0]])(time);
  return { chest: [nod * 0.15, 0, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0], ...LOOSE };
});
{
  // Low in front of the chest, so that only the one it is for sees it, with a short push and a nod.
  const seconds = 1.9;
  const up = { at: [-0.26, 1.33, 0.3], fingers: [0.3, 0.6, 1], palm: [1, 0, -0.35], elbow: [-0.7, -1, -0.3], fist: "thumb-up" };
  const pushed = { ...up, at: [-0.26, 1.4, 0.37] };
  const right = track([0, LOOSE.rightHand], [0.35, up], [0.5, pushed], [0.65, up], [1.4, up], [seconds, LOOSE.rightHand]);
  const nods = keys([0, [0, 0]], [0.4, [2, -4]], [0.65, [14, 0]], [0.9, [0, 0]], [1.4, [0, -2]], [seconds, [0, 0]]);
  make("thumbs-up", { ...TORSO, seconds, blend: 0.15 }, (time) => {
    const [nod, twist] = nods(time);
    return { spine: [1, twist * 0.4, 0], chest: [1, twist * 0.6, 0], neck: [nod * 0.4, 0, 0], head: [nod * 0.6, 0, 0], leftHand: LOOSE.leftHand, rightHand: right(time) };
  });
}
