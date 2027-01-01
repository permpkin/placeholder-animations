// What soldiers do who have nothing to do, and what the weather does to them.
import { LOWERED, READY, under } from "./basics.mjs";
import { SITS } from "./items.mjs";
import { hand, sided, stands, upper, whole } from "./moments.mjs";
import { above, add, ANKLE, keys, make, track, wave, world } from "./rig.mjs";
import { again, LOOSE, ON_BACK, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];

{
  // Over a fire that is just ahead: palms down, a rub, and the backs of the hands.
  const seconds = 6;
  const over = (m) => sided(m, [0.13, 1.08, 0.38], [-0.1, 0.1, 1], [0, -1, 0.1], [1, -0.7, -0.2], "open");
  const rubs = (m) => (time) => sided(m, [0.045, 1.16 + wave(time * 2.4, m > 0 ? 0 : 0.5) * 0.02, 0.27 + wave(time * 2.4, m > 0 ? 0 : 0.5) * 0.045], [-0.2, 0.5, 0.8], [-1, 0, 0], [1, -0.8, -0.2], 5);
  const goes = (m) => again(seconds, [[0, over(m)], [1.8, over(m)], [2.2, rubs(m)], [2.9, rubs(m)], [3.6, rubs(m)], [4.1, { ...over(m), palm: [-m * 0.3, 0.9, 0] }], [5.2, { ...over(m), palm: [-m * 0.3, 0.9, 0] }]]);
  upper("warm-hands", seconds, { moves: again(seconds, [[0, [0, 6, 10, 0, 0]], [1.4, [0, 6, 6, 18, 0]], [2.6, [0, 9, 8, 0, 0]], [4.4, [0, 6, 6, -16, 0]]]), left: goes(1), right: goes(-1) }, { repeats: true, blend: 0.4 });
}
{
  // The rifle lies across the lap. The cloth goes up and down the barrel, and then it looks along it.
  const seconds = 6.4;
  const lap = { at: [-0.18, 1.06, 0.28], along: [0.9, 0.3, 0.3], up: [-0.2, 0.9, 0.4], elbow: [-0.8, -1, -0.2] };
  const eye = { at: [-0.14, 1.36, 0.22], along: [0.55, 0.2, 0.8], up: [-0.3, 1, 0], elbow: [-1, -0.6, 0] };
  const gun = track([0, lap], [4.2, lap], [4.7, eye], [5.6, eye], [seconds, lap]);
  const wipes = (time) => 0.26 + wave(time * 0.95) * 0.13;
  upper("clean-rifle", seconds, { moves: again(seconds, [[0, [0, 9, 20, 14, 0]], [2, [0, 9, 20, 20, 0]], [3.4, [0, 9, 20, 10, 0]], [4.7, [0, 3, 4, 14, 8]], [5.6, [0, 3, 4, 14, 8]]]), left: [[0, (time) => ({ ...under(gun(time), [0, 0.05, time < 4.2 ? wipes(time) : 0.2]), palm: [-0.3, -0.9, -0.2] })]], gun }, { repeats: true, blend: 0.4 });
}
{
  // Cards in the left hand, and the right one lays one down now and then.
  const SEAT = [0, 0.56, -0.4];
  const FEET = { leftFoot: [[0, SITS.leftFoot]], rightFoot: [[0, SITS.rightFoot]] };
  const fan = hand([0.09, 1.2, 0.3], [-0.5, 0.75, 0.1], [-0.4, 0.2, -0.9], [0.9, -1, 0], 45);
  const rests = world(hand([-0.2, 0.81, 0.04], [0.35, 0, 0.9], [0, -1, 0], [-1, 0, -0.5], 15));
  const picks = hand([0.02, 1.28, 0.28], [0.8, 0.4, 0.2], [0, -0.3, 0.9], [-1, -0.9, 0], "pinch");
  const LOOKS = [14, 10, 12, 6, 0];
  whole("table-cards", 7, { place: [[0, SEAT]], ...FEET, moves: again(7, [[0, LOOKS], [1.6, add(LOOKS, [0, 0, -16, -6, 0])], [2.4, add(LOOKS, [0, 0, -16, 14, 0])], [3.2, LOOKS], [5, add(LOOKS, [0, 0, 2, 0, 8])]]), left: [[0, fan]], right: again(7, [[0, rests], [3.2, rests], [3.7, picks], [4, { ...picks, at: [0.05, 1.29, 0.28] }], [4.5, { ...picks, at: [0.0, 1.28, 0.28] }], [5.2, rests], [5.5, { ...rests, at: add(rests.at, [0, 0.03, 0]) }], [5.65, rests], [5.8, { ...rests, at: add(rests.at, [0, 0.03, 0]) }], [5.95, rests]]) }, { repeats: true, blend: 0.4, gun: NO_GUN });
  const high = world(hand([-0.08, 1.06, 0.16], [0.4, 0.2, 0.9], [0, -1, 0], [-1, 0, -0.4], "pinch"));
  const laid = world(hand([-0.03, 0.81, 0.2], [0.3, -0.1, 0.9], [0, -1, 0], [-1, 0.1, -0.4], -5));
  whole("table-play-card", 2.4, { place: [[0, SEAT]], ...FEET, moves: [[0, LOOKS], [0.5, add(LOOKS, [0, 0, 2, 0, 6])], [0.95, [18, 12, 4, 0, 0]], [1.08, [22, 14, 6, 0, 0]], [1.6, [6, 2, -10, 0, -6]], [2.4, LOOKS]], left: [[0, fan]], right: [[0, rests], [0.4, picks], [0.6, picks], [0.92, high], [1.05, laid], [1.3, laid], [1.7, hand([-0.36, 1.24, 0.26], [-0.4, 0.2, 0.9], [0, 0.9, 0], [-0.6, -1, 0], -10)], [2.4, rests]] }, { next: "table-cards", gun: NO_GUN });
}
{
  // Straight from the heels to the head, on the hands and the toes.
  const seconds = 1.7;
  make("push-ups", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
    const [t] = keys([0, [0]], [0.7, [1]], [0.85, [1]], [1.45, [0]], [seconds, [0]])(time);
    // The body turns around its toes, which are 0.82 m behind the hips.
    const lean = 73 + t * 13;
    const [y, z] = [0.09 + 0.86 * Math.cos((lean * Math.PI) / 180) + 0.06, -0.92 + 0.86 * Math.sin((lean * Math.PI) / 180)];
    const pose = { place: above([0, y, z]), hips: [lean, 0, 0], spine: [-1, 0, 0], chest: [-1, 0, 0], neck: [-10 + t * 4, 0, 0], head: [-14 + t * 4, 0, 0] };
    for (const [side, m] of [["left", 1], ["right", -1]]) {
      pose[`${side}Foot`] = { at: [m * 0.09, 0.15, -0.94], turn: [84, m * 3], knee: [0, -0.6, 0.2], toes: -60 };
      pose[`${side}Hand`] = world(hand([m * 0.25, 0.1, 0.4], [-m * 0.1, 0, 1], [0, -1, 0], [m * 0.6, 0.3, -0.8], -25));
    }
    return pose;
  });
}
{
  // Looks into a mirror, pulls a cheek tight, and draws the blade down one side and then the other.
  const seconds = 6;
  const blade = (x, y) => hand([x, y, 0.2], [0.75, 0.5, -0.1], [0.1, -0.1, -1], [-1, -0.7, 0.1], 55);
  const down = (x, from) => [[from, blade(x, 1.53)], [from + 0.45, blade(x, 1.45)], [from + 0.65, blade(x - 0.04, 1.5)]];
  const rinse = hand([-0.12, 1.04, 0.36], [0.2, -0.4, 0.9], [0, -0.9, 0], [-1, -0.4, 0], 50);
  const pulls = hand([0.13, 1.56, 0.13], [-0.4, 0.8, 0], [-0.9, 0, -0.3], [1, -0.6, 0.2], "flat");
  upper("shave", seconds, { moves: again(seconds, [[0, [0, 5, -10, 18, 6]], [2, [0, 5, -10, 18, 6]], [2.6, [0, 9, 14, 0, 0]], [3.4, [0, 5, -10, -20, -6]], [5, [0, 5, -14, -18, -6]]]), left: again(seconds, [[0, pulls], [2, pulls], [2.6, hand([0.16, 1.1, 0.34], [-0.2, -0.2, 1], [0, -0.9, 0], [1, -0.5, 0], 20)], [3.2, hand([0.16, 1.1, 0.34], [-0.2, -0.2, 1], [0, -0.9, 0], [1, -0.5, 0], 20)]]), right: again(seconds, [...down(0.0, 0.2), ...down(-0.03, 1.1), [2.5, rinse], [2.65, { ...rinse, at: add(rinse.at, [0.05, 0, 0]) }], [2.8, rinse], ...down(-0.09, 3.4), ...down(-0.07, 4.3), [5.3, blade(-0.04, 1.4)]]) }, { repeats: true, blend: 0.4 });
}
/** The top of a bed, and how far beside its middle somebody stands who got up. */
const BED = 0.5;
const BESIDE = 0.8;
const lies = (more) => ({ ...ON_BACK, place: add(ON_BACK.place, [0, BED, 0]), ...more, leftFoot: { ...ON_BACK.leftFoot, at: [0.09, BED + 0.08, 0.88], turn: [-68, 6] }, rightFoot: { ...ON_BACK.rightFoot, at: [-0.05, BED + 0.13, 0.86], turn: [-68, 10], knee: [-0.3, 1, 0] } });
{
  const behind = (m) => hand([m * 0.13, 1.58, -0.13], [-m, 0.25, 0], [-m * 0.1, 0.1, 1], [m, 0.1, 0.2], 10);
  make("lie-in-bed", { part: "whole", seconds: 6, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => lies({ chest: [2 - wave(time / 3) * 1.6, 0, 0], neck: [12, 4, 0], head: [10, 6 + wave(time / 6) * 8, 0], leftHand: behind(1), rightHand: behind(-1) }));
  // Something is wrong: up with a jerk, the legs over the edge on the left, and onto the feet.
  const [seconds, travel] = [1.9, [BESIDE, 0]];
  const start = lies({ neck: [12, 4, 0], head: [10, 6, 0] });
  const y0 = BED + 0.14;
  const place = keys([0, [0, y0, 0.1]], [0.35, [0.04, y0, 0.08]], [0.75, [0.3, BED + 0.13, 0.02]], [1.15, [0.62, 0.6, 0]], [1.5, [BESIDE, 0.76, 0]], [seconds, [BESIDE, 0.84, 0]]);
  const facing = keys([0, [0]], [0.35, [0]], [0.75, [70]], [1.05, [90]], [1.4, [60]], [seconds, [0]]);
  const moves = keys([0, [-88, 2, 12, 10, 0]], [0.35, [-30, 18, 6, 0, 0]], [0.75, [-2, 16, -4, 0, 0]], [1.15, [34, 14, -30, 0, 0]], [1.5, [10, 6, -8, 30, 0]], [seconds, STILL]);
  const left = track([0, start.leftFoot], [0.35, { ...start.leftFoot, at: [0.16, BED + 0.1, 0.72], turn: [-40, 10] }], [0.7, { at: [0.74, 0.42, 0.12], turn: [0, 60], knee: [1, 0.6, 0.3], toes: 0 }], [0.95, { at: [0.86, 0.095, 0.1], turn: [0, 60], knee: [1, 0.3, 0.3], toes: 0 }], [1.45, { at: [0.92, 0.095, 0.05], turn: [0, 40], knee: [0.6, 0, 1], toes: 0 }], [seconds, { ...stands(1, 0.13, -0.05), at: [BESIDE + 0.13, 0.095, -0.05] }]);
  const right = track([0, start.rightFoot], [0.4, { ...start.rightFoot, at: [0.02, BED + 0.12, 0.7], turn: [-40, 0] }], [0.8, { at: [0.7, 0.45, -0.08], turn: [0, 70], knee: [1, 0.6, 0], toes: 0 }], [1.05, { at: [0.82, 0.095, -0.12], turn: [0, 70], knee: [1, 0.3, 0], toes: 0 }], [1.4, { at: [0.76, 0.095, -0.1], turn: [0, 40], knee: [0.6, 0, 1], toes: 0 }], [1.65, { ...stands(-1), at: [BESIDE - 0.13, 0.13, -0.05] }], [seconds, { ...stands(-1), at: [BESIDE - 0.13, 0.095, -0.05] }]);
  const chestHands = (m) => track([0, behind(m)], [0.35, hand([m * 0.32, 1.02, 0.12], [m * 0.2, -0.6, 0.7], [0, -0.8, -0.4], [m, 0, -0.6], 10)], [0.8, hand([m * 0.34, 0.98, 0.04], [m * 0.3, -0.8, 0.2], [0, -0.4, -0.9], [m, 0, -0.7], 0)], [1.2, hand([m * 0.3, 1.1, 0.26], [0, -0.2, 1], [0, -1, 0], [m, -0.7, -0.4], 20)], [seconds, LOOSE[m > 0 ? "leftHand" : "rightHand"]]);
  const [l, r] = [chestHands(1), chestHands(-1)];
  make("jump-out-of-bed", { part: "whole", seconds, travel, next: "idle", blend: 0.15, gun: [[0, "side"]] }, (time) => {
    const back = [-(travel[0] * time) / seconds, 0, 0];
    const move = (it) => ({ ...it, at: add(it.at, back) });
    return { ...trunk(moves(time)), facing: facing(time)[0], place: above(add(place(time), back)), leftFoot: move(left(time)), rightFoot: move(right(time)), leftHand: l(time), rightHand: r(time) };
  });
}
{
  // The wall is where it is for those in cover, and the back leans on it with one foot up.
  const seconds = 8;
  const arms = { left: hand([-0.1, 1.2, 0.2], [-0.9, 0.1, -0.1], [0, -0.5, -0.8], [0.9, -0.7, 0.3], 30), right: hand([0.08, 1.16, 0.24], [0.9, 0.2, -0.1], [0, -0.3, -0.9], [-0.9, -0.7, 0.3], 30) };
  whole("lean-on-wall", seconds, {
    facing: [[0, [180]]], place: (time) => [0, 0.8 + wave(time / 4) * 0.002, 0], moves: again(seconds, [[0, [-12, 6, 8, 0, 0]], [2, [-12, 6, 2, 34, 0]], [3.2, [-12, 6, 2, 34, 0]], [4.4, [-12, 7, 16, 0, 0]], [6, [-12, 6, 2, -30, 0]], [7, [-12, 6, 2, -30, 0]]]),
    leftFoot: [[0, { at: [-0.12, ANKLE, -0.24], turn: [0, 176], knee: [-0.1, 0, -1], toes: 0 }]], rightFoot: [[0, { at: [0.12, 0.42, 0.18], turn: [40, 186], knee: [0.3, 0, -1], toes: 0 }]], left: [[0, arms.left]], right: [[0, arms.right]],
  }, { repeats: true, blend: 0.5, gun: NO_GUN });
}
{
  // They nod to each other, one says what there is to say with a hand to where it was, and a pat on the arm ends it.
  const [seconds, far] = [3.2, 0.85];
  const pats = (t, up) => [t, world(hand([-0.26, 1.32 + up, far - 0.1], [0.2, 0.3, 0.9], [0.9, -0.3, 0.1], [-1, -0.7, 0], 5))];
  const rifle = () => ({ gun: { at: [-0.2, 1.08, 0.18], along: [0.25, -0.6, 0.8], up: [0, 1, 0.3], elbow: [-0.8, -0.8, -0.6] } });
  whole("change-guard", seconds, {
    moves: [[0, STILL], [0.3, [0, 2, 10, 0, 0]], [0.55, [0, 1, -2, 0, 0]], [2, [0, 1, 0, 20, 0]], [2.6, [0, 1, 8, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [1.9, LOOSE.rightHand], pats(2.2, 0.03), pats(2.3, 0), pats(2.42, 0.04), pats(2.54, 0), [seconds, LOOSE.rightHand]],
  }, { partners: [{ animation: "change-guard-other", at: [0, far], turn: 180 }] });
  whole("change-guard-other", seconds, {
    moves: [[0, [0, 2, 6, 0, 4]], [0.5, [0, 2, 12, 0, 0]], [0.75, [0, 1, 0, 0, 0]], [1.2, [0, 1, 0, 46, 0]], [1.6, [0, 1, 0, 10, 0]], [2.6, [0, 3, 8, 0, 0]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.8, LOOSE.leftHand], [1.15, hand([0.5, 1.36, 0.16], [0.9, 0.1, 0.3], [0, -0.7, 0.6], [0.4, -1, 0], 10)], [1.5, hand([0.48, 1.36, 0.18], [0.9, 0.1, 0.3], [0, -0.7, 0.6], [0.4, -1, 0], 10)], [2, LOOSE.leftHand]], more: rifle,
  }, { gun: [[0, "right"]] });
}
{
  // Reads, smiles at something, and holds it to the chest for a moment.
  const seconds = 8;
  const page = (m) => sided(m, [0.1, 1.24, 0.3], [-0.4, 0.5, 0.7], [-0.6, 0.6, -0.4], [1, -1, 0], 45);
  const chest = (m) => sided(m, [0.04, 1.26, 0.18], [-0.8, 0.4, 0.1], [0, 0, -1], [1, -0.7, 0], 20);
  upper("read-letter", seconds, { moves: again(seconds, [[0, [0, 6, 18, 6, 0]], [0.9, [0, 6, 18, -5, 0]], [1.1, [0, 6, 20, 6, 0]], [2, [0, 6, 20, -5, 0]], [2.2, [0, 6, 22, 6, 0]], [3.2, [0, 6, 22, -4, 0]], [4, [0, 4, 14, 0, 8]], [5, [0, -1, -12, 10, 4]], [6.4, [0, -1, -12, 10, 4]]]), left: again(seconds, [[0, page(1)], [4.2, page(1)], [5, chest(1)], [6.4, chest(1)], [7.2, page(1)]]), right: again(seconds, [[0, page(-1)], [4.2, page(-1)], [5, chest(-1)], [6.4, chest(-1)], [7.2, page(-1)]]) }, { repeats: true, blend: 0.4 });
  // Hugs itself, rubs the arms, and the teeth chatter.
  const hugs = (m) => (time) => sided(m, [-0.13, 1.24 + wave(time * 1.5, m > 0 ? 0 : 0.5) * 0.05, m > 0 ? 0.25 : 0.2], [-0.9, 0.4, -0.1], [0, 0, -1], [0.9, -0.8, 0.3], 10);
  upper("shiver", 4, { moves: (time) => [0, 9 + Math.sin(time * 2 * Math.PI * 9) * 0.7, 14 + Math.sin(time * 2 * Math.PI * 11) * 1.2, wave(time / 4) * 14, Math.sin(time * 2 * Math.PI * 8) * 0.8], left: [[0, hugs(1)]], right: [[0, hugs(-1)]] }, { repeats: true, blend: 0.35 });
  const HELD = { ...READY, up: [0, 1, 0] };
  const LOW = { ...LOWERED, up: [0, 1, 0] };
  const brow = (x) => hand([x, 1.63, 0.18], [-0.95, 0.1, 0.1], [0, -0.3, 0.9], [1, -0.1, 0.4], 30);
  upper("wipe-sweat", 2.2, { moves: [[0, STILL], [0.45, [0, 3, 8, 10, 0]], [0.95, [0, 1, 2, -10, 0]], [1.4, [0, -2, -8, 0, 0]], [2.2, STILL]], left: [[0, under(HELD)], [0.45, brow(0.02)], [0.95, brow(0.2)], [1.2, hand([0.34, 1.3, 0.24], [0.3, -0.4, 0.8], [0, -1, 0], [1, -0.4, 0], 0)], [1.32, hand([0.36, 1.1, 0.22], [0.3, -0.8, 0.4], [0, -0.6, -0.6], [1, -0.2, -0.3], -10)], [2.2, under(HELD)]], gun: track([0, HELD], [0.4, LOW], [1.4, LOW], [2.2, HELD]) });
}
