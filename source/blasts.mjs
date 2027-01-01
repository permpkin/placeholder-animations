// Under fire, and what grenades, gas and flames do to people.
import { BEHIND, CROUCHED, gripped, LOW, READY, under } from "./basics.mjs";
import { BENDS, BENT, hand, kneeling, sided, stands, upper, whole } from "./moments.mjs";
import { above, add, animations, keys, make, mix, rotated, track, world } from "./rig.mjs";
import { again, blended, gunUntil, leading, LOOSE, seenIn, treads, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];

// -- From cover --------------------------------------------------------------

/** Moments at which the gun kicks. The simulation shoots then. */
const SHOTS = [0.5, 0.62, 0.74, 1.05, 1.17];
const kicks = keys([0, [0]], ...SHOTS.flatMap((t) => [[t, [0]], [t + 0.03, [1]], [t + 0.1, [0]]]));
{
  // The back stays on the wall, and only the hand with the gun gets around the corner. On the right the whole body has to turn for that.
  const seconds = 1.7;
  const out = keys([0, [0]], [0.4, [1]], [1.2, [1]], [seconds, [0]]);
  for (const [side, m, body, gun] of [
    ["left", 1, { facing: 170, place: [0.12, 0.8, 0.12] }, { at: [0.6, 1.38, 0.2], along: [0.25, 0, 1], up: [0, 1, 0], elbow: [0.3, -1, -0.6] }],
    ["right", -1, { facing: 258, place: [-0.2, 0.79, 0.02] }, { at: [-0.6, 1.38, 0.16], along: [-0.25, 0, 1], up: [0, 1, 0], elbow: [-0.2, -1, -0.5] }],
  ]) {
    const covered = animations[`cover-${side}`].poseAt(0);
    make(`blind-fire-${side}`, { part: "whole", seconds, next: `cover-${side}`, blend: 0.15 }, (time) => {
      const [t] = out(time);
      const [kick] = kicks(time);
      const from = covered.facing;
      const rest = [m * 0.02 + (side === "left" ? 0.24 : -0.02), 1.02, 0.02];
      return {
        ...covered, facing: from + (body.facing - from) * t, place: mix(covered.place, above(body.place), t), spine: add(covered.spine, [4 * t, 0, 0]), chest: add(covered.chest, [5 * t, 0, 0]), neck: add(covered.neck, [8 * t, 0, 0]), head: add(covered.head, [14 * t, m * 26 * t, 0]),
        gun: world({ at: add(mix(rest, gun.at, t), [0, kick * 0.02, -kick * 0.03]), along: mix([m * 0.3, -0.9, 0.1], gun.along, t), up: mix([0.2, 0.1, 1], gun.up, t), elbow: gun.elbow }),
      };
    });
  }
}
{
  // Crouched behind something low, with the gun held up over it and the head well below.
  const seconds = 1.7;
  const start = { ...READY, up: [0, 1, 0] };
  const over = { at: [-0.14, 1.8, 0.16], along: [0.1, 0.75, 1], up: [0, 1, -0.75], elbow: [-1, -0.1, 0.4] };
  const gun = track([0, start], [0.4, over], [1.35, over], [seconds, start]);
  const shield = hand([0.12, 1.62, 0.2], [-0.7, 0.7, 0.1], [0, 0, 1], [1, -0.3, 0.3], 10);
  upper("blind-fire-over", seconds, {
    moves: [[0, STILL], [0.35, [0, 13, 30, 10, -6]], [1.35, [0, 13, 30, 10, -6]], [seconds, STILL]], left: [[0, under(start)], [0.4, shield], [1.35, shield], [seconds, under(start)]],
    gun: (time) => { const held = gun(time); const [kick] = kicks(time); return { ...held, at: add(held.at, [0, kick * 0.02, -kick * 0.03]) }; },
  }, { blend: 0.12 });
  // Splinters: twice the head goes between the shoulders, with an arm over it.
  const duck = hand([0.02, 1.68, 0.1], [-0.9, 0.3, 0], [0, -0.9, 0.2], [0.8, 0.2, 0.6], 15);
  upper("flinch-at-cover", 1.6, {
    moves: [[0, STILL], [0.1, [0, 15, 30, -14, 8]], [0.4, [0, 12, 20, -10, 5]], [0.55, [0, 17, 34, 10, -4]], [0.95, [0, 13, 22, 8, -4]], [1.6, STILL]],
    left: [[0, under(start)], [0.13, duck], [0.95, duck], [1.6, under(start)]], gun: track([0, start], [0.12, { ...start, at: [-0.14, 1.14, 0.12] }], [1, { ...start, at: [-0.14, 1.14, 0.12] }], [1.6, start]),
  }, { blend: 0.08 });
}

// -- Blinded, choking, deaf ----------------------------------------------------

const eyes = (m, up = 0) => sided(m, [0.07, 1.55 + up, 0.17], [-0.7, 0.7, 0], [-0.2, 0, -1], [1, -0.7, 0.2], 40);
{
  // Reels back from the flash, turns this way and that with an arm before the eyes, and feels ahead with the other hand.
  const seconds = 4.4;
  const feels = (x, y) => hand([x, y, 0.38], [0, 0.4, 0.9], [0, -0.6, 0.7], [-1, -0.6, 0], -5);
  whole("blinded-stagger", seconds, {
    place: [[0, [0, 0.84, 0]], [0.25, [0, 0.77, -0.16]], [0.8, [0.05, 0.78, -0.26]], [1.5, [0.14, 0.78, -0.2]], [2.2, [0.05, 0.77, -0.08]], [3, [-0.1, 0.78, -0.04]], [3.7, [0, 0.81, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.15, [-8, -8, -14, 14, 0]], [0.45, [10, 14, 22, 10, 0]], [1.2, [8, 12, 20, -16, 8]], [2, [12, 14, 18, 18, -8]], [2.9, [8, 10, 14, -12, 6]], [3.6, [2, 4, 8, 10, 0]], [4, [0, 2, -6, -8, 0]], [seconds, STILL]],
    leftFoot: treads(1, [0.13, -0.05], [0.3, 0.16, -0.3], [1.2, 0.28, -0.22], [2.2, 0.16, 0.02], [3.6, 0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05], [0.6, -0.12, -0.36], [1.7, -0.06, -0.2], [2.8, -0.24, -0.04], [3.9, -0.13, -0.05]),
    left: [[0, LOOSE.leftHand], [0.18, eyes(1)], [2.6, eyes(1)], [2.8, eyes(1, 0.02)], [3, eyes(1)], [3.3, eyes(1, 0.02)], [3.6, eyes(1)], [4.1, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.2, eyes(-1)], [0.9, eyes(-1)], [1.4, feels(-0.3, 1.3)], [1.9, feels(-0.1, 1.24)], [2.4, feels(-0.32, 1.34)], [2.9, feels(-0.14, 1.2)], [3.5, feels(-0.24, 1.2)], [4.1, LOOSE.rightHand]],
  }, { blend: 0.08 });
}
{
  const seconds = 3.2;
  const mouth = hand([0.0, 1.46, 0.2], [-0.95, 0.15, 0], [0, 0.1, -1], [1, -0.3, 0.4], 30);
  const throat = hand([-0.04, 1.33, 0.16], [0.8, 0.5, -0.1], [0.1, 0, -1], [-1, -0.7, 0.2], 20);
  const coughs = keys([0, [0]], ...[0.1, 0.45, 0.8, 1.9, 2.2].flatMap((t) => [[t, [0]], [t + 0.08, [1]], [t + 0.28, [0]]]));
  const poses = keys(...again(seconds, [[0, [0, 11, 14, 0, 0]], [1.3, [0, 12, 12, -14, 4]], [2.1, [0, 13, 16, 12, 0]]]));
  upper("choke-on-gas", seconds, { moves: (time) => add(poses(time), [0, coughs(time)[0] * 7, coughs(time)[0] * 8, 0, 0]), left: again(seconds, [[0, mouth], [1.1, mouth], [1.4, eyes(1)], [1.6, eyes(1, 0.03)], [1.75, eyes(1)], [2.1, mouth]]), right: [[0, throat]] }, { repeats: true, blend: 0.3 });
}
{
  // Out of the bag at the left hip, over the chin first, the straps over the head, and a pat to see whether it is tight.
  const bag = hand([0.24, 0.98, 0.08], [0, -0.9, 0.2], [-0.9, 0, 0], [0.7, -0.2, -1], 50);
  const reaches = hand([0.06, 1.02, 0.2], [0.7, -0.6, 0.2], [0.4, 0, -0.9], [-1, -0.6, 0], 45);
  const chin = (m) => sided(m, [0.1, 1.44, 0.24], [-0.2, 0.7, -0.4], [-0.9, 0, -0.3], [1, -0.7, 0], 35);
  const back = (m) => sided(m, [0.13, 1.66, -0.04], [-0.3, 0.6, -0.7], [-0.9, 0, 0], [1, 0, 0.2], 35);
  const cheek = (m) => sided(m, [0.12, 1.52, 0.17], [-0.1, 0.8, -0.4], [-1, 0, -0.1], [1, -0.7, 0.2], 10);
  upper("put-on-mask", 2.8, {
    moves: [[0, STILL], [0.4, [0, 5, 14, 12, 0]], [0.9, [0, 8, 16, 0, 0]], [1.2, [0, 6, 8, 0, 0]], [1.6, [0, 6, 14, 0, 0]], [2.1, [0, 0, -4, 0, 0]], [2.4, [0, 1, 0, -14, 0]], [2.8, STILL]],
    left: [[0, LOOSE.leftHand], [0.35, bag], [0.55, bag], [1, chin(1)], [1.2, chin(1)], [1.6, back(1)], [1.75, back(1)], [2, cheek(1)], [2.15, { ...cheek(1), at: [0.15, 1.52, 0.17] }], [2.25, cheek(1)], [2.8, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.4, reaches], [0.55, reaches], [1, chin(-1)], [1.2, chin(-1)], [1.6, back(-1)], [1.75, back(-1)], [2, cheek(-1)], [2.25, cheek(-1)], [2.8, LOOSE.rightHand]],
  });
  upper("take-off-mask", 2.2, {
    moves: [[0, STILL], [0.45, [0, 4, 12, 0, 0]], [0.8, [0, 6, 14, 0, 0]], [1.15, [0, -2, -10, 0, 0]], [1.6, [0, 4, 12, 12, 0]], [2.2, STILL]],
    left: [[0, LOOSE.leftHand], [0.45, chin(1)], [0.6, chin(1)], [0.95, { ...chin(1), at: [0.12, 1.4, 0.34] }], [1.5, bag], [1.75, bag], [2.2, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.45, back(-1)], [0.65, back(-1)], [0.95, { ...chin(-1), at: [-0.1, 1.4, 0.34] }], [1.45, eyes(-1)], [1.7, eyes(-1, 0.03)], [2.2, LOOSE.rightHand]],
  });
}
{
  // Both hands on the ears, a shake of the head, and a finger in one of them.
  const ear = (m) => sided(m, [0.17, 1.56, 0.02], [-0.3, 0.9, -0.2], [-1, 0, 0], [1, -0.5, 0.4], 12);
  upper("ears-ringing", 3.6, {
    moves: [[0, STILL], [0.3, [0, 12, 22, 0, 0]], [1.2, [0, 11, 20, 0, 6]], [1.5, [0, 8, 12, 18, 0]], [1.7, [0, 8, 12, -18, 0]], [1.9, [0, 8, 12, 16, 0]], [2.1, [0, 6, 8, -10, 0]], [2.5, [0, 3, 0, 0, 14]], [3, [0, 3, 2, 0, 14]], [3.6, STILL]],
    left: [[0, LOOSE.leftHand], [0.25, ear(1)], [1.4, ear(1)], [2.3, { ...ear(1), fist: "point" }], [2.55, { ...ear(1), at: [0.18, 1.58, 0.03], fist: "point" }], [2.75, { ...ear(1), fist: "point" }], [3, ear(1)], [3.6, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.25, ear(-1)], [1.4, ear(-1)], [2.2, LOOSE.rightHand]],
  }, { blend: 0.12 });
}

// -- Grenades ------------------------------------------------------------------

{
  // Sees it at the feet, recoils, and dives to one side.
  const turns = 0.5;
  const dive = seenIn("dive-to-crawl");
  const seconds = turns + animations["dive-to-crawl"].seconds;
  const [, far] = animations["dive-to-crawl"].travel;
  const recoil = keys([0, [0, 0]], [0.16, [1, 0]], [turns, [0, 1]]);
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    const [way, poseAt] = leading(seconds, [m * far, 0, 0], m * 90, (time) => {
      if (time >= turns) return rotated(dive(time - turns), m * 90);
      const [t, turned] = recoil(time);
      const pose = dive(0);
      return rotated({ ...pose, spine: add(pose.spine, [-10 * t, 0, 0]), chest: add(pose.chest, [-12 * t, 0, 0]), head: add(pose.head, [30 * t, 0, 0]) }, m * 90 * turned);
    });
    make(`dive-from-grenade-${side}`, { part: "whole", seconds, next: "crawl-idle", blend: 0.14, ...way }, poseAt);
  }
}
{
  // Down for it, up again with the whole arm behind the head, and away. It leaves the hand at 1.1 seconds.
  const seconds = 1.9;
  const lies = hand([-0.08, 0.1, 0.42], [0.1, -0.7, 0.6], [0, -0.6, -0.8], [-1, 0.4, -0.4], 45);
  const back = hand([-0.38, 1.6, -0.14], [-0.1, 0.9, -0.5], [0.1, 0.4, 0.9], [-0.9, 0.1, -0.5], 45);
  const gone = hand([-0.2, 1.66, 0.32], [0, 0.6, 0.8], [0, -0.8, 0.6], [-0.9, -0.2, 0.2], -5);
  whole("throw-back-grenade", seconds, {
    place: [[0, [0, 0.84, 0]], [0.4, BENDS], [0.52, BENDS], [0.9, [0, 0.8, -0.06]], [1.1, [0, 0.81, 0.08]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.4, BENT], [0.52, BENT], [0.9, [-6, -10, -4, -26, 0]], [1.1, [8, 12, 4, 12, 0]], [1.35, [10, 14, 0, 8, 0]], [seconds, STILL]],
    ...kneeling(0.52), right: [[0, LOOSE.rightHand], [0.4, world(lies)], [0.52, world(lies)], [0.92, back], [1.1, gone], [1.3, hand([0, 1.2, 0.36], [0.3, -0.5, 0.8], [0.2, -0.8, -0.5], [-0.8, -0.6, 0], 10)], [1.7, LOOSE.rightHand]],
    left: [[0, LOOSE.leftHand], [0.85, hand([0.3, 1.44, 0.34], [0, 0.2, 1], [0, -1, 0], [1, -0.6, 0], 10)], [1.2, LOOSE.leftHand]],
  }, { blend: 0.1 });
}

// -- Flames --------------------------------------------------------------------

{
  const seconds = 0.9;
  const slaps = (m) => again(seconds, [[0, sided(m, [0.12, 1.2, 0.2], [-0.9, 0.1, 0.2], [0, 0, -1], [1, -0.5, 0], 0)], [0.22, sided(m, [0.42, 1.5, 0.2], [0.4, 0.9, 0.2], [-0.3, 0, 1], [1, -0.4, 0], -10)], [0.45, sided(m, [0.1, 1.38, 0.18], [-0.9, 0.2, 0], [0, 0, -1], [1, -0.3, 0.2], 0)], [0.68, sided(m, [0.44, 1.66, 0.1], [0.3, 0.9, 0], [-0.3, 0, 1], [1, 0, 0], -10)]]).map(([t, it]) => [t + (m > 0 ? 0 : 0.2), it]);
  upper("on-fire", seconds, { moves: again(seconds, [[0, [0, 4, -8, 16, 0]], [0.45, [0, -4, -14, -16, 0]]]), left: slaps(1), right: slaps(-1) }, { repeats: true, blend: 0.12 });
}
{
  // Down on the belly, over to one side and back again. It ends where it began.
  const [drops, seconds] = [0.9, 2.9];
  const free = (pose) => { const { gun, ...rest } = pose; const it = gripped(-1, gun); return { ...rest, rightHand: { ...(gun.in === "world" ? world(it) : it), fist: 30 } }; };
  const [left, right] = [seenIn("roll-left"), seenIn("roll-right", [animations["roll-left"].travel[0], 0, 0])];
  // The rolls keep the feet at the hips, and these are the same places on the ground.
  const foot = (m) => ({ at: [m * 0.13, LOW + 0.02, BEHIND - 0.76], turn: [114, 0], knee: [m * 0.3, -1, 0.1], toes: 0 });
  const lies = { ...free(left(0)), leftFoot: foot(1), rightFoot: foot(-1) };
  const stand = { ...trunk([20, 16, 0, 0, 0]), place: above([0, 0.5, -0.02]), leftFoot: CROUCHED.leftFoot, rightFoot: CROUCHED.rightFoot, leftHand: LOOSE.leftHand, rightHand: LOOSE.rightHand };
  const up = { ...trunk(STILL), place: above([0, 0.84, 0]), leftFoot: stands(1), rightFoot: stands(-1), leftHand: LOOSE.leftHand, rightHand: LOOSE.rightHand };
  const goes = keys([0, [0, 0]], [0.4, [1, 0]], [drops, [1, 1]]);
  make("stop-drop-roll", { part: "whole", seconds, next: "crawl-idle", blend: 0.15, gun: gunUntil(seconds) }, (time) => {
    if (time < drops) { const [a, b] = goes(time); return blended(blended(up, stand, a), lies, b); }
    return free(time < drops + 1 ? left(time - drops) : right(Math.min(1, time - drops - 1)));
  });
}
