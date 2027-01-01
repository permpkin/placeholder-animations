// Into a closet, into a dumpster and under a table, and staying there. And a door that turns out to be locked.
// Left, right, front and back say where the hiding place is, as seen by whoever goes there. The page with the animations has the same ones.
import { gait, steps } from "./basics.mjs";
import { above, add, keys, make, mirrored, mix, step, track, travelling, wave, world } from "./rig.mjs";
import { walks } from "./rushes.mjs";
import { carried, gunUntil, handOver, leading, LOOSE, trunk } from "./together.mjs";

const SIDES = [["left", 1], ["right", -1]];
const NO_GUN = [[0, "side"]];
/** A foot of a body that stands at a place, turned to the left by some degrees. `m` says which one, and `ahead` how far in front of that body it is. */
function under([x, z], degrees, m, ahead = -0.05, wide = 0.13) {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
  return { ...step(x + m * wide * cos + ahead * sin, z - m * wide * sin + ahead * cos, 0, 0, degrees + m * 6), knee: [sin, 0, cos], toes: 0 };
}
/** Close to the body, because there is no room for elbows. */
const TUCKED = Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, { at: [m * 0.12, 1.22, 0.2], fingers: [-m * 0.35, 0.9, 0.1], palm: [0, 0.1, 1], elbow: [m * 0.4, -1, 0], fist: 18 }]));
/** A hand that goes along with the chest, for bodies that also turn or bend. */
const chestHand = (pose, hand) => ({ ...carried(pose, hand), fist: hand.fist });
/** A foot from beside a body that looks ahead to one that looks to the left, somewhere else. */
const turnedAround = ({ at: [x, y, z], turn: [pitch, yaw], knee: [kx, ky, kz] }, [toX, toZ]) => ({ at: [toX + z, y, toZ - x], turn: [pitch, yaw + 90], knee: [kz, ky, -kx] });
/** Makes it for a place on the left, and mirrored for one on the right. The poses are in the world, and `end` is where they lead. */
const forBoth = (name, facts, poseAt) => {
  const { seconds, end, turn, next, ...rest } = facts;
  for (const [side, m] of SIDES) {
    const [by, at] = leading(seconds, [end[0], end[1], 0], turn, poseAt);
    make(`${name}-${side}`, { part: "whole", seconds, blend: 0.25, gun: NO_GUN, ...rest, next, travel: [m * by.travel[0], by.travel[1], by.travel[2]], turn: m * by.turn }, m > 0 ? at : (time) => mirrored(at(time)));
  }
};

{
  // Stands still in the dark with the hands on the door, and leans to the gap now and then to look out.
  const seconds = 6;
  const looks = keys([0, [0, 0]], [1.2, [0, 0]], [1.7, [1, 8]], [3.2, [1, -8]], [3.8, [0, 0]], [seconds, [0, 0]]);
  make("closet-hide", { part: "whole", seconds, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
    const [t, look] = looks(time);
    const breath = wave(time / 2);
    const pose = { ...trunk([2 + 3 * t, 2 + breath * 0.8, 4 - 4 * t, look, -4 * t]), place: above([-0.02 * t, 0.82, 0.01 * t]), leftFoot: under([0, 0], 0, 1), rightFoot: under([0, 0], 0, -1), leftShoulder: [0, 0, 7], rightShoulder: [0, 0, -7] };
    return { ...pose, ...TUCKED };
  });
}
{
  // The closet is on the left with its hinges ahead. Pulls the door open, slips in backwards, and pulls it shut.
  const seconds = 3.6;
  const IN = [0.9, 0.55];
  const at = keys([0, [0, 0]], [0.5, [0.05, 0]], [1.15, [-0.02, -0.02]], [1.7, [0.3, 0.3]], [2.3, [0.82, 0.54]], [2.6, IN]);
  const turns = keys([0, [0]], [0.5, [28]], [1.15, [20]], [1.6, [-20]], [2.4, [-90]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.5, [4, 4, 4, 34, 0]], [1.1, [-3, 2, 4, 30, 0]], [1.6, [6, 6, 4, -44, 0]], [2.2, [8, 8, 10, 24, 0]], [2.7, [9, 8, 0, 10, 0]], [3.1, [2, 3, 2, 0, 0]], [seconds, [2, 2, 4, 0, 0]]);
  const down = keys([0, [0.84]], [1.6, [0.8]], [2.2, [0.78]], [3, [0.82]], [seconds, [0.82]]);
  const left = walks([0, 1.2, under([0, 0], 0, 1)], [1.5, 1.9, under([0.42, 0.42], -40, 1)], [2.2, seconds, under(IN, -90, 1)]);
  const right = walks([0, 0.85, under([0, 0], 0, -1)], [1.05, 1.55, under([-0.04, 0.02], 10, -1)], [1.9, 2.3, under([0.6, 0.45], -65, -1)], [2.55, seconds, under(IN, -90, -1)]);
  const knob = (x, z) => world({ at: [x, 1.05, z], fingers: [0.9, 0.1, 0.3], palm: [0.3, 0, 1], elbow: [-0.2, -1, -0.6], fist: 50 });
  const opens = track([0.45, knob(0.44, 0.24)], [0.65, knob(0.44, 0.24)], [0.85, knob(0.24, 0.28)], [1.15, knob(-0.1, 0.62)], [1.4, knob(-0.12, 0.72)]);
  const shuts = track([2.3, knob(0.2, 0.55)], [2.6, knob(0.3, 0.42)], [2.95, knob(0.58, 0.32)], [3.1, knob(0.6, 0.3)]);
  const [takes, pulls, tucks] = [keys([0.1, [0]], [0.45, [1]], [1.25, [1]], [1.55, [0]]), keys([2.05, [0]], [2.35, [1]], [3.05, [1]], [3.4, [0]]), keys([1.5, [0]], [2, [1]])];
  forBoth("hide-in-closet", { seconds, end: IN, turn: -90, next: "closet-hide" }, (time) => {
    const [[x, z], [facing], [y], [tucked]] = [at(time), turns(time), down(time), tucks(time)];
    const pose = { ...trunk(moves(time)), facing, place: above([x, y, z]), leftFoot: left(time), rightFoot: right(time), leftShoulder: [0, 0, 7 * tucked], rightShoulder: [0, 0, -7 * tucked] };
    const own = (hand) => chestHand(pose, handOver(LOOSE[hand], TUCKED[hand], tucked));
    pose.leftHand = handOver(own("leftHand"), opens(time), takes(time)[0]);
    pose.rightHand = handOver(own("rightHand"), shuts(time), pulls(time)[0]);
    return pose;
  });
}

// -- Dumpster ----------------------------------------------------------------

/** Small, on the heels, with a hand above the head. Whoever sits in a bin doesn't touch more of it than needed. */
const SQUATS = {
  place: above([0, 0.33, -0.08]), hips: [18, 0, 0], spine: [18, 0, 0], chest: [16, 0, 0], neck: [2, 0, 0], head: [-6, 0, 0],
  leftFoot: { at: [0.14, 0.12, 0.08], turn: [8, 10], knee: [0.35, 0.3, 1], toes: 0 }, rightFoot: { at: [-0.14, 0.15, -0.06], turn: [28, -10], knee: [-0.35, 0.1, 1], toes: -20 },
};
const KNEES = Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, { at: [m * 0.13, 1.12, 0.3], fingers: [-m * 0.5, -0.1, 0.8], palm: [-m * 0.2, -0.9, 0], elbow: [m, -0.4, 0], fist: 25 }]));
/** Up against the lid. */
const LID = { at: [0.16, 1.78, 0.2], fingers: [0, 0.35, 0.9], palm: [0, 1, -0.3], elbow: [1, -0.3, 0.4], fist: "flat" };
make("dumpster-hide", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
  // Lifts the lid a little at 2 to 4 seconds, and once the nose has to be held.
  const [t, look] = keys([0, [0, 0]], [1.5, [0, 0]], [2, [1, 18]], [3, [1, -20]], [3.6, [0, 0]], [6, [0, 0]])(time);
  const [stinks] = keys([0, [0]], [4, [0]], [4.4, [1]], [5.3, [1]], [5.7, [0]], [6, [0]])(time);
  const pose = { ...SQUATS, place: add(SQUATS.place, [0, 0.07 * t + wave(time / 2) * 0.004, 0]), neck: [2 - 8 * t, look * 0.4, 0], head: [-6 - 8 * t + 10 * stinks, look * 0.6, 0] };
  const nose = { at: [-0.07, 1.5, 0.2], fingers: [0.35, 0.9, -0.1], palm: [0.3, 0, -1], elbow: [-0.7, -1, 0.2], fist: "pinch" };
  return { ...pose, leftHand: chestHand(pose, handOver(KNEES.leftHand, LID, t)), rightHand: chestHand(pose, handOver(KNEES.rightHand, nose, stinks)) };
});
{
  // Its rim is 1.05 m high and 0.5 m to the left. Turns there, throws the lid open, swings over on both hands, and shuts it from inside.
  const [seconds, RIM, FACE] = [4.2, 1.05, 0.5];
  const IN = [1.05, 0];
  const turns = keys([0.05, [0]], [0.55, [90]]);
  // How far it is towards the dumpster, how high, and to its own right.
  const place = keys([0, [0, 0.84, 0]], [0.55, [0, 0.82, 0]], [0.95, [0.02, 0.84, 0]], [1.3, [-0.02, 0.66, 0]], [1.65, [0.22, 1.28, 0]], [1.95, [0.52, 1.42, 0]], [2.3, [0.86, 1.02, 0]], [2.55, [0.99, 0.62, 0]], [2.9, [0.97, 0.4, 0]], [3.1, [0.97, 0.42, 0]], [seconds, [0.97, 0.33, 0]]);
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.55, [10, 6, 2, 0, 0]], [0.95, [2, -2, -10, 0, 0]], [1.3, [26, 12, -10, 0, 0]], [1.65, [44, 16, -26, 0, -14]], [1.95, [40, 18, -16, 0, -22]], [2.3, [16, 14, 4, 0, -6]], [2.6, [24, 16, 4, 0, 0]], [3, [16, 12, -24, 0, 0]], [3.6, [18, 16, -8, 0, 0]], [seconds, [18, 17, -4, 0, 0]]);
  const rim = (m) => world({ at: [FACE - 0.02, RIM + 0.06, -m * 0.3], fingers: [1, -0.1, m * 0.1], palm: [0, -1, 0], elbow: [-0.5, 0.2, -m], fist: 30 });
  const lifts = (m) => track([0.4, world({ ...rim(m) })], [0.6, rim(m)], [0.95, { ...rim(m), at: [0.52, 1.72, -m * 0.24], fingers: [0.7, 0.7, 0], palm: [0.7, 0.5, 0], elbow: [-0.3, -1, -m * 0.5] }], [1.25, rim(m)], [2, rim(m)]);
  const [liftLeft, liftRight] = [lifts(1), lifts(-1)];
  const [takes, shuts] = [keys([0.2, [0]], [0.5, [1]], [1.95, [1]], [2.3, [0]]), keys([2.65, [0]], [2.95, [1]], [3.5, [1]], [3.9, [0]])];
  const air = (x, y, z, pitch, side) => ({ at: [x, y, z], turn: [pitch, 90 + side], knee: [0.6, 0.8, 0], toes: 0 });
  const ends = (foot) => ({ ...turnedAround(foot, IN), toes: foot.toes });
  const starts = (m) => [[0, under([0, 0], 0, m)], [m > 0 ? 0.3 : 0.08, under([0, 0], 0, m)], [m > 0 ? 0.42 : 0.2, { ...under([0, 0], 45, m), at: add(under([0, 0], 45, m).at, [0, 0.05, 0]) }], [m > 0 ? 0.55 : 0.33, under([0, 0], 90, m)], [1.38, under([0, 0], 90, m)]];
  // Both legs go over on the right, one after the other.
  const left = track(...starts(1), [1.68, air(0.05, 0.85, 0.12, 55, 0)], [1.95, air(0.42, 1.3, 0.2, 20, 0)], [2.15, air(0.8, 1.05, 0.05, 0, 0)], [2.45, { ...ends(SQUATS.leftFoot), at: add(ends(SQUATS.leftFoot).at, [0, 0.03, 0]) }], [2.6, ends(SQUATS.leftFoot)]);
  const right = track(...starts(-1), [1.6, air(0.2, 0.95, 0.32, 30, 0)], [1.82, air(0.56, 1.28, 0.32, 10, 0)], [2.05, air(0.88, 0.9, 0.24, 0, 0)], [2.4, { ...ends(SQUATS.rightFoot), at: add(ends(SQUATS.rightFoot).at, [0, 0.03, 0]) }], [2.55, ends(SQUATS.rightFoot)]);
  const settles = keys([2.4, [0]], [3, [1]]);
  forBoth("hide-in-dumpster", { seconds, end: IN, turn: 90, next: "dumpster-hide" }, (time) => {
    const [[facing], [x, y, z], [t]] = [turns(time), place(time), settles(time)];
    const pose = { ...trunk(moves(time)), facing, place: above([x, y, z]), leftFoot: left(time), rightFoot: right(time) };
    const own = (hand) => chestHand(pose, handOver(LOOSE[hand], KNEES[hand], t));
    pose.leftHand = handOver(handOver(own("leftHand"), liftLeft(time), takes(time)[0]), chestHand(pose, LID), shuts(time)[0]);
    pose.rightHand = handOver(own("rightHand"), liftRight(time), takes(time)[0]);
    return pose;
  });
}

// -- Table -------------------------------------------------------------------

/** On the knees under a table whose top is 0.7 m above the ground: the back is flat, and the head between the arms. */
const FOLDED = { place: above([0, 0.43, -0.32]), hips: [94, 0, 0], spine: [6, 0, 0], chest: [2, 0, 0], neck: [-18, 0, 0], head: [-26, 0, 0] };
const FOURS = { place: above([0, 0.45, -0.26]), hips: [82, 0, 0], spine: [2, 0, 0], chest: [2, 0, 0], neck: [-12, 0, 0], head: [-18, 0, 0] };
const kneels = (m) => ({ at: [m * 0.13, 0.11, -0.66], turn: [100, m * 6], knee: [m * 0.15, -1, 0.5], toes: -30 });
const flat = (m) => world({ at: [m * 0.2, 0.09, 0.3], fingers: [-m * 0.15, 0, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.6], fist: 5 });
const PARTS = ["place", "hips", "spine", "chest", "neck", "head"];
make("table-hide", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
  const [look, low] = keys([0, [0, 0]], [0.8, [0, 0]], [1.4, [36, 4]], [2.4, [36, 4]], [3.2, [-36, 4]], [4.2, [-36, 4]], [4.7, [0, 18]], [5.4, [0, 18]], [6, [0, 0]])(time);
  return { ...FOLDED, spine: add(FOLDED.spine, [wave(time / 2) * 1, 0, 0]), chest: add(FOLDED.chest, [0, look * 0.08, 0]), neck: add(FOLDED.neck, [low, look * 0.35, 0]), head: add(FOLDED.head, [low, look * 0.5, 0]), leftFoot: kneels(1), rightFoot: kneels(-1), leftHand: flat(1), rightHand: flat(-1) };
});
for (const [name, way] of [["left", [1.1, 0]], ["right", [-1.1, 0]], ["front", [0, 1.35]], ["back", [0, -1.15]]]) {
  // Down on hands and knees beside it, four moves with each of them, and small.
  const seconds = 3.4;
  const [down, goes, there] = [0.8, 0.85, 2.8];
  const travel = way;
  const drops = keys([0, [0]], [down, [1]]);
  const folds = keys([there - 0.1, [0]], [seconds, [1]]);
  const moves = keys([goes, [0]], [there, [1]]);
  const STANDS = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
  const squat = keys([0, [0, 0]], [0.4, [1, 0.35]], [down, [0, 0]]);
  /** A hand or knee that goes there in four moves, beginning a little later than others. */
  const creeps = (shift, from) => {
    const each = (there - goes) / 4;
    const hops = keys([0, [0, 0]], ...[0, 1, 2, 3].flatMap((i) => {
      const at = goes + (i + shift) * each;
      return [[at, [i / 4, 0]], [at + each * 0.22, [(i + 0.5) / 4, 0.05]], [at + each * 0.44, [(i + 1) / 4, 0]]];
    }));
    return (time) => {
      const [share, lift] = hops(time);
      return { ...from, at: add(from.at, [way[0] * share, lift, way[1] * share]) };
    };
  };
  const [knee, hand] = [{ left: creeps(0, kneels(1)), right: creeps(0.5, kneels(-1)) }, { left: creeps(0.5, flat(1)), right: creeps(0, flat(-1)) }];
  make(`hide-under-table-${name}`, { part: "whole", seconds, next: "table-hide", travel, blend: 0.25, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [[t], [fold], [share], [bends, leans]] = [drops(time), folds(time), moves(time), squat(time)];
    const pose = Object.fromEntries(PARTS.map((part) => [part, mix(mix(STANDS[part], FOURS[part], t), FOLDED[part], fold)]));
    // Bends the knees on the way down instead of tipping over.
    pose.place = add(pose.place, [way[0] * share, -0.08 * bends, way[1] * share]);
    pose.spine = add(pose.spine, [leans * 30, 0, 0]);
    // Looks where it goes.
    const turned = Math.sign(way[0]) * 40 * (1 - fold) * t;
    pose.neck = add(pose.neck, [way[1] < 0 ? 14 * t * (1 - fold) : 0, turned * 0.4, 0]);
    pose.head = add(pose.head, [way[1] < 0 ? 24 * t * (1 - fold) : 0, turned * 0.6, 0]);
    for (const [side, m] of SIDES) {
      const falls = track([0, under([0, 0], 0, m)], [m > 0 ? 0.32 : 0.1, under([0, 0], 0, m)], [m > 0 ? 0.55 : 0.35, { at: [m * 0.13, 0.17, -0.36], turn: [62, m * 6], knee: [m * 0.2, -0.4, 1], toes: -45 }], [m > 0 ? 0.78 : 0.62, kneels(m)]);
      pose[`${side}Foot`] = time < down ? falls(time) : knee[side](time);
      const reaches = keys([0.15, [0]], [0.62, [1]])(time)[0];
      pose[`${side}Hand`] = reaches < 1 ? handOver(chestHand(pose, LOOSE[`${side}Hand`]), hand[side](time), reaches) : hand[side](time);
    }
    return pose;
  }));
}

// -- Locked ------------------------------------------------------------------

{
  // Three steps, a leap with the left shoulder ahead, and the door doesn't care. It hits at 1.05 seconds, 3 m ahead of the start. Staggers back and holds the shoulder.
  const [seconds, hits, DOOR] = [4.2, 1.05, 3];
  const travel = [0, 1.75];
  const start = gait(steps.run)(0);
  const close = DOOR - 0.33;
  const place = keys([0, add(start.place, [0, 0, 0])], [0.2, above([0, 0.77, 0.6])], [0.6, above([0, 0.73, 1.55])], [0.8, above([0, 0.9, 2.05])], [hits, above([0, 0.98, close])], [hits + 0.08, above([0, 0.97, close + 0.02])], [1.4, above([0.02, 0.72, 2.35])], [1.75, above([0.04, 0.7, 2.02])], [2.2, above([-0.02, 0.77, 1.8])], [2.6, above([0, 0.81, 1.75])], [seconds, above([0, 0.84, 1.75])]);
  const turns = keys([0, [0]], [0.6, [0]], [hits - 0.08, [-68]], [hits + 0.08, [-72]], [1.45, [-40]], [2.1, [0]]);
  const moves = keys([0, [6, 7, -6, 0, 0]], [0.6, [16, 9, -14, 0, 0]], [0.85, [4, 8, 4, 40, -4]], [hits, [0, 6, 14, 34, -14]], [hits + 0.08, [0, 2, 8, 20, 24]], [1.4, [-10, -4, 18, 10, 6]], [1.75, [16, 12, 8, 0, -4]], [2.3, [8, 10, 14, 16, 6]], [2.9, [4, 6, 10, 30, 8]], [3.3, [0, 2, -6, 0, 0]], [3.7, [0, 2, -4, 0, 5]], [seconds, [0, 1, 0, 0, 0]]);
  const flies = (x, y, z, pitch, yaw) => ({ at: [x, y, z], turn: [pitch, yaw], knee: [Math.sin((yaw * Math.PI) / 180), 0.2, Math.cos((yaw * Math.PI) / 180)], toes: 0 });
  const left = track([0, { ...start.leftFoot, knee: [0, 0, 1], toes: 0 }], [0.18, flies(0.08, 0.13, 0.3, 20, 4)], [0.36, flies(0.08, 0.42, 0.75, 60, 4)], [0.54, flies(0.08, 0.13, 1.68, -6, 4)], [0.62, flies(0.08, 0.1, 1.7, 0, 4)], [0.76, flies(0.08, 0.17, 1.74, 40, 0)], [hits, flies(0.05, 0.42, 2.42, 30, -60)], [1.22, flies(0.1, 0.24, 2.4, 6, -50)], [1.34, under([0.02, 2.28], -40, 1, 0)], [1.75, under([0.02, 2.28], -40, 1, 0)], [1.9, { ...under([0, 1.98], -10, 1), at: [0.14, 0.17, 1.98] }], [2.05, under([0, 1.75], 0, 1, -0.05)]);
  const right = track([0, { ...start.rightFoot, knee: [0, 0, 1], toes: 0 }], [0.15, flies(-0.08, 0.45, 0.35, 60, -4)], [0.28, flies(-0.08, 0.13, 0.98, -6, -4)], [0.36, flies(-0.08, 0.1, 1, 0, -4)], [0.48, flies(-0.08, 0.16, 1.03, 42, -4)], [0.7, flies(-0.1, 0.55, 1.75, 50, -10)], [hits, flies(-0.12, 0.6, 2.45, 20, -64)], [1.25, flies(-0.16, 0.2, 2.1, 0, -40)], [1.42, under([-0.02, 1.98], -30, -1, 0, 0.17)], [1.6, under([-0.02, 1.98], -30, -1, 0, 0.17)], [1.76, { ...under([0, 1.72], -10, -1), at: [-0.18, 0.17, 1.75] }], [1.92, under([0, 1.58], 0, -1, 0, 0.17)], [2.4, under([0, 1.58], 0, -1, 0, 0.17)], [2.55, { ...under([0, 1.66], 0, -1, 0), at: [-0.15, 0.14, 1.65] }], [2.7, under([0, 1.75], 0, -1, -0.05)]);
  const runs = (m, z) => ({ at: [m * 0.26, 1.14 + z * 0.3, z], fingers: [-m * 0.3, 0.3, 0.9], palm: [-m, 0, 0], elbow: [m * 0.5, -0.6, -1], fist: 55 });
  const ram = { at: [0.12, 1.12, 0.24], fingers: [-0.7, 0.3, 0.4], palm: [-0.2, -0.2, -1], elbow: [1, -0.5, 0.2], fist: 65 };
  const wide = (m) => ({ at: [m * 0.46, 1.24, 0.24], fingers: [m * 0.5, 0.4, 0.7], palm: [0, -0.8, 0.5], elbow: [m, -0.6, -0.4], fist: 8 });
  const sore = { at: [0.24, 1.06, 0.18], fingers: [-0.4, -0.5, 0.7], palm: [-0.9, 0, -0.3], elbow: [0.6, -0.8, -0.7], fist: 35 };
  const holds = { at: [0.1, 1.38, 0.18], fingers: [0.9, 0.25, -0.15], palm: [0.1, -0.1, -1], elbow: [-0.6, -0.8, 0.6], fist: 28 };
  const leftHand = track([0, runs(1, 0.24)], [0.3, runs(1, -0.05)], [0.6, runs(1, 0.24)], [0.85, ram], [hits + 0.08, ram], [1.4, wide(1)], [1.7, wide(1)], [2.1, sore], [3.4, sore], [seconds, LOOSE.leftHand]);
  const rightHand = track([0, runs(-1, -0.05)], [0.3, runs(-1, 0.24)], [0.6, runs(-1, -0.05)], [0.85, { ...ram, at: [-0.05, 1.1, 0.27], fingers: [0.8, 0.2, 0.2], elbow: [-1, -0.5, 0.2] }], [hits + 0.08, wide(-1)], [1.7, wide(-1)], [2.15, holds], [3.3, holds], [seconds - 0.2, LOOSE.rightHand]);
  const rubs = keys([2.2, [0]], [2.4, [1]], [3.1, [1]], [3.3, [0]]);
  make("run-jump-locked-door", { part: "whole", seconds, next: "idle", travel, blend: 0.15, gun: gunUntil(seconds) }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), facing: turns(time)[0], place: place(time), leftFoot: left(time), rightFoot: right(time), leftHand: leftHand(time), rightHand: rightHand(time) };
    pose.rightHand.at = add(pose.rightHand.at, [0, wave(time * 2) * 0.025 * rubs(time)[0], 0]);
    return pose;
  }));
}
