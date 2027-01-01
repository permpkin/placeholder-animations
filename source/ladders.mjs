// On upright ladders. Whoever is on one looks at it, with a hand and the other foot on every rung in turns.
import { above, ANKLE, keys, make, step, track, travelling, wave, world } from "./rig.mjs";
import { leading, moved } from "./together.mjs";

/** Metres between two rungs, from the feet to the lowest one, from the body to the ladder, and to its sides. The page with the animations has the same ladder. */
const RUNG = 0.3;
const LOWEST = 0.12;
const AWAY = 0.34;
const SIDE = 0.22;
const NEAR_ENOUGH = 0.16;

const onRung = (m, y, z = AWAY) => ({ at: [m * NEAR_ENOUGH, y - 0.03, z - 0.05], fingers: [0, 0.35, 0.95], palm: [0, -0.9, 0.35], elbow: [m * 0.7, -1, -0.5], fist: 62 });
const onSide = (m, y, z = AWAY) => ({ at: [m * (SIDE + 0.03), y, z - 0.09], fingers: [-m * 0.15, 0.25, 1], palm: [-m, 0, 0.1], elbow: [m * 0.9, -1, -0.4], fist: 60 });
/** A foot whose sole is on a rung at this height. */
const treads = (m, y, z = AWAY, pitch = 0) => ({ at: [m * 0.1, y + ANKLE, z - 0.11], turn: [pitch, m * 7], knee: [m * 0.45, 0.25, 1] });
const HANGS = (m) => ({ at: [m * 0.27, 0.93, 0.05], fingers: [0, -1, 0.15], palm: [-m, 0, 0], elbow: [m * 0.6, 0, -1], fist: 22 });
const foot = (m, x, z, lift = 0, pitch = 0) => ({ ...step(x, z, lift, pitch, m * 6), knee: [m * 0.2, 0.1, 1] });
const SIDE_GUN = [[0, "side"]];
const IN_HAND = (seconds) => [[0, "side"], [seconds - 0.25, "right"]];

/** The highest that each hand and foot is above where the body began, when it takes hold. */
const REACHES = { hand: LOWEST + 5 * RUNG, foot: LOWEST + RUNG };
/** Share of the time that each of them holds on. */
const STAYS = 0.66;
const SECONDS = 1.3;
const TRAVEL = [0, 0, 2 * RUNG];
/** Climbing up at some share of the way over two rungs. Places are where the body is then. */
function climbing(share, looksUp) {
  const limb = (m, from, most, make_, back) => {
    const t = (share - from + 2) % 1;
    const gone = Math.min(t, STAYS) * TRAVEL[2];
    if (t <= STAYS) return make_(m, most - gone);
    const u = (t - STAYS) / (1 - STAYS);
    const eased = u * u * (3 - 2 * u);
    const y = most - STAYS * TRAVEL[2] * (1 - eased);
    const it = make_(m, y + Math.sin(Math.PI * u) * 0.05);
    return { ...it, at: [it.at[0], it.at[1], it.at[2] - Math.sin(Math.PI * u) * back] };
  };
  const sway = wave(share, 0.08);
  return {
    place: above([-sway * 0.035, 0.87 + 0.02 * wave(share * 2, 0.1), -0.05]), hips: [8, sway * 4, sway * 3], spine: [4, 0, -sway * 2], chest: [2, -sway * 5, -sway * 2],
    neck: [looksUp ? -14 : 8, sway * 2, 0], head: [looksUp ? -18 : 14, looksUp ? sway * 2 : 12, 0],
    leftFoot: limb(1, 0, REACHES.foot, treads, 0.1), rightFoot: limb(-1, 0.5, REACHES.foot, treads, 0.1),
    leftHand: world(limb(1, 0.5, REACHES.hand, onRung, 0.07)), rightHand: world(limb(-1, 0, REACHES.hand, onRung, 0.07)),
  };
}
make("ladder-climb-up", { part: "whole", seconds: SECONDS, repeats: true, travel: TRAVEL, gun: SIDE_GUN }, (time) => climbing(time / SECONDS, true));
make("ladder-climb-down", { part: "whole", seconds: SECONDS, repeats: true, travel: TRAVEL.map((v) => -v || 0), gun: SIDE_GUN }, (time) => climbing(1 - time / SECONDS, false));

const HOLDS = { ...climbing(0, true), hips: [8, 0, 0], spine: [4, 0, 0], chest: [2, 0, 0], neck: [-6, 0, 0], head: [-8, 0, 0], place: above([0, 0.87, -0.05]) };
make("ladder-hold", { part: "whole", seconds: 5, repeats: true, blend: 0.25, gun: SIDE_GUN }, (time) => {
  const [yaw, pitch] = keys([0, [0, -8]], [1, [30, -4]], [2, [26, 6]], [3, [-28, 8]], [4, [-24, -14]], [5, [0, -8]])(time);
  return { ...HOLDS, place: above([wave(time / 5) * 0.02, 0.87, -0.05]), chest: [2 - wave(time / 2.5) * 1.5, yaw * 0.12, 0], neck: [-6 + pitch * 0.3, yaw * 0.4, 0], head: [pitch, yaw * 0.7, 0] };
});
const { in: _left, ...LEFT_HOLDS } = HOLDS.leftHand;
const { in: _right, ...RIGHT_HOLDS } = HOLDS.rightHand;
/** How far each part of the body bends forward. */
const bodyOf = (bends) => Object.fromEntries(["hips", "spine", "chest", "neck", "head"].map((name, i) => [name, [bends[i], 0, 0]]));
const there = (thing, by) => ({ ...thing, at: thing.at.map((v, i) => v + by[i]) });

{
  // From the ground. The ladder is a step ahead.
  const [seconds, travel] = [1.9, [0, 0.25]];
  const by = [0, 0, travel[1]];
  const hips = keys([0, [0, 0.84, 0]], [0.45, [0, 0.82, 0.06]], [0.85, [0.03, 0.82, 0.14]], [1.2, [-0.02, 0.88, 0.18]], [1.6, [0, 0.89, 0.19]], [seconds, [0, 0.87, 0.2]]);
  const bends = keys([0, [0, 1, 0, 0, 0]], [0.35, [0, 0, -2, -16, -22]], [0.85, [6, 4, 0, -14, -18]], [1.3, [9, 5, 2, 2, 4]], [seconds, [8, 4, 2, -6, -8]]);
  const right = track([0, foot(-1, -0.13, -0.05)], [0.55, foot(-1, -0.13, -0.05)], [0.72, foot(-1, -0.12, 0.2, 0.2, 10)], [0.9, there(treads(-1, LOWEST), by)]);
  const left = track([0, foot(1, 0.13, -0.05)], [0.1, foot(1, 0.13, -0.05)], [0.24, foot(1, 0.13, 0.08, 0.05)], [0.4, foot(1, 0.13, 0.2)], [1.05, foot(1, 0.13, 0.2)], [1.25, foot(1, 0.12, 0.28, 0.36, 15)], [1.45, there(treads(1, LOWEST + RUNG), by)]);
  const rightHand = track([0, HANGS(-1)], [0.5, there(RIGHT_HOLDS, by)]);
  const leftHand = track([0, HANGS(1)], [0.35, HANGS(1)], [0.8, there(LEFT_HOLDS, by)]);
  const getsOn = (time) => ({ ...bodyOf(bends(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) });
  make("ladder-get-on", { part: "whole", seconds, travel, next: "ladder-hold", gun: SIDE_GUN }, travelling(seconds, travel, getsOn));
  const back = [0, -travel[1]];
  make("ladder-get-off", { part: "whole", seconds: 1.6, travel: back, next: "idle", gun: IN_HAND(1.6) }, travelling(1.6, back, (time) => moved(getsOn(seconds - (time * seconds) / 1.6), [0, 0, back[1]])));
}
/** How far the body gets between the platform and the ladder below it: ahead of the feet, and down. The sides of the ladder go on above the platform. */
const EDGE = 0.4;
const DROP = LOWEST + 4 * RUNG;
{
  // Stands at the edge, turns its back to it with the hands on the sides, and feels for the rungs.
  const [seconds, end] = [3.6, [0, EDGE + AWAY, -DROP]];
  // As seen by somebody who already looks back at the ladder.
  const turned = (thing) => ({ ...thing, at: [-thing.at[0], thing.at[1] - DROP, end[1] - thing.at[2]], ...(thing.turn && { turn: [thing.turn[0], 180 + thing.turn[1]] }), ...Object.fromEntries(["knee", "fingers", "palm", "elbow"].filter((key) => key in thing).map((key) => [key, [-thing[key][0], thing[key][1], -thing[key][2]]])) });
  const up = (m, rung, pitch = 0) => turned(treads(m, DROP - rung * RUNG, AWAY, pitch));
  const stands = (m, x, z, yaw, lift = 0) => ({ at: [x, ANKLE + lift, z], turn: [0, yaw], knee: [Math.sin((yaw * Math.PI) / 180), 0.1, Math.cos((yaw * Math.PI) / 180)] });
  const hips = keys([0, [0, 0.84, 0]], [0.35, [0, 0.8, 0.05]], [0.7, [0, 0.8, 0.1]], [1.2, [0, 0.8, 0.14]], [1.6, [0.02, 0.62, 0.3]], [2, [0.04, 0.42, 0.55]], [2.5, [0, 0.12, 0.74]], [3, [0, -0.28, 0.78]], [3.4, [0, -DROP + 0.87, end[1] + 0.05]], [seconds, [0, -DROP + 0.87, end[1] + 0.05]]);
  const facing = keys([0, [0]], [0.35, [12]], [1.2, [180]], [seconds, [180]]);
  const bends = keys([0, [0, 1, 0, 0, 0]], [0.35, [8, 6, 4, 14, 20]], [0.8, [6, 4, 2, 8, 10]], [1.2, [16, 10, 6, 6, 8]], [2, [34, 14, 6, -4, 0]], [2.5, [20, 8, 4, 4, 10]], [3, [10, 5, 2, 6, 12]], [seconds, [8, 4, 2, -6, -8]]);
  const right = track([0, stands(-1, -0.13, -0.05, -6)], [0.55, stands(-1, -0.13, -0.05, -6)], [0.75, stands(-1, -0.02, 0.12, 70, 0.05)], [0.95, stands(-1, 0.13, 0.2, 174)], [1.25, stands(-1, 0.13, 0.2, 174)], [1.6, { ...up(-1, 0.6), at: [0.12, ANKLE - 0.05, 0.62] }], [1.95, up(-1, 2)], [2.55, up(-1, 2)], [2.75, { ...up(-1, 3), at: [0.12, ANKLE - 3 * RUNG + 0.05, 0.62] }], [3, up(-1, 4)]);
  const left = track([0, stands(1, 0.13, -0.05, 6)], [0.3, stands(1, 0.13, -0.05, 6)], [0.5, stands(1, 0.08, 0.04, 80, 0.05)], [0.7, stands(1, -0.13, 0.1, 172)], [2.05, stands(1, -0.13, 0.1, 172)], [2.3, { ...up(1, 0.6), at: [-0.12, ANKLE + 0.02, 0.6] }], [2.6, up(1, 3)]);
  const grab = (m, y) => turned(onSide(m, DROP + y));
  const rightHand = track([0, HANGS(-1)], [0.5, { ...HANGS(-1), at: [-0.1, 1, 0.25] }], [0.95, grab(-1, 0.92)], [1.7, grab(-1, 0.85)], [2.2, grab(-1, 0.6)], [2.5, grab(-1, 0.6)], [2.8, turned(RIGHT_HOLDS)]);
  const leftHand = track([0, HANGS(1)], [0.4, HANGS(1)], [0.7, { ...HANGS(1), at: [0, 1.05, 0.34] }], [1.1, grab(1, 0.92)], [1.9, grab(1, 0.75)], [2.4, grab(1, 0.35)], [2.9, grab(1, 0.35)], [3.25, turned(LEFT_HOLDS)]);
  const [way, poseAt] = leading(seconds, end, 180, (time) => ({ ...bodyOf(bends(time)), facing: facing(time)[0], place: above(hips(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) }));
  make("ladder-get-on-top", { part: "whole", seconds, next: "ladder-hold", gun: SIDE_GUN, ...way }, poseAt);
}
{
  // Climbs the last rungs between the sides, and steps onto the platform.
  const [seconds, travel] = [2.6, [0, 0.95, DROP]];
  const hips = keys([0, [0, 0.87, -0.05]], [0.5, [0.03, 1.15, -0.02]], [1, [-0.02, 1.5, 0.08]], [1.45, [0.02, 1.85, 0.3]], [1.9, [0, 2.08, 0.62]], [seconds, [0, DROP + 0.84, travel[1]]]);
  const bends = keys([0, [8, 4, 2, -6, -8]], [0.8, [14, 6, 4, -14, -18]], [1.35, [30, 12, 6, -16, -18]], [1.9, [18, 8, 4, -8, -6]], [seconds, [0, 1, 0, 0, 0]]);
  const right = track([0, treads(-1, LOWEST)], [0.1, treads(-1, LOWEST)], [0.3, there(treads(-1, LOWEST + RUNG, AWAY, 10), [0, 0.1, -0.1])], [0.5, treads(-1, LOWEST + 2 * RUNG)], [1.05, treads(-1, LOWEST + 2 * RUNG)], [1.35, foot(-1, -0.12, 0.25, DROP + 0.1, 15)], [1.6, foot(-1, -0.12, 0.62, DROP)], [2.05, foot(-1, -0.12, 0.62, DROP)], [2.25, foot(-1, -0.13, 0.78, DROP + 0.05)], [2.45, foot(-1, -0.13, travel[1] - 0.05, DROP)]);
  const left = track([0, treads(1, LOWEST + RUNG)], [0.55, treads(1, LOWEST + RUNG)], [0.8, there(treads(1, LOWEST + 2 * RUNG, AWAY, 10), [0, 0.1, -0.1])], [1, treads(1, LOWEST + 3 * RUNG)], [1.6, treads(1, LOWEST + 3 * RUNG)], [1.8, foot(1, 0.12, 0.42, DROP + 0.12, 12)], [2.05, foot(1, 0.13, travel[1] - 0.05, DROP)]);
  const grab = (m, y) => onSide(m, DROP + y);
  const leftHand = track([0, LEFT_HOLDS], [0.15, LEFT_HOLDS], [0.45, grab(1, 0.3)], [0.95, grab(1, 0.3)], [1.2, grab(1, 0.75)], [1.8, grab(1, 0.8)], [2.45, there(HANGS(1), [0, DROP, travel[1]])]);
  const rightHand = track([0, RIGHT_HOLDS], [0.55, RIGHT_HOLDS], [0.85, grab(-1, 0.55)], [1.4, grab(-1, 0.55)], [1.65, grab(-1, 0.85)], [1.95, grab(-1, 0.85)], [2.55, there(HANGS(-1), [0, DROP, travel[1]])]);
  make("ladder-get-off-top", { part: "whole", seconds, travel, next: "idle", gun: IN_HAND(seconds) }, travelling(seconds, travel, (time) => ({ ...bodyOf(bends(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) })));
}
