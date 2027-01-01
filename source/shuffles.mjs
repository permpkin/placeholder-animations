// Small steps on the spot, once the upper body can't turn any further. In each round both feet step once, and stand under the body again at its end.
// The simulation turns the body by `turn` in that time, or faster, and then these are played faster too.
import { CROUCHED } from "./basics.mjs";
import { add, animations, keys, make, rotated, wave } from "./rig.mjs";

/** The parts of a round in which the first foot and the other one are in the air. */
const STEPS = [[0, 0.48], [0.5, 0.98]];

/** `first` is the foot that steps first: 1 for the left one. `lift` is in metres, and `tips` how many degrees its heel comes up. */
function shuffle(name, { still, part, seconds, degrees, lift, tips, first, body }, m) {
  const turn = m * degrees;
  const foot = (stands, [from, to]) => {
    const gets = keys([from, [0]], [to, [1]]);
    const rises = keys([from, [0, 0]], [from + (to - from) * 0.4, [1, 1]], [from + (to - from) * 0.75, [0.6, 0.2]], [to, [0, 0]]);
    return (u) => {
      const [up, heel] = rises(u);
      const lifted = { ...stands, at: add(stands.at, [0, lift * up, 0]), turn: [stands.turn[0] + tips * heel, stands.turn[1] ?? 0] };
      // On the ground it stays where it is while the body turns over it.
      return rotated({ place: [0, 0, 0], leftFoot: lifted }, turn * (gets(u)[0] - u)).leftFoot;
    };
  };
  const base = still(0);
  const [left, right] = [foot(base.leftFoot, STEPS[first > 0 ? 0 : 1]), foot(base.rightFoot, STEPS[first > 0 ? 1 : 0])];
  make(`${name}-${m > 0 ? "left" : "right"}`, { part, seconds, repeats: true, turn, blend: 0.12 }, (time) => {
    const u = time / seconds;
    // To the side of the foot that stands: first away from the one that steps first, and then over it. And a dip or a push for each step.
    return { ...base, ...body(base, -first * wave(u), (1 - Math.cos(4 * Math.PI * u)) / 2), leftFoot: left(u), rightFoot: right(u) };
  });
}

/** Leans over the foot that stands, and the arms balance it a little. */
const upright = (sway, dip, tilt) => (base, side, push) => ({
  place: add(base.place, [side * sway, dip * push, 0]), hips: add(base.hips ?? [0, 0, 0], [tilt * push, 0, -side * 3]), spine: add(base.spine, [0, 0, side * 2]), chest: add(base.chest, [tilt * push, 0, side * 2]),
  leftUpperArm: add(base.leftUpperArm, [-side * 4, 0, push * 4]), rightUpperArm: add(base.rightUpperArm, [side * 4, 0, -push * 4]),
});
/** Pushes the hips a little off the ground and rocks from one elbow to the other. The hands follow with a small step each if they lie there. */
const flat = (steps) => (base, side, push) => {
  const hand = (thing, m) => (steps ? { ...thing, at: add(thing.at, [0, Math.max(0, side * m) * 0.035, 0]) } : thing);
  return {
    place: add(base.place, [side * 0.02, 0.025 * push, 0]), hips: add(base.hips, [0, 0, side * 5]), spine: add(base.spine, [0, 0, -side * 4]), chest: add(base.chest, [0, side * 4, -side * 2]),
    gun: hand(base.gun, 1), leftHand: hand(base.leftHand, -1),
  };
};

for (const m of [1, -1]) {
  shuffle("shuffle", { still: animations.idle.poseAt, part: "legs", seconds: 0.4, degrees: 48, lift: 0.07, tips: 16, first: m, body: upright(0.022, -0.022, 2) }, m);
  // The knee comes off the ground for it.
  shuffle("crouch-shuffle", { still: () => CROUCHED, part: "legs", seconds: 0.44, degrees: 40, lift: 0.06, tips: 6, first: m, body: upright(0.03, 0.035, 2) }, m);
  // The legs are behind, so they go the other way.
  for (const [name, still] of [["crawl-shuffle", "crawl-idle"], ["aim-prone-rifle-shuffle", "aim-prone-rifle"], ["aim-prone-pistol-shuffle", "aim-prone-pistol"]]) {
    shuffle(name, { still: animations[still].poseAt, part: "whole", seconds: 0.5, degrees: 30, lift: 0.07, tips: -8, first: -m, body: flat(still === "crawl-idle") }, m);
  }
}
