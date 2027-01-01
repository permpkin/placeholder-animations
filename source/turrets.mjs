// Guns on roofs, which somebody uses who stands in a ring behind them, and the tank with its lid. The feet of a gunner are at 0, and vehicles look ahead unless it says otherwise.
import { MathUtils } from "three";
import { above, add, ANKLE, keys, make, step, track, travelling, wave, world } from "./rig.mjs";
import { leading, moved } from "./together.mjs";

/** The top of the ring, and half of the room in it. */
const RING = { top: 0.95, inside: 0.4 };
/** Where the grip and the shoulder stock of the gun are. */
const GRIP = [-0.12, 1.23, 0.49];
const STOCK = [-0.1, 1.42, 0.31];
const SIDE_GUN = [[0, "side"]];
const both = (left) => ({ leftHand: left(1), rightHand: left(-1) });

const onGrip = (shake = 0) => world({ at: add(GRIP, [-0.02, -0.03, -0.1 + shake]), fingers: [0.1, 0.25, 1], palm: [1, 0, 0.1], elbow: [-0.9, -0.9, -0.3], fist: 62 });
const onStock = (shake = 0) => world({ at: add(STOCK, [0.09, 0.03, 0.02 + shake]), fingers: [-1, -0.1, 0.35], palm: [0, -1, 0], elbow: [0.9, -0.3, 0.3], fist: 45 });
const FEET = { leftFoot: step(0.16, 0.1, 0, 0, 10), rightFoot: step(-0.16, -0.14, 0, 0, -16) };
const STANDS = { place: above([0.02, 0.82, -0.02]), hips: [4, 0, 0], spine: [3, 0, 0], chest: [4, -4, 0], neck: [-2, 2, 0], head: [-4, 2, 0], ...FEET };
{
  // Looks around over the gun, with a hand on it. Now and then the left one wipes the face or rests on the ring.
  const seconds = 9;
  const looks = keys([0, [0, 0]], [0.8, [26, -2]], [2.2, [30, 0]], [3, [4, 3]], [3.8, [-24, -2]], [5.2, [-30, 0]], [6, [0, 4]], [7.6, [2, 6]], [seconds, [0, 0]]);
  const rests = { at: [0.46, RING.top + 0.05, 0.2], fingers: [-0.1, -0.1, 1], palm: [0, -1, 0], elbow: [1, 0.1, -0.5], fist: 15 };
  const brow = { at: [0.12, 1.6, 0.16], fingers: [-0.9, 0.4, 0.1], palm: [0, -0.2, -1], elbow: [0.9, -0.2, 0.5], fist: 20 };
  const { in: _, ...stock } = onStock();
  const hand = track([0, stock], [2.6, stock], [3.3, rests], [5.8, rests], [6.5, brow], [7.3, { ...brow, at: [0.02, 1.61, 0.18] }], [8.1, stock], [seconds, stock]);
  make("man-turret", { part: "whole", seconds, repeats: true, blend: 0.3, gun: SIDE_GUN }, (time) => {
    const [yaw, down] = looks(time);
    const sway = wave(time / 4.5);
    return { ...STANDS, place: add(STANDS.place, [sway * 0.015, 0, 0]), hips: [4, yaw * 0.08, 0], chest: [4 - wave(time / 3), yaw * 0.15 - 4, -sway], neck: [-2 + down * 0.4, yaw * 0.35 + 2, 0], head: [-4 + down, yaw * 0.6 + 2, 0], leftHand: world(hand(time)), rightHand: onGrip() };
  });
}
{
  // Two bursts with the stock at the shoulder, and a look over the gun after each.
  const seconds = 3.2;
  const down = keys([0, [0.2]], [0.2, [1]], [1.15, [1]], [1.4, [0]], [1.6, [0.1]], [1.8, [1]], [2.6, [1]], [2.85, [0]], [seconds, [0.2]]);
  const yaw = keys([0, [2]], [1.1, [-4]], [1.6, [5]], [2.6, [1]], [seconds, [2]]);
  const isFiring = (time) => (time > 0.22 && time < 1.12) || (time > 1.82 && time < 2.58);
  /** Shots per second, slow enough for the poses of an animation. */
  const SHOTS = 7.5;
  make("fire-turret", { part: "whole", seconds, repeats: true, blend: 0.15, gun: SIDE_GUN }, (time) => {
    const [aims] = down(time);
    const kick = isFiring(time) ? (wave(time * SHOTS) + 1) / 2 : 0;
    const [turns] = yaw(time);
    return {
      ...STANDS, place: above([-0.02 + 0.01 * aims, 0.82 - 0.03 * aims, 0.01 - kick * 0.018]), hips: [6 + 4 * aims, turns * 0.3, 0], spine: [4 + 3 * aims - kick * 1.5, 0, 0], chest: [5 + 4 * aims - kick * 2.5, -6 + turns * 0.3, -3 * aims],
      neck: [-2 - 3 * aims, 4, -5 * aims], head: [-5 - 5 * aims + kick * 2, 4 + turns * (1 - aims), -8 * aims], leftHand: onStock(-kick * 0.014), rightHand: onGrip(-kick * 0.014),
    };
  });
}

const HANGS = (m) => ({ at: [m * 0.27, 0.93, 0.05], fingers: [0, -1, 0.15], palm: [-m, 0, 0], elbow: [m * 0.6, 0, -1], fist: 22 });
/** A hand that lies flat on something. */
const flat = (at, m, fingers = [-m * 0.2, 0, 1]) => ({ at, fingers, palm: [0, -1, 0], elbow: [m, 0.1, -0.5], fist: 10 });
/** A hand around a bar or an edge ahead. */
const holds = (at, m) => ({ at, fingers: [0, 0.5, 0.85], palm: [0, -0.75, 0.6], elbow: [m * 0.7, -1, -0.4], fist: 50 });
/** A foot, with its knee bent ahead and a little outwards. */
const foot = (m, z, y, x = m * 0.13, pitch = 0) => ({ ...step(x, z, y, pitch, m * 8), knee: [m * 0.25, 0.4, 1] });
const bodyOf = ([pitch, bend, head]) => ({ hips: [pitch, 0, 0], spine: [bend, 0, 0], chest: [bend, 0, 0], neck: [head, 0, 0], head: [head, 0, 0] });
/** Up to a gun, and the same way back down. */
function upAndDown(up, down, seconds, travel, poseAt) {
  make(up, { part: "whole", seconds, next: "man-turret", travel, gun: SIDE_GUN }, travelling(seconds, travel, poseAt));
  const back = travel.map((v) => -v);
  make(down, { part: "whole", seconds, next: "idle", travel: back, gun: [[0, "side"], [seconds - 0.25, "right"]] }, travelling(seconds, back, (time) => moved(poseAt(seconds - time), [back[0], back[2], back[1]])));
}
const plainHand = (hand) => Object.fromEntries(Object.entries(hand).filter(([key]) => key !== "in"));

{
  // Climbs up the back of a humvee, and down into the ring on its roof. Bumper, back edge, slope and roof are at these heights and places ahead.
  const seconds = 4.4;
  const [BUMPER, INSIDE] = [0.77, [0, 2.55, 1.25]];
  const slope = (z) => 1.4 + Math.min(1, Math.max(0, (z - 0.55) / 1.45)) * 0.45;
  const hips = keys([0, [0, 0.84, 0]], [0.4, [0, 0.79, 0.04]], [0.85, [0.03, 1.15, 0.14]], [1.3, [0, 1.52, 0.26]], [1.75, [0.03, 1.86, 0.55]], [2.15, [-0.03, 2.1, 0.95]], [2.55, [0.03, 2.3, 1.35]], [2.95, [0, 2.5, 1.75]], [3.35, [-0.05, 2.62, 2.1]], [3.75, [0, 2.42, 2.45]], [seconds, [0.02, 2.07, 2.53]]);
  const body = keys([0, [0, 1, 0]], [0.4, [16, 8, -8]], [0.85, [30, 12, -14]], [1.3, [34, 12, -14]], [1.75, [44, 14, -16]], [2.55, [40, 14, -14]], [2.95, [26, 12, -8]], [3.35, [14, 10, 6]], [3.75, [8, 6, 8]], [seconds, [4, 3, -3]]);
  const left = track([0, foot(1, -0.05, 0)], [0.2, foot(1, -0.05, 0)], [0.45, foot(1, 0.2, 0.82, 0.15, 10)], [0.6, foot(1, 0.46, BUMPER)], [1.35, foot(1, 0.46, BUMPER)], [1.55, foot(1, 0.6, 1.6, 0.16, 10)], [1.75, foot(1, 0.8, slope(0.8), 0.15, -14)], [2.2, foot(1, 0.8, slope(0.8), 0.15, -14)], [2.38, foot(1, 1.2, slope(1.2) + 0.12, 0.15)], [2.55, foot(1, 1.55, slope(1.55), 0.15, -14)], [2.95, foot(1, 1.55, slope(1.55), 0.15, -14)], [3.15, foot(1, 1.95, 2.35, 0.13, 10)], [3.4, foot(1, 2.42, 2.3, 0.12)], [3.8, foot(1, 2.6, 1.6, 0.14)], [4.1, foot(1, 2.65, INSIDE[2], 0.16)]);
  const right = track([0, foot(-1, -0.05, 0)], [0.8, foot(-1, -0.05, 0)], [1.05, foot(-1, 0.18, 0.85, -0.15, 25)], [1.25, foot(-1, 0.46, BUMPER)], [1.8, foot(-1, 0.46, BUMPER)], [2, foot(-1, 0.8, slope(0.8) + 0.12, -0.15)], [2.18, foot(-1, 1.18, slope(1.18), -0.15, -14)], [2.6, foot(-1, 1.18, slope(1.18), -0.15, -14)], [2.78, foot(-1, 1.5, slope(1.5) + 0.12, -0.15)], [2.95, foot(-1, 1.85, slope(1.85), -0.15)], [3.4, foot(-1, 1.85, slope(1.85), -0.15)], [3.6, foot(-1, 2.05, 2.3, -0.14, 15)], [3.8, foot(-1, 2.4, 2, -0.14)], [4.15, foot(-1, 2.41, INSIDE[2], -0.16)]);
  const there = (hand) => plainHand({ ...hand, at: add(hand.at, [0, INSIDE[2], INSIDE[1]]) });
  const lies = (m, z) => flat([m * 0.3, slope(z) + 0.05, z], m);
  const ring = (m) => flat([m * 0.42, INSIDE[2] + RING.top + 0.04, 2.3], m);
  const hand = (m, last) => track([0, HANGS(m)], [0.5, lies(m, 0.72)], [1.45 + m * 0.1, lies(m, 0.72)], [1.7 + m * 0.1, lies(m, 1.35)], [2.2 + m * 0.1, lies(m, 1.35)], [2.5 + m * 0.1, lies(m, 1.75)], [2.95, ring(m)], [3.75, ring(m)], [4.3, there(last)]);
  const hands = [hand(1, onStock()), hand(-1, onGrip())];
  const travel = INSIDE;
  const climbs = (time) => (
    { place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(hands[0](time)), rightHand: world(hands[1](time)) }
  );
  upAndDown("mount-turret", "leave-turret", seconds, travel, climbs);
}
{
  // Over the tailgate of a pickup, and onto the turntable behind the gun on its bed. The tailgate is there, and so high.
  const seconds = 3.8;
  const [BUMPER, BED, EDGE] = [0.45, 1.17, 1.45];
  const travel = [0, 1.48, BED];
  const hips = keys([0, [0, 0.84, 0]], [0.4, [0, 0.79, 0.02]], [0.95, [0.04, 1.2, 0.08]], [1.5, [0.04, 1.74, 0.24]], [2, [-0.04, 1.96, 0.6]], [2.5, [0, 1.9, 0.92]], [3.1, [0, 1.98, 1.4]], [seconds, [0.02, BED + 0.82, travel[1] - 0.02]]);
  const body = keys([0, [0, 1, 0]], [0.4, [14, 6, -10]], [0.95, [26, 10, -14]], [1.5, [38, 12, -16]], [2, [34, 12, -8]], [2.5, [22, 10, 0]], [3.1, [8, 6, 4]], [seconds, [4, 3, -3]]);
  const last = (m) => { const { at: [x, y, z], turn: [, yaw] } = m > 0 ? FEET.leftFoot : FEET.rightFoot; return { at: [x, y + BED, z + travel[1]], turn: [0, yaw], knee: [m * 0.25, 0.4, 1] }; };
  const left = track([0, foot(1, -0.05, 0)], [0.2, foot(1, -0.05, 0)], [0.45, foot(1, 0.12, 0.55, 0.15, 10)], [0.65, foot(1, 0.3, BUMPER)], [1.75, foot(1, 0.3, BUMPER)], [2, foot(1, 0.32, EDGE + 0.08, 0.17, 20)], [2.2, foot(1, 0.62, EDGE + 0.05, 0.16)], [2.4, foot(1, 0.95, BED)], [2.75, foot(1, 0.95, BED)], [2.95, foot(1, 1.3, BED + 0.1)], [3.15, last(1)]);
  const right = track([0, foot(-1, -0.05, 0)], [0.85, foot(-1, -0.05, 0)], [1.15, foot(-1, 0.05, 0.85, -0.15, 25)], [1.4, foot(-1, 0.3, EDGE + 0.1, -0.17, 20)], [1.55, foot(-1, 0.55, EDGE + 0.05, -0.16)], [1.72, foot(-1, 0.72, BED)], [2.45, foot(-1, 0.72, BED)], [2.65, foot(-1, 1, BED + 0.1)], [2.85, last(-1)]);
  const there = (hand) => plainHand({ ...hand, at: add(hand.at, [0, BED, travel[1]]) });
  const hand = (m, end) => track([0, HANGS(m)], [0.45, holds([m * 0.3, EDGE + 0.03, 0.42], m)], [2.05 - m * 0.1, holds([m * 0.3, EDGE + 0.03, 0.42], m)], [2.5, { ...HANGS(m), at: [m * 0.36, BED + 0.95, 1.05] }], [3.3, there(end)], [seconds, there(end)]);
  const hands = [hand(1, onStock()), hand(-1, onGrip())];
  upAndDown("mount-truck-gun", "leave-truck-gun", seconds, travel, (time) => (
    { place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(hands[0](time)), rightHand: world(hands[1](time)) }
  ));
}

// -- Tank --------------------------------------------------------------------

/** The hinge of the lid is behind the ring. Whoever is in the tank sits under it. */
const HINGE = { z: -0.455, y: 1.01 };
const OPEN = 100;
/** On the lid when it is open by some degrees, this far from the hinge and on its lower side by `under`. */
const onLid = (degrees, far, x, under = 0) => {
  const a = MathUtils.degToRad(degrees);
  return [x, HINGE.y + far * Math.sin(a) - under * Math.cos(a), HINGE.z + far * Math.cos(a) + under * Math.sin(a)];
};
const KNEES = both((m) => world({ at: [m * 0.17, 0.1, 0.32], fingers: [-m * 0.1, -0.3, 1], palm: [0, -1, 0], elbow: [m, -0.4, -0.5], fist: 15 }));
const INSIDE = {
  place: above([0, -0.1, -0.06]), ...bodyOf([-4, 4, 3]), ...KNEES,
  leftFoot: { ...step(0.15, 0.36, -0.55, 0, 8), knee: [0.3, 1, 0.6] }, rightFoot: { ...step(-0.15, 0.36, -0.55, 0, -8), knee: [-0.3, 1, 0.6] },
};
make("tank-inside", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: SIDE_GUN }, (time) => {
  const look = keys([0, [0]], [1.5, [18]], [2.6, [16]], [4, [-20]], [5, [-16]], [6, [0]])(time)[0];
  return { ...INSIDE, chest: [4 - wave(time / 3), look * 0.15, 0], neck: [3, look * 0.4, 0], head: [3, look * 0.7, 0] };
});
const push = (degrees, far = 0.55) => ({ at: onLid(degrees, far, -0.12, 0.1), fingers: [0, 0.35 + degrees / 120, 1 - degrees / 70], palm: [0, 0.9 - degrees / 110, -degrees / 100], elbow: [-0.8, -0.6, 0.4], fist: 5 });
const pull = (degrees, far = 0.5) => ({ at: onLid(degrees, far, -0.1, 0.07), fingers: [0.2, 1 - degrees / 160, -degrees / 100], palm: [0, 0.4 + degrees / 200, -1 + degrees / 120], elbow: [-0.8, -0.5, 0.5], fist: 45 });
const lap = (m) => plainHand(m > 0 ? KNEES.leftHand : KNEES.rightHand);
const onRing = (m) => flat([m * 0.44, RING.top + 0.04, 0.02], m);
/** Seconds and degrees of the lid, as in `LIDS` of src/things.ts. */
const PUSHES = [[0.4, 0], [0.6, 12], [0.85, 45], [1.15, OPEN]];
const sitting = (m, y = -0.55, z = 0.36) => ({ ...step(m * 0.15, z, y, 0, m * 8), knee: [m * 0.3, 1, 0.6] });
const stands = (m) => ({ knee: [m * 0.2, 0.3, 1], ...(m > 0 ? FEET.leftFoot : FEET.rightFoot) });
{
  // From the seat, up to the gun.
  const seconds = 2.6;
  const hips = keys([0, [0, -0.1, -0.06]], [0.4, [0, 0, -0.05]], [0.85, [0, 0.3, -0.06]], [1.15, [0, 0.5, -0.05]], [1.75, [0.02, 0.8, -0.03]], [seconds, [0.02, 0.82, -0.02]]);
  const body = keys([0, [-4, 4, 3]], [0.4, [4, 4, -14]], [0.85, [6, 4, -12]], [1.3, [6, 4, 0]], [1.75, [6, 5, 2]], [seconds, [4, 3, -3]]);
  const looks = keys([1.1, [0]], [1.5, [28]], [1.8, [22]], [2.2, [-12]], [seconds, [0]]);
  const left = track([0, sitting(1)], [0.5, sitting(1)], [0.85, sitting(1, -0.2, 0.25)], [1.3, stands(1)]);
  const right = track([0, sitting(-1)], [0.35, sitting(-1)], [0.65, sitting(-1, -0.2, 0.2)], [1, stands(-1)]);
  const [stock, grip] = [onStock(), onGrip()].map(plainHand);
  const leftHand = track([0, lap(1)], [0.7, lap(1)], [1.1, onRing(1)], [1.7, onRing(1)], [2.3, stock]);
  const rightHand = track([0, lap(-1)], ...PUSHES.map(([at, degrees]) => [at, push(degrees)]), [1.3, push(OPEN)], [1.8, onRing(-1)], [2.3, grip]);
  make("tank-open-lid", { part: "whole", seconds, next: "man-turret", gun: SIDE_GUN }, (time) => {
    const pose = { place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) };
    const [yaw] = looks(time);
    return { ...pose, neck: add(pose.neck, [0, yaw * 0.4, 0]), head: add(pose.head, [0, yaw * 0.6, 0]) };
  });
}
{
  // A last look around, then the right hand takes the lid behind it along on the way down.
  const seconds = 2.5;
  const hips = keys([0, [0.02, 0.82, -0.02]], [0.7, [0, 0.8, -0.08]], [1.1, [0, 0.6, -0.06]], [1.6, [0, 0.08, -0.05]], [2, [0, -0.1, -0.06]], [seconds, [0, -0.1, -0.06]]);
  const body = keys([0, [4, 3, -3]], [0.7, [0, -2, -4]], [1.1, [4, 2, -8]], [1.6, [4, 4, -10]], [2.1, [-4, 4, 0]], [seconds, [-4, 4, 3]]);
  const twist = keys([0, [0]], [0.3, [14]], [0.7, [-34]], [1, [-22]], [1.6, [0]]);
  const left = track([0, stands(1)], [0.95, stands(1)], [1.5, sitting(1, -0.2, 0.25)], [1.85, sitting(1)]);
  const right = track([0, stands(-1)], [1.1, stands(-1)], [1.6, sitting(-1, -0.2, 0.2)], [1.95, sitting(-1)]);
  const [stock, grip] = [onStock(), onGrip()].map(plainHand);
  const leftHand = track([0, stock], [0.3, stock], [0.75, onRing(1)], [1.25, onRing(1)], [1.7, lap(1)]);
  const rightHand = track([0, grip], [0.25, grip], [0.75, pull(OPEN)], [0.95, pull(OPEN)], [1.2, pull(70)], [1.45, pull(35)], [1.7, pull(0)], [1.9, pull(0)], [2.35, lap(-1)]);
  make("tank-close-lid", { part: "whole", seconds, next: "tank-inside", gun: SIDE_GUN }, (time) => {
    const pose = { place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) };
    const [yaw] = twist(time);
    return { ...pose, spine: add(pose.spine, [0, yaw * 0.35, 0]), chest: add(pose.chest, [0, yaw * 0.4, 0]), neck: add(pose.neck, [0, yaw * 0.3, 0]), head: add(pose.head, [0, yaw * 0.4, 0]) };
  });
}
/** Metres ahead of somebody who looks at the right side of the tank: the edge of the plates over the tracks, the rails on the turret, the edge of its roof and the middle of the ring. The others are how high they are. */
const TANK = { plate: 0.5, rails: 0.84, roofEdge: 1.24, ring: 1.976, plateTop: 1.66, railTop: 2.64, roof: 3.12, ringTop: 3.33, feet: 2.38 };
{
  // Up over the wheels, the plate and the rails. Opens the lid, climbs in, and shuts it from below. The hinge is on the left.
  const seconds = 9;
  const { plateTop, railTop, roof, ringTop, ring, feet } = TANK;
  const hips = keys([0, [0, 0.84, 0]], [0.45, [0, 0.78, 0.03]], [0.95, [0.04, 1.12, 0.1]], [1.4, [0.03, 1.42, 0.12]], [1.9, [-0.02, 1.8, 0.14]], [2.35, [-0.02, 2.3, 0.26]], [2.8, [0, 2.48, 0.4]], [3.25, [0.03, 2.95, 0.5]], [3.7, [0, 3.35, 0.82]], [4.2, [0, 3.72, 1.16]], [4.65, [-0.02, 3.62, 1.2]], [5.5, [0.02, 3.78, 1.22]], [6, [0, 3.85, 1.35]], [6.5, [0, 3.6, 1.62]], [6.95, [0, 3.42, 1.72]], [7.5, [0, 2.75, 1.94]], [8.1, [0, 2.45, ring]], [8.6, [0.06, feet - 0.1, ring]], [seconds, [0.06, feet - 0.1, ring]]);
  const body = keys([0, [0, 1, 0]], [0.45, [2, -2, -18]], [0.95, [10, 5, -14]], [1.9, [16, 8, -16]], [2.8, [10, 6, -12]], [3.25, [20, 10, -14]], [3.7, [44, 14, -16]], [4.2, [36, 14, -6]], [4.65, [44, 17, 4]], [5.5, [20, 10, 6]], [6, [16, 10, 12]], [6.5, [16, 10, 14]], [6.95, [6, 8, 12]], [7.5, [4, 6, 4]], [8.1, [4, 4, -16]], [8.6, [-4, 4, -6]], [seconds, [-4, 4, 3]]);
  const facing = keys([0, [0]], [6.5, [0]], [7.6, [-90]], [seconds, [-90]]);
  const up = (m, z, y, x = m * 0.14, pitch = 0) => foot(m, z, y, x, pitch);
  const last = (m) => ({ ...sitting(m), at: [-0.36, feet - 0.55 + ANKLE, ring + m * 0.15], turn: [0, -90 + m * 8], knee: [-0.6, 1, m * 0.3] });
  const left = track([0, up(1, -0.05, 0)], [0.35, up(1, -0.05, 0)], [0.6, up(1, 0.14, 0.62, 0.15, 15)], [0.8, up(1, 0.4, 0.5)], [1.95, up(1, 0.4, 0.5)], [2.2, up(1, 0.3, plateTop + 0.15, 0.16, 25)], [2.45, up(1, 0.52, plateTop)], [2.8, up(1, 0.52, plateTop)], [3.05, up(1, 0.6, railTop + 0.12, 0.15, 10)], [3.25, up(1, 0.78, railTop, 0.15)], [3.75, up(1, 0.78, railTop, 0.15)], [3.98, up(1, 1, roof + 0.2, 0.22, 20)], [4.2, up(1, 1.32, roof, 0.24)], [6.05, up(1, 1.32, roof, 0.24)], [6.3, up(1, 1.5, ringTop + 0.2, 0.18, 10)], [6.55, up(1, 1.95, ringTop - 0.15, 0.13)], [7, up(1, 2.05, 2.95, 0.12)], [7.6, last(1)]);
  const right = track([0, up(-1, -0.05, 0)], [0.9, up(-1, -0.05, 0)], [1.2, up(-1, 0.05, 0.9, -0.15, 30)], [1.5, up(-1, 0.22, plateTop + 0.12, -0.17, 10)], [1.7, up(-1, 0.52, plateTop, -0.15)], [3.3, up(-1, 0.52, plateTop, -0.15)], [3.55, up(-1, 0.7, 2.75, -0.18, 30)], [3.8, up(-1, 1.05, roof + 0.15, -0.24, 10)], [3.98, up(-1, 1.34, roof, -0.24)], [5.55, up(-1, 1.34, roof, -0.24)], [5.8, up(-1, 1.5, ringTop + 0.22, -0.16, 10)], [6.05, up(-1, 1.95, ringTop - 0.05, -0.13)], [6.6, up(-1, 2.05, 3.05, -0.12)], [7.6, last(-1)]);
  /** From the ring as whoever is in it sees it, to somebody who looks at the tank from the side. */
  const seen = ({ at: [x, y, z], ...rest }) => {
    const turned = ([a, b, c]) => [-c, b, a];
    return { ...rest, at: add(turned([x, y, z]), [0, feet, ring]), fingers: turned(rest.fingers), palm: turned(rest.palm), elbow: turned(rest.elbow) };
  };
  /** At the front edge of the lid, from the side. */
  const lifts = (degrees, z = 1.72) => ({ at: add([-onLid(degrees, 0.86, 0)[2], onLid(degrees, 0.86, 0)[1] + feet, 0], [0, 0, z]), fingers: [0.5, 0.1, 0.8], palm: [0.5, 0.8, 0], elbow: [-0.8, 0.1, -0.6], fist: 45 });
  const shoves = (degrees, z = 1.75) => ({ at: add([-onLid(degrees, 0.5, 0, 0.09)[2], onLid(degrees, 0.5, 0, 0.09)[1] + feet, 0], [0, 0, z]), fingers: [0.2, 0.7, 0.6], palm: [1, 0.3, 0], elbow: [0.2, -0.8, -0.6], fist: 5 });
  const edge = (m, z) => flat([m * 0.38, ringTop + 0.05, z], m, [-m * 0.3, 0, 1]);
  const leftHand = track([0, HANGS(1)], [0.5, holds([0.24, plateTop + 0.05, 0.44], 1)], [1.2, holds([0.24, plateTop + 0.05, 0.44], 1)], [1.5, holds([0.22, 2.5, 0.72], 1)], [2.5, holds([0.22, 2.5, 0.72], 1)], [2.8, holds([0.24, 2.92, 0.76], 1)], [3.2, holds([0.24, 2.92, 0.76], 1)], [3.45, flat([0.28, roof + 0.05, 1.3], 1)], [4.1, flat([0.3, ringTop + 0.05, 1.5], 1)], [4.95, flat([0.3, ringTop + 0.05, 1.5], 1)], [5.15, shoves(55)], [5.45, shoves(OPEN)], [5.65, shoves(OPEN)], [6.1, edge(1, 1.55)], [7.1, edge(1, 1.6)], [7.6, seen(onRing(1))], [8.2, seen(onRing(1))], [8.8, seen(lap(1))]);
  const rightHand = track([0, HANGS(-1)], [0.6, holds([-0.24, plateTop + 0.05, 0.44], -1)], [1.5, holds([-0.24, plateTop + 0.05, 0.44], -1)], [1.8, holds([-0.22, 2.5, 0.72], -1)], [2.75, holds([-0.22, 2.5, 0.72], -1)], [3, holds([-0.24, 2.92, 0.76], -1)], [3.4, holds([-0.24, 2.92, 0.76], -1)], [3.65, flat([-0.3, roof + 0.05, 1.32], -1)], [4.05, flat([-0.3, roof + 0.05, 1.32], -1)], [4.5, lifts(0)], [4.75, lifts(0)], [4.9, lifts(12)], [5.1, lifts(40)], [5.25, lifts(62)], [5.7, edge(-1, 1.5)], [6.95, edge(-1, 1.6)], [7.45, seen(onRing(-1))], [7.8, seen(pull(OPEN, 0.32))], [7.95, seen(pull(OPEN, 0.32))], [8.15, seen(pull(60, 0.4))], [8.4, seen(pull(0, 0.45))], [8.55, seen(pull(0, 0.45))], [8.9, seen(lap(-1))]);
  const [way, poseAt] = leading(seconds, [0, ring, feet], -90, (time) => ({ facing: facing(time)[0], place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) }));
  make("tank-get-in", { part: "whole", seconds, next: "tank-inside", gun: SIDE_GUN, ...way }, poseAt);
}
{
  // Opens the lid, looks around, sits on the ring, and jumps down from the edge of the roof to the right of the tank.
  const seconds = 6.6;
  const ground = -TANK.feet;
  const [edge, lands] = [TANK.roofEdge - TANK.ring - 0.03, -2.75];
  const roof = TANK.roof - TANK.feet;
  const [LEAPS, TOUCHES] = [4.5, 5.3];
  const hips = keys([0, [0, -0.1, -0.06]], [0.4, [0, 0, -0.05]], [0.85, [0, 0.3, -0.06]], [1.15, [0, 0.5, -0.05]], [1.6, [0, 0.76, -0.04]], [2.2, [0, 0.74, -0.03]], [2.55, [-0.12, 1, 0]], [2.95, [-0.36, 1.08, 0]], [3.4, [-0.5, 1.2, 0]], [3.8, [edge + 0.06, roof + 0.66, 0]], [4.25, [edge - 0.02, roof + 0.46, 0]], [LEAPS, [edge - 0.3, roof + 0.76, 0]], [4.75, [-1.42, roof + 0.62, 0]], [5.05, [-2.1, ground + 1.75, 0]], [TOUCHES, [-2.55, ground + 0.76, 0]], [5.5, [-2.72, ground + 0.36, 0]], [5.75, [-2.74, ground + 0.38, 0]], [6.25, [-2.75, ground + 0.76, 0]], [seconds, [lands, ground + 0.84, 0]]);
  const body = keys([0, [-4, 4, 3]], [0.4, [4, 4, -14]], [0.85, [6, 4, -12]], [1.3, [4, 3, 0]], [2.2, [6, 5, 2]], [2.95, [10, 10, 8]], [3.4, [26, 12, 6]], [3.8, [22, 12, 14]], [4.25, [38, 16, 4]], [LEAPS, [14, 8, 14]], [4.9, [6, 8, 18]], [TOUCHES, [20, 12, 4]], [5.5, [44, 20, -14]], [5.75, [42, 18, -16]], [6.25, [12, 6, -4]], [seconds, [0, 1, 0]]);
  const facing = keys([0, [0]], [2.2, [0]], [3, [-90]], [seconds, [-90]]);
  const looks = keys([1.2, [0]], [1.5, [40]], [1.75, [36]], [2.05, [-44]], [2.3, [-40]], [2.7, [0]]);
  /** Out of the ring to the right. `side` is 1 for the left foot, which is ahead of the other one there. */
  const out = (m, x, y, pitch = 0) => ({ at: [x, y + ANKLE, m * 0.14], turn: [pitch, -90 + m * 8], knee: [-1, 0.5, m * 0.25] });
  const feet = (m, off) => track([0, sitting(m)], [0.35 + off, sitting(m)], [0.65 + off, sitting(m, -0.2, 0.2)], [1 + off, stands(m)], [2.3 + off, stands(m)], [2.6 + off, out(m, -0.12, 0.75, 20)], [2.9 + off, out(m, -0.5, 1.12)], [3.15 + off, out(m, edge, roof)], [LEAPS - 0.06, out(m, edge, roof, 20)], [4.72, out(m, -1.1, roof - 0.15, 35)], [5.05, out(m, -2.1 + m * 0.05, ground + 0.75, 20)], [TOUCHES, out(m, lands + m * 0.08, ground)], [6, out(m, lands + m * 0.08, ground)], [6.15 + off, out(m, lands + m * 0.04, ground + 0.05, 8)], [6.3 + off, { ...out(m, lands, ground), knee: [-1, 0, 0] }]);
  const [left, right] = [feet(1, 0), feet(-1, 0.16)];
  const turned = (hand, [x, y]) => ({ ...hand, at: [x, y, 0], fingers: [-hand.fingers[2], hand.fingers[1], hand.fingers[0]], palm: [-hand.palm[2], hand.palm[1], hand.palm[0]], elbow: [-hand.elbow[2], hand.elbow[1], hand.elbow[0]] });
  /** Beside a body that looks to the right: to its left, and how far ahead and up. */
  const beside = (m, left_, x, y, way = HANGS(m)) => ({ ...turned(way, [x, y]), at: [x, y, m * left_] });
  const hand = (m) => {
    const isRight = m < 0;
    const rests = beside(m, 0.32, -0.12, RING.top + 0.05, flat([0, 0, 0], m));
    const lid = isRight ? PUSHES.map(([at, degrees]) => [at, push(degrees)]) : [[0.7, lap(1)]];
    return track([0, lap(m)], ...lid, [1.55, onRing(m)], [2.35, onRing(m)], [2.8, rests], [3.3, rests], [3.8, beside(m, 0.34, edge - 0.18, roof + 0.62)], [4.2, beside(m, 0.3, edge - 0.1, roof + 0.2)], [LEAPS + 0.1, beside(m, 0.6, -1.15, roof + 1.25, { ...HANGS(m), fingers: [m, 0.2, 0.3] })], [4.9, beside(m, 0.68, -1.75, roof + 0.55, { ...HANGS(m), fingers: [m, 0.3, 0.3] })], [TOUCHES, beside(m, 0.5, -2.85, ground + 1, { ...HANGS(m), fingers: [m * 0.6, -0.4, 0.8] })],
      [5.5, isRight ? beside(m, 0.22, -3.08, ground + 0.07, flat([0, 0, 0], m)) : beside(m, 0.26, -2.98, ground + 0.5, flat([0, 0, 0], m))], [5.8, isRight ? beside(m, 0.22, -3.08, ground + 0.07, flat([0, 0, 0], m)) : beside(m, 0.26, -2.98, ground + 0.5, flat([0, 0, 0], m))], [seconds - 0.05, beside(m, 0.27, lands - 0.05, ground + 0.93)]);
  };
  const [leftHand, rightHand] = [hand(1), hand(-1)];
  const [way, poseAt] = leading(seconds, [lands, 0, ground], -90, (time) => {
    const pose = { facing: facing(time)[0], place: above(hips(time)), ...bodyOf(body(time)), leftFoot: left(time), rightFoot: right(time), leftHand: world(leftHand(time)), rightHand: world(rightHand(time)) };
    const [yaw] = looks(time);
    return { ...pose, chest: add(pose.chest, [0, yaw * 0.2, 0]), neck: add(pose.neck, [0, yaw * 0.4, 0]), head: add(pose.head, [0, yaw * 0.6, 0]) };
  });
  make("tank-get-out", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [seconds - 0.25, "right"]], ...way }, poseAt);
}
