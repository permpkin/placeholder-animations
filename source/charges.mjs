// Explosives, mines, mortars and what soldiers build and break.
import { BENDS, BENT, hand, kneeling, KNEELS, sided, stands, toKnees, upper, whole } from "./moments.mjs";
import { add, keys, wave, world } from "./rig.mjs";
import { again, LOOSE } from "./together.mjs";

const STILL = [0, 1, 0, 0, 0];
const down = (m, x, y, z, fist = 20) => world(hand([x, y, z], [-m * 0.3, -0.5, 0.8], [0, -0.9, -0.4], [m, 0.4, -0.3], fist));
const flatOn = (m, x, y, z) => world(hand([x, y, z], [-m * 0.3, 0.8, 0.4], [0, -0.1, 1], [m, -0.6, -0.3], "flat"));
const BAG = hand([0.2, 1.0, 0.12], [-0.4, -0.9, 0.2], [-0.8, 0, -0.5], [0.6, -1, -0.4], 40);
const BAG_RIGHT = hand([-0.2, 1.0, 0.1], [0.2, -0.9, 0.2], [0.9, 0, 0], [-0.7, -0.4, -1], 45);

{
  // On something 0.6 m ahead: pressed on, a wire into it, a look at the clock of it, and away.
  const seconds = 4.4;
  const on = (m, dx = 0, z = 0.5) => flatOn(m, m * 0.08 + dx, 0.72, z);
  whole("plant-charge", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, KNEELS], [3.6, KNEELS], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, [10, 8, 8, 10, 0]], [1.2, [16, 10, 0, 0, 0]], [1.5, [19, 12, 2, 0, 0]], [2.1, [16, 10, 4, 0, 8]], [2.8, [16, 10, 4, 0, -8]], [3.2, [10, 6, -8, -50, 0]], [3.6, [12, 8, 0, 0, 0]], [seconds, STILL]],
    ...kneeling(3.6), left: [[0, LOOSE.leftHand], [0.55, BAG], [0.8, BAG], [1.2, on(1, 0, 0.42)], [1.45, on(1)], [3.4, on(1)], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.7, LOOSE.rightHand], [1.2, on(-1, 0, 0.42)], [1.45, on(-1)], [1.75, on(-1)], ...[2, 2.2, 2.4, 2.6, 2.8].map((t, i) => [t, world(hand([-0.05 + (i % 2) * 0.05, 0.76 + (i % 3) * 0.02, 0.48], [0.4, -0.2, 0.9], [0.4, -0.8, 0], [-1, -0.3, -0.3], 55))]), [3.1, on(-1)], [3.4, on(-1)], [seconds, LOOSE.rightHand]],
  });
  // The box is in the left hand. It twists at 0.9 seconds, and the head goes down.
  const box = hand([0.05, 1.2, 0.26], [-0.7, 0.2, 0.7], [-0.4, 0.2, -0.9], [0.8, -1, 0], 50);
  const grip = (twist, y = 1.27) => hand([-0.04, y, 0.26], [0.7, twist, 0.7], [0.2, -1, 0.1], [-0.9, -0.5, 0], 55);
  upper("press-detonator", 2.2, { moves: [[0, STILL], [0.35, [0, 6, 12, 0, 0]], [0.65, [0, 4, -8, 0, 0]], [0.88, [0, 4, -8, 0, 0]], [1.1, [0, 15, 30, 14, 0]], [1.6, [0, 14, 28, 12, 0]], [2.2, STILL]], left: [[0, LOOSE.leftHand], [0.35, box], [1.6, box], [2.2, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.4, grip(-0.4, 1.32)], [0.8, grip(-0.4, 1.32)], [0.92, grip(0.4)], [1.6, grip(0.4)], [2.2, LOOSE.rightHand]] }, { blend: 0.12 });
}
{
  // Both hands dig, one takes the mine out of the bag, it goes in, and the earth back over it with great care.
  const seconds = 6;
  const digs = (m) => [0, 1, 2].flatMap((i) => [[0.95 + i * 0.4, down(m, m * 0.07, 0.07, 0.52)], [1.15 + i * 0.4, down(m, m * 0.17, 0.12, 0.42)]]);
  const covers = (m) => [0, 1, 2].flatMap((i) => [[4 + i * 0.35, down(m, m * 0.22, 0.1, 0.46)], [4.18 + i * 0.35, down(m, m * 0.08, 0.09, 0.48)]]);
  whole("bury-mine", seconds, {
    place: [[0, [0, 0.84, 0]], [0.8, [0, 0.45, 0]], [5.2, [0, 0.45, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.8, [38, 18, -16, 0, 0]], [2.2, [38, 18, -16, 0, 0]], [2.6, [22, 12, 0, 24, 0]], [3.2, [38, 18, -10, 0, 0]], [3.8, [38, 18, -12, 0, 6]], [5, [36, 17, -14, 0, 0]], [5.2, [26, 10, -20, -24, 0]], [seconds, STILL]],
    ...toKnees(5.2), left: [[0, LOOSE.leftHand], ...digs(1), [2.5, BAG], [2.7, BAG], [3.2, down(1, 0.11, 0.16, 0.48)], [3.6, down(1, 0.11, 0.09, 0.48)], ...covers(1), [seconds - 0.2, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], ...digs(-1), [2.6, down(-1, -0.16, 0.12, 0.42)], [3.2, down(-1, -0.11, 0.16, 0.48)], [3.6, down(-1, -0.11, 0.09, 0.48)], ...covers(-1), [seconds - 0.2, LOOSE.rightHand]],
  });
  // A blade goes in at a slope, a hand's width further each time. Something is there the fourth time.
  const probe = (x, deep) => world(hand([x, 0.2 - deep * 0.1, 0.46 + deep * 0.09], [0.3, -0.35, 0.9], [0.5, -0.8, 0], [-1, 0.3, -0.4], 60));
  const pokes = [-0.24, -0.1, 0.04, 0.16].flatMap((x, i) => [[0.8 + i * 0.7, probe(x, 0)], [1.05 + i * 0.7, probe(x, i === 3 ? 0.5 : 1)], [1.25 + i * 0.7, probe(x, i === 3 ? 0.5 : 1)], [1.4 + i * 0.7, probe(x, 0)]]);
  whole("probe-mines", 5, {
    place: [[0, [0, 0.84, 0]], [0.7, [0, 0.44, 0]], [4.3, [0, 0.44, 0]], [5, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.7, [40, 18, -16, -8, 0]], [2.6, [40, 18, -14, 6, 0]], [3.2, [42, 19, -18, 8, 8]], [3.8, [38, 16, -20, 8, -6]], [4.3, [28, 10, -20, 0, 0]], [5, STILL]],
    ...toKnees(4.3), left: [[0, LOOSE.leftHand], [0.8, down(1, 0.26, 0.09, 0.34, 5)], [3.1, down(1, 0.26, 0.09, 0.34, 5)], [3.6, down(1, 0.18, 0.09, 0.6, 0)], [3.8, down(1, 0.24, 0.09, 0.6, 0)], [4, down(1, 0.18, 0.09, 0.6, 0)], [4.3, down(1, 0.24, 0.1, 0.5, 5)], [4.9, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], ...pokes, [4.2, probe(-0.1, 0)], [4.9, LOOSE.rightHand]],
  });
}
{
  // A wire at shin height, 0.55 m ahead. One hand holds it, and the other one cuts at 2.9 seconds.
  const seconds = 4.2;
  const wire = (m, x, y = 0.27) => world(hand([x, y, 0.48], [-m * 0.4, -0.1, 0.9], [-m * 0.3, -0.9, 0], [m, 0.2, -0.4], "pinch"));
  whole("disarm-tripwire", seconds, {
    place: [[0, [0, 0.84, 0]], [0.7, BENDS], [3.4, BENDS], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.7, [34, 18, -22, 0, 0]], [1.3, [36, 18, -20, 36, 0]], [1.9, [36, 18, -20, -34, 0]], [2.5, [36, 19, -12, 0, 6]], [2.85, [36, 19, -12, 0, 6]], [2.98, [32, 15, -26, 14, 0]], [3.4, [26, 12, -10, 0, 0]], [seconds, STILL]],
    ...kneeling(3.4), left: [[0, LOOSE.leftHand], [0.8, wire(1, 0.1)], [1.3, wire(1, 0.24)], [2, wire(1, 0.08)], [3.2, wire(1, 0.08)], [4, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [1.4, BAG_RIGHT], [1.8, BAG_RIGHT], [2.4, wire(-1, -0.09, 0.31)], [2.85, wire(-1, -0.05, 0.29)], [2.95, wire(-1, -0.07, 0.29)], [3.2, wire(-1, -0.09, 0.35)], [4, LOOSE.rightHand]],
  });
  // Both hands on the shaft, which goes from side to side just ahead. The legs walk below it.
  const shaft = (m, turn) => { const [x, z] = [Math.sin(turn), Math.cos(turn)]; const far = m > 0 ? 0.36 : 0.12; return hand([x * far - 0.06, m > 0 ? 1.02 : 1.12, z * far + 0.06], [x - m * 0.4, -0.3, z], [-m * 0.6, m > 0 ? 0.7 : -0.6, 0], [m * 0.9, -0.8, -0.3], 58); };
  const turn = (time) => wave(time / 3) * 0.42;
  upper("sweep-mines", 3, { moves: (time) => [0, 7, 14, turn(time) * 40, 0], left: [[0, (time) => shaft(1, turn(time))]], right: [[0, (time) => shaft(-1, turn(time))]] }, { repeats: true, blend: 0.3 });
}
{
  // The tube is 0.5 m ahead. A bomb from the right side goes in at the top at 1.5 seconds, and is gone at 1.9.
  const seconds = 3;
  const bomb = (m, y) => world(hand([m * 0.07, y, 0.44], [-m * 0.3, 0.7, 0.5], [-m, 0, 0.2], [m, -0.6, -0.2], 45));
  const ears = (m) => sided(m, [0.16, 1.55, 0.03], [-0.3, 0.9, -0.2], [-1, 0, 0], [1, -0.4, 0.4], 10);
  whole("load-mortar", seconds, {
    place: [[0, [0, 0.84, 0]], [0.5, [0, 0.55, -0.02]], [0.9, [0, 0.79, 0]], [1.55, [0, 0.79, 0]], [1.85, [0, 0.52, -0.06]], [2.3, [0, 0.52, -0.06]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.5, [34, 16, -6, -34, -8]], [0.9, [12, 8, 0, 0, 0]], [1.55, [10, 6, -4, 0, 0]], [1.85, [32, 18, 22, 30, 0]], [2.3, [32, 18, 22, 30, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1)], [0.2, stands(1, 0.2, 0.05, 14)], [2.7, stands(1, 0.2, 0.05, 14)], [seconds, stands(1)]], rightFoot: [[0, stands(-1)], [0.4, stands(-1, 0.2, -0.16, 18)], [2.6, stands(-1, 0.2, -0.16, 18)], [2.85, stands(-1)]],
    right: [[0, LOOSE.rightHand], [0.45, world(hand([-0.36, 0.3, 0.2], [0.2, -0.8, 0.5], [0.9, 0, 0], [-1, 0.2, -0.4], 45))], [0.6, world(hand([-0.36, 0.3, 0.2], [0.2, -0.8, 0.5], [0.9, 0, 0], [-1, 0.2, -0.4], 45))], [1, bomb(-1, 1.2)], [1.5, bomb(-1, 1.14)], [1.6, bomb(-1, 1.12)], [1.85, ears(-1)], [2.35, ears(-1)], [seconds, LOOSE.rightHand]],
    left: [[0, LOOSE.leftHand], [0.6, world(hand([0.16, 0.62, 0.4], [-0.6, 0.1, 0.8], [-0.6, 0, 0.5], [1, -0.3, -0.3], 30))], [1, bomb(1, 1.12)], [1.5, bomb(1, 1.08)], [1.6, bomb(1, 1.06)], [1.85, ears(1)], [2.35, ears(1)], [seconds, LOOSE.leftHand]],
  }, { blend: 0.2 });
}
{
  const high = (t) => hand([-0.22 + Math.sin(t) * 0.3, 1.9 - Math.abs(Math.sin(t)) * 0.12, 0.12], [Math.sin(t) * 0.6, 1, 0.1], [0, 0, 1], [-1, -0.3, 0], 65);
  upper("wave-flare", 1.6, { moves: again(1.6, [[0, [0, -2, -8, 0, 4]], [0.4, [0, -2, -8, 0, 8]], [1.2, [0, -2, -8, 0, -4]]]), right: [[0, (time) => high((time / 1.6) * 2 * Math.PI)]] }, { repeats: true, blend: 0.3 });
}
{
  // A shovel of earth from the right into a bag on the left.
  const seconds = 2.8;
  const holds = (low, high) => ({ right: world(hand(high, [0.5, -0.4, 0.7], [0.4, -0.9, 0], [-1, 0, -0.4], 60)), left: world(hand(low, [-0.5, -0.3, 0.8], [0, 1, 0.1], [1, -0.2, -0.3], 60)) });
  const [digs, deep, lifts, tips] = [holds([-0.06, 0.62, 0.42], [-0.3, 0.95, 0.12]), holds([-0.04, 0.46, 0.52], [-0.3, 0.78, 0.2]), holds([0.08, 0.86, 0.42], [-0.26, 0.92, 0.16]), holds([0.3, 0.72, 0.42], [-0.1, 0.98, 0.26])];
  const goes = (side) => again(seconds, [[0, digs[side]], [0.4, deep[side]], [0.7, deep[side]], [1.2, lifts[side]], [1.6, tips[side]], [1.85, { ...tips[side], at: add(tips[side].at, [0, 0.04, 0]) }], [2.1, tips[side]]]);
  whole("fill-sandbag", seconds, {
    place: again(seconds, [[0, [0, 0.74, -0.02]], [0.5, [-0.02, 0.68, 0.02]], [1.2, [0, 0.77, -0.02]], [1.8, [0.04, 0.75, 0]]]), moves: again(seconds, [[0, [28, 16, -4, -10, 0]], [0.5, [36, 18, -6, -8, 0]], [1.2, [22, 12, 0, 6, 0]], [1.7, [28, 14, 0, 22, 0]]]),
    leftFoot: [[0, stands(1, 0.2, 0.12, 14)]], rightFoot: [[0, stands(-1, 0.18, -0.16, 18)]], left: goes("left"), right: goes("right"),
  }, { repeats: true, blend: 0.35 });
  // Comes with a bag in both arms, lays it down at knee height, and slaps it flat.
  const arms = (m) => hand([m * 0.2, 1.06, 0.3], [-m * 0.4, 0, 0.9], [-m * 0.4, 0.9, 0], [m, -0.7, -0.4], 25);
  const lays = (m, y = 0.56) => world(hand([m * 0.22, y, 0.46], [-m * 0.3, -0.1, 0.9], [-m * 0.5, 0.7, 0], [m, -0.2, -0.4], 25));
  const slaps = (m, y) => world(hand([m * 0.1, y, 0.5], [-m * 0.2, -0.1, 1], [0, -1, 0], [m, 0.1, -0.3], "flat"));
  whole("place-sandbag", 2.6, {
    place: [[0, [0, 0.84, 0]], [0.8, [0, 0.6, -0.04]], [2, [0, 0.62, -0.04]], [2.6, [0, 0.84, 0]]], moves: [[0, [-4, -4, 0, 0, 0]], [0.8, [34, 18, -14, 0, 0]], [1.2, [30, 16, -10, 0, 0]], [2, [32, 16, -10, 0, 0]], [2.6, STILL]],
    leftFoot: [[0, stands(1)], [0.35, stands(1, 0.19, 0.08, 12)], [2.2, stands(1, 0.19, 0.08, 12)], [2.45, stands(1)]], rightFoot: [[0, stands(-1)], [0.55, stands(-1, 0.18, -0.12, 14)], [2.2, stands(-1, 0.18, -0.12, 14)], [2.6, stands(-1)]],
    left: [[0, arms(1)], [0.3, arms(1)], [0.85, lays(1)], [1, lays(1)], [1.3, slaps(1, 0.74)], [2, slaps(1, 0.72)], [2.5, LOOSE.leftHand]], right: [[0, arms(-1)], [0.3, arms(-1)], [0.85, lays(-1)], [1, lays(-1)], [1.3, slaps(-1, 0.86)], [1.42, slaps(-1, 0.72)], [1.6, slaps(-1, 0.88)], [1.72, slaps(-1, 0.72)], [2, slaps(-1, 0.74)], [2.5, LOOSE.rightHand]],
  });
}
{
  // A box on the wall, 0.5 m ahead: its door opens to the left, and the lever goes down at 1.6 seconds.
  const seconds = 2.8;
  const doorAt = (x, z) => world(hand([x, 1.38, z], [-0.2, 0.3, 0.9], [-0.7, 0, 0.4], [1, -0.7, 0], 40));
  const lever = (y, z) => world(hand([-0.05, y, z], [0.2, 0.3, 0.9], [0, -0.9, 0.3], [-0.8, -1, 0], 62));
  whole("cut-power", seconds, {
    moves: [[0, STILL], [0.5, [2, 3, 0, 0, 0]], [1.3, [0, 0, -6, 0, 0]], [1.6, [8, 10, 6, 0, 0]], [1.9, [4, 4, -20, 0, 0]], [2.3, [2, 3, -4, 30, 0]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.5, doorAt(-0.04, 0.42)], [0.65, doorAt(-0.04, 0.4)], [1, doorAt(0.28, 0.24)], [2, doorAt(0.28, 0.24)], [seconds, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.8, LOOSE.rightHand], [1.2, lever(1.54, 0.4)], [1.42, lever(1.54, 0.4)], [1.6, lever(1.24, 0.38)], [1.9, lever(1.24, 0.38)], [seconds, LOOSE.rightHand]],
  });
}
