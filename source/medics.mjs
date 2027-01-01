// What people do about wounds: their own, and those of friends who lie there.
import { gait, steps } from "./basics.mjs";
import { beside, hand, kneeling, KNEELS, ON_KNEES, opposite, rests, sided, stands, toKnees, UPRIGHT, upper, whole } from "./moments.mjs";
import { above, add, keys, make, wave, world } from "./rig.mjs";
import { again, LOOSE, ON_BACK } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];

// -- Alone -------------------------------------------------------------------

{
  // The left arm lies before the belly. The right hand goes around it three times, and pulls the end tight with the teeth.
  const seconds = 5;
  const arm = { ...hand([0.1, 1.2, 0.27], [-0.9, 0.05, 0.4], [0, -0.3, -1], [1, -0.4, 0.2], 55) };
  const around = (t) => hand([0.12 + Math.sin(t) * 0.02, 1.25 + Math.cos(t) * 0.09, 0.27 + Math.sin(t) * 0.1], [0.9, 0.1, 0.3], [0, -0.8 * Math.cos(t), -0.6], [-0.8, -0.7, 0], 50);
  const winds = Array.from({ length: 19 }, (_, i) => [1 + i * 0.13, around((i / 6) * 2 * Math.PI)]);
  upper("bandage-arm", seconds, {
    moves: [[0, STILL], [0.5, [0, 6, 20, 10, 0]], [3.4, [0, 6, 20, 12, 0]], [3.8, [0, 9, 26, 14, 6]], [4.2, [0, 2, -8, 14, -8]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.5, arm], [3.4, arm], [3.8, { ...arm, at: [0.08, 1.3, 0.24] }], [4.3, { ...arm, at: [0.08, 1.3, 0.24] }], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.4, hand([-0.2, 1.02, 0.12], [0.3, -0.9, 0.3], [0.9, 0, 0.2], [-0.7, -0.6, -0.8], 45)], [0.7, hand([-0.2, 1.02, 0.12], [0.3, -0.9, 0.3], [0.9, 0, 0.2], [-0.7, -0.6, -0.8], 45)], ...winds, [3.8, hand([-0.04, 1.4, 0.2], [0.8, 0.4, 0.3], [0.2, -0.4, -0.8], [-1, -0.4, 0], 60)], [4.15, hand([-0.24, 1.42, 0.26], [0.7, 0.4, 0.5], [0.2, -0.4, -0.8], [-1, -0.4, 0], 60)], [4.35, hand([-0.24, 1.42, 0.26], [0.7, 0.4, 0.5], [0.2, -0.4, -0.8], [-1, -0.4, 0], 60)], [seconds, LOOSE.rightHand]],
  });
}
/** Something that both hands do at the left thigh, with the knee up. `hands` gives those of one side after some seconds. */
function atThigh(name, seconds, hands, moves) {
  whole(name, seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, KNEELS], [seconds - 0.8, KNEELS], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [0.6, [16, 14, 10, 6, 0]], ...moves, [seconds - 0.8, [14, 12, 0, 0, 0]], [seconds, STILL]],
    ...kneeling(seconds - 0.8), left: [[0, LOOSE.leftHand], ...hands.left.map(([t, it]) => [t, world(it)]), [seconds - 0.2, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], ...hands.right.map(([t, it]) => [t, world(it)]), [seconds - 0.2, LOOSE.rightHand]],
  });
}
{
  const side = (m, up = 0, z = 0.16, x = 0.1) => hand([0.12 + m * x, 0.6 + up, z], [-m * 0.4, -0.3, 0.8], [-m * 0.9, -0.2, 0], [m, -0.1, -0.5], 35);
  const turns = (m) => Array.from({ length: 10 }, (_, i) => [1 + i * 0.3, side(m, (i + (m > 0 ? 0 : 1)) % 2 ? 0.07 : -0.05, 0.14 + (i % 3) * 0.03)]);
  atThigh("bandage-leg", 5.4, { left: [[0.7, side(1)], ...turns(1), [4.1, side(1, 0.03, 0.16, 0.16)], [4.4, side(1, 0.03, 0.16, 0.16)]], right: [[0.7, side(-1)], ...turns(-1), [4.1, side(-1, 0.03, 0.16, 0.2)], [4.4, side(-1, 0.03, 0.16, 0.2)]] }, [[2, [18, 15, 12, 4, 0]], [3.2, [16, 14, 8, 8, 0]], [4.1, [12, 8, -4, 0, 4]]]);
  // Around the thigh, and then a stick is turned three times until it hurts.
  const stick = (t) => hand([0.1 + Math.sin(t) * 0.07, 0.7, 0.16 + Math.cos(t) * 0.07], [0.5, -0.8, 0.3], [0.8, 0.3, 0], [-1, 0.2, -0.3], 60);
  const twists = Array.from({ length: 13 }, (_, i) => [1.7 + i * 0.13, stick((i / 4) * 2 * Math.PI)]);
  atThigh("tighten-tourniquet", 5, { left: [[0.7, side(1)], [1.1, side(1, -0.05)], [1.4, side(1, 0.05, 0.16, 0.18)], [1.7, side(1)], [4, side(1)]], right: [[0.7, side(-1)], [1.1, side(-1, -0.05)], [1.4, side(-1, 0.05, 0.16, 0.2)], ...twists, [3.6, stick(0)], [4, stick(0)]] }, [[1.4, [12, 10, 6, 0, 0]], [2.2, [18, 15, 10, 4, 0]], [3.2, [10, 6, -26, -8, 6]], [3.7, [12, 8, -20, 6, -4]]]);
  // Pulls a cap off with the teeth, stabs the thigh, holds it there, and breathes out.
  const mouth = hand([-0.03, 1.46, 0.2], [0.7, 0.5, 0.3], [0.3, -0.4, -0.8], [-1, -0.6, 0], 65);
  const high = hand([0.02, 0.98, 0.22], [0.6, -0.4, 0.5], [0.4, -0.7, 0.4], [-1, 0.3, -0.2], 70);
  const deep = hand([0.08, 0.63, 0.18], [0.6, -0.6, 0.4], [0.4, -0.5, 0.5], [-1, 0.4, -0.2], 70);
  whole("inject-painkiller", 4, {
    place: [[0, [0, 0.84, 0]], [0.6, KNEELS], [3.2, KNEELS], [4, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, [8, 8, 4, 0, 0]], [1, [8, 6, 10, -6, 0]], [1.15, [8, 6, -6, 14, 0]], [1.45, [10, 10, 14, 6, 0]], [1.6, [14, 14, 16, 6, 0]], [2.1, [12, 10, -18, 0, 4]], [2.8, [10, 8, 4, 0, 0]], [4, STILL]],
    ...kneeling(3.2), left: [[0, LOOSE.leftHand], [0.8, world(side(1, 0.02, 0.24, 0.12))], [3, world(side(1, 0.02, 0.24, 0.12))], [3.8, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.5, hand([-0.2, 1.02, 0.12], [0.3, -0.9, 0.3], [0.9, 0, 0.2], [-0.7, -0.6, -0.8], 45)], [0.95, mouth], [1.05, mouth], [1.4, world(high)], [1.5, world(deep)], [2.7, world(deep)], [3, world(high)], [3.8, LOOSE.rightHand]],
  });
}

// -- Lying and sitting with a wound --------------------------------------------

const holdsSide = (up = 0) => hand([0.03, 1.08 + up, 0.2], [-1, -0.1, 0.05], [0, 0, -1], [1, -0.4, 0.2], 25);
const LIES = { ...ON_BACK, hips: [-86, 0, 0], leftFoot: { at: [0.17, 0.095, 0.62], turn: [0, 14], knee: [0.3, 1, 0] } };
/** On the back, awake. `aches` is how far the head and the chest come up. */
const awake = (time, aches, right) => {
  const pose = { ...LIES, chest: [2 + aches * 10 - wave(time / 2) * 1.5, 0, 3], neck: [2 + aches * 14, 8 * (1 - aches), 0], head: [2 + aches * 14, 14 * (1 - aches) + wave(time / 3) * 5, 4] };
  return { ...pose, leftHand: holdsSide(), rightHand: right ?? pose.rightHand };
};
make("lie-wounded", { part: "whole", seconds: 6, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => awake(time, keys([0, [0]], [3.4, [0]], [3.9, [1]], [4.6, [0.8]], [5.2, [0]], [6, [0]])(time)[0]));
make("reach-for-help", { part: "whole", seconds: 4, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
  const [t] = keys([0, [0.3]], [0.6, [1]], [1.7, [1]], [2.2, [0.2]], [2.8, [0.9]], [3.4, [0.8]], [4, [0.3]])(time);
  return awake(time, 0.3 + t * 0.7, { at: [-0.22, 1.42 + t * 0.08, 0.2 + t * 0.2], fingers: [0.1, 0.3, 1], palm: [0.6, -0.3, 0.2], elbow: [-1, -0.4, 0], fist: 25 - t * 30 });
});
/** With the back against something 0.32 m behind, one knee up, and a gun in one hand. */
const SITS = {
  place: [0, 0.12, -0.12], moves: [-14, 8, -4, 0, 0],
  leftFoot: { at: [0.2, 0.095, 0.42], turn: [0, 14], knee: [0.3, 1, 0.3] }, rightFoot: { at: [-0.14, 0.09, 0.74], turn: [-62, -16], knee: [-0.3, 1, 0.1] },
};
const UP = { at: [-0.19, 1.34, 0.3], along: [0.1, 0.08, 1], up: [0, 1, 0], elbow: [-1, -0.6, -0.2] };
whole("sit-wounded", 5, {
  place: [[0, SITS.place]], moves: again(5, [[0, SITS.moves], [1.6, add(SITS.moves, [0, 1, 4, 0, 5])], [2.2, add(SITS.moves, [0, 0, -4, 10, 0])], [3.5, add(SITS.moves, [0, 1, 2, -10, 0])]]),
  leftFoot: [[0, SITS.leftFoot]], rightFoot: [[0, SITS.rightFoot]], left: [[0, holdsSide()]], more: (time) => ({ gun: { ...UP, at: add(UP.at, [0, wave(time / 2.5) * 0.006, 0]) } }),
}, { repeats: true, blend: 0.4, gun: [[0, "right"]] });
whole("slump-down", 1.8, {
  place: [[0, [0, 0.84, 0]], [0.35, [0, 0.8, -0.1]], [0.8, [0, 0.55, -0.12]], [1.25, [0, 0.14, -0.12]], [1.35, [0, 0.13, -0.12]], [1.8, SITS.place]],
  moves: [[0, STILL], [0.35, [-4, 4, 10, 0, 0]], [0.8, [-8, 6, -14, 0, 4]], [1.25, [-14, 14, 14, 0, 0]], [1.8, SITS.moves]],
  leftFoot: [[0, stands(1)], [0.3, stands(1)], [0.55, { ...stands(1, 0.17, 0.2), at: [0.17, 0.14, 0.2] }], [0.8, stands(1, 0.18, 0.38, 12)], [1.8, SITS.leftFoot]],
  rightFoot: [[0, stands(-1)], [0.6, stands(-1)], [0.85, stands(-1, 0.14, 0.12)], [1.15, { at: [-0.14, 0.13, 0.45], turn: [-20, -12], knee: [-0.3, 1, 0.3] }], [1.4, SITS.rightFoot]],
  left: [[0, LOOSE.leftHand], [0.3, holdsSide()]],
  more: (time) => ({ gun: { ...UP, at: keys([0, [-0.19, 1.1, 0.14]], [1, [-0.26, 1.08, 0.18]], [1.8, UP.at])(time), along: keys([0, [0.35, -0.6, 0.7]], [1, [0, -0.3, 1]], [1.8, UP.along])(time) } }),
}, { next: "sit-wounded", gun: [[0, "right"]], blend: 0.2 });

// -- Friends -----------------------------------------------------------------

/** Above the chest of the one who lies there, on both knees. */
const OVER = [0, 0.47, 0.02];
const press = (m, x, z, up = 0.27) => world(hand([x + m * 0.06, up, z], [-m * 0.6, -0.3, 0.7], [-m * 0.2, -1, 0], [m, 0.2, -0.3], 10));
{
  // Has a look, presses on the wound with both hands, cuts the clothes open, wraps something around it, and pats the shoulder.
  const seconds = 7;
  const roll = (i) => [[3.2 + i * 0.5, press(1, 0.02 + i * 0.02, 0.62, 0.3)], [3.45 + i * 0.5, press(1, 0.02, 0.44, 0.34)]];
  whole("treat-wounded", seconds, {
    place: [[0, [0, 0.84, 0]], [0.8, OVER], [6, OVER], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.8, [22, 14, 0, -20, 0]], [1.3, [26, 16, 6, 6, 0]], [2.4, [28, 17, -10, -30, 0]], [3, [24, 15, 8, 6, 0]], [4.8, [24, 15, 8, 4, 0]], [5.2, [22, 13, -8, -26, 4]], [5.8, [20, 12, -6, -26, -2]], [seconds, STILL]],
    ...toKnees(6), left: [[0, LOOSE.leftHand], [1, press(1, 0, 0.5, 0.36)], [1.3, press(1, 0, 0.5)], [2.5, press(1, 0, 0.5)], ...roll(0), ...roll(1), ...roll(2), [5, press(1, 0.02, 0.5)], [5.8, press(1, 0.02, 0.5)], [6.7, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [1, press(-1, 0, 0.52, 0.38)], [1.3, press(-1, 0, 0.52, 0.29)], [2.4, press(-1, 0, 0.52, 0.29)], [2.75, hand([-0.24, 1.0, 0.02], [0.2, -0.9, 0.1], [0.9, 0, 0], [-0.7, -0.4, -1], 45)], [3.1, press(-1, 0, 0.5)], [4.9, press(-1, 0, 0.5)], ...[5.15, 5.45].flatMap((t) => [[t, press(-1, -0.2, 0.46, 0.36)], [t + 0.14, press(-1, -0.2, 0.46, 0.27)]]), [5.8, press(-1, -0.2, 0.46, 0.34)], [6.7, LOOSE.rightHand]],
  }, { partners: beside("treat-wounded-treated") });
  const hurts = keys([0, [0]], [0.8, [0.3]], [1.25, [0.2]], [1.4, [1]], [2.4, [0.7]], [3, [0]], [3.4, [0.5]], [3.7, [0.2]], [4.4, [0.5]], [5, [0.1]], [seconds, [0]]);
  make("treat-wounded-treated", { part: "whole", seconds, next: "lie-wounded", gun: NO_GUN, blend: 0.4 }, (time) => {
    const [t] = hurts(time);
    const pose = awake(time, t, world(hand([-0.42, 0.09 + t * 0.03, 0.02], [-0.2, 0, 1], [0, -1, 0], [-1, 0, -0.3], 25 + t * 50)));
    return { ...pose, leftHand: world(hand([0.42, 0.09 + t * 0.02, -0.02], [0.2, 0, 1], [0, -1, 0], [1, 0, -0.3], 25 + t * 50)) };
  });
}
{
  // Two rounds of ten, with an ear at the mouth in between.
  const seconds = 9.2;
  const beats = [1.1, 5.6].flatMap((from) => Array.from({ length: 10 }, (_, i) => from + i * 0.3));
  const down = keys([0, [0]], [0.95, [0]], ...beats.flatMap((t) => [[t, [0]], [t + 0.13, [1]]]).concat([[8.7, [0]]]).sort(([a], [b]) => a - b));
  const on = (m) => (time) => press(m, m * -0.05, 0.5 + (m > 0 ? 0.01 : 0), (m > 0 ? 0.29 : 0.32) - down(time)[0] * 0.05);
  const holds = (m) => [[0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.95, on(m)], [2.5, on(m)], [4.1, on(m)], [4.5, press(m, -0.1 + m * 0.08, 0.4, 0.26)], [5.1, press(m, -0.1 + m * 0.08, 0.4, 0.26)], [5.5, on(m)], [7, on(m)], [8.4, on(m)], [9, LOOSE[m > 0 ? "leftHand" : "rightHand"]]];
  whole("chest-compressions", seconds, {
    place: (time) => { const y = keys([0, [0.84, 0]], [0.85, [0.5, 0.08]], [4.1, [0.5, 0.08]], [4.5, [0.42, 0]], [5.1, [0.42, 0]], [5.5, [0.5, 0.08]], [8.3, [0.5, 0.08]], [seconds, [0.84, 0]])(time); return [0, y[0] - down(time)[0] * 0.02, y[1]]; },
    moves: (time) => add(keys([0, STILL], [0.85, [26, 10, 4, 0, 0]], [4.1, [26, 10, 4, 0, 0]], [4.5, [48, 26, -14, 50, -10]], [5.1, [48, 26, -14, 50, -10]], [5.5, [26, 10, 4, 0, 0]], [8, [26, 10, 0, -30, 0]], [8.4, [20, 8, 8, 0, 0]], [seconds, STILL])(time), [down(time)[0] * 3, down(time)[0] * 2, 0, 0, 0]),
    ...toKnees(8.3), left: holds(1), right: holds(-1),
  }, { partners: beside("chest-compressions-given") });
  make("chest-compressions-given", { part: "whole", seconds, next: "lying-on-back", gun: NO_GUN, blend: 0.2 }, (time) => {
    const [t] = down(time);
    return { ...ON_BACK, place: add(ON_BACK.place, [0, -t * 0.012, 0]), chest: add(ON_BACK.chest, [-t * 4, 0, 0]), head: add(ON_BACK.head, [-t * 5, 0, 0]) };
  });
}
{
  // Reaches down to somebody who sits up, takes the hand, and leans back until both stand.
  const [seconds, far, gets] = [2.6, 0.98, 0.36];
  const grasp = keys([0, [-0.05, 0.86, 0.56]], [1, [-0.05, 0.84, 0.56]], [1.6, [-0.05, 1.0, 0.45]], [2.1, [-0.05, 1.1, 0.34]], [seconds, [-0.05, 1.1, 0.34]]);
  const pulls = (time) => world(hand(grasp(time), [0.2, -0.3, 0.9], [0.95, 0, -0.2], [-0.8, -0.8, 0], 50));
  const steadies = (time) => world(hand(add(grasp(time), [0.12, 0.04, 0.05]), [-0.2, -0.2, 0.9], [-0.9, -0.1, 0], [0.9, -0.6, 0], 45));
  whole("pull-up-friend", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, [0, 0.76, 0.02]], [1, [0, 0.74, 0.02]], [1.7, [0, 0.76, -0.14]], [2.2, [0, 0.82, -0.06]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, [30, 14, -8, 0, 0]], [1, [30, 14, -8, 0, 0]], [1.7, [2, 4, 6, 0, 0]], [2.2, [2, 2, 4, 0, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1)], [0.15, stands(1)], [0.3, { ...stands(1, 0.16, 0.1), at: [0.16, 0.14, 0.1] }], [0.45, stands(1, 0.18, 0.2, 10)], [2.2, stands(1, 0.18, 0.2, 10)], [2.35, { ...stands(1), at: [0.14, 0.13, 0.05] }], [2.5, stands(1)]],
    rightFoot: [[0, stands(-1)], [0.4, stands(-1)], [0.55, { ...stands(-1), at: [-0.15, 0.13, -0.12] }], [0.7, stands(-1, 0.16, -0.2, 16)], [2.4, stands(-1, 0.16, -0.2, 16)], [seconds, stands(-1)]],
    right: [[0, LOOSE.rightHand], [0.6, pulls], [1.4, pulls], [2.2, pulls], [seconds, LOOSE.rightHand]], left: [[0, LOOSE.leftHand], [0.9, LOOSE.leftHand], [1.2, steadies], [2.1, steadies], [seconds, LOOSE.leftHand]],
  }, { partners: [{ animation: "pull-up-friend-pulled", at: [0, far], turn: 180 }] });
  const held = (time) => opposite(far, pulls(time));
  whole("pull-up-friend-pulled", seconds, {
    place: [[0, [0, 0.14, 0.1]], [0.6, [0, 0.13, 0.06]], [1, [0, 0.16, 0.08]], [1.5, [0, 0.46, 0.2]], [2.1, [0, 0.8, gets]], [seconds, [0, 0.84, gets]]],
    moves: [[0, [-86, 2, 4, 8, 0]], [0.6, [-24, 16, 14, 0, 0]], [1, [-8, 16, -6, 0, 0]], [1.5, [28, 14, -14, 0, 0]], [2.1, [8, 6, 6, 0, 0]], [seconds, STILL]],
    leftFoot: [[0, LIES.leftFoot], [0.7, stands(1, 0.15, 0.46, 10)], [2, stands(1, 0.15, 0.46, 10)], [2.2, { ...stands(1, 0.14, 0.4), at: [0.14, 0.13, 0.4] }], [2.4, stands(1, 0.13, gets - 0.05)]],
    rightFoot: [[0, ON_BACK.rightFoot], [0.5, { at: [-0.18, 0.13, 0.55], turn: [-20, -14], knee: [-0.4, 1, 0.2] }], [0.9, stands(-1, 0.15, 0.3, 8)], [seconds, stands(-1, 0.13, gets - 0.05)]],
    right: [[0, world(ON_BACK.rightHand)], [0.6, held], [1.4, held], [2.2, held], [seconds, { ...LOOSE.rightHand }]],
    left: [[0, holdsSide()], [0.5, world(hand([0.36, 0.1, -0.15], [0.4, 0, -0.9], [0, -1, 0], [1, 0.3, -0.5], 5))], [1.3, world(hand([0.36, 0.1, -0.12], [0.4, 0, -0.9], [0, -1, 0], [1, 0.3, -0.5], 5))], [1.8, holdsSide()], [seconds, holdsSide()]],
  }, { travel: [0, gets], blend: 0.35 });
}
{
  // The one on the left hops along on one leg, with an arm around the neck of the other one.
  const [seconds, travel, apart] = [1.2, [0, 0.84], 0.4];
  const look = { ...steps.walk, seconds, speed: 0.7, front: 0.24 };
  const walks = gait({ ...look, hips: -0.05 });
  const limps = gait({ ...look, hips: -0.08, hurt: { m: 1, from: 0.12, stance: 0.4, front: 0.1, lurch: 5, dip: 0.03 } });
  const without = ({ leftUpperArm, leftLowerArm, leftShoulder, rightUpperArm, rightLowerArm, rightShoulder, ...pose }) => pose;
  const facts = { part: "whole", seconds, travel, repeats: true, blend: 0.35, gun: NO_GUN };
  make("help-walk", { ...facts, partners: [{ animation: "help-walk-helped", at: [apart, 0], turn: 0 }] }, (time) => {
    const pose = without(walks(time));
    return { ...pose, hips: add(pose.hips, [2, 0, 4]), spine: add(pose.spine, [3, 0, 0]), head: add(pose.head, [0, 14 * Math.max(0, wave(time / seconds)), 0]), leftHand: world(hand([apart + 0.12, 1.02, -0.13], [0.9, 0, 0.3], [0, 0.1, 1], [0.6, -0.4, -1], 35)), rightHand: world(hand([-0.13, 1.26, 0.2], [0.5, 0.8, 0.1], [0.2, 0, -1], [-1, -0.8, 0.2], 50)) };
  });
  make("help-walk-helped", facts, (time) => {
    const pose = without(limps(time));
    return { ...pose, hips: add(pose.hips, [4, 0, 5]), spine: add(pose.spine, [6, 0, 3]), chest: add(pose.chest, [6, 0, 3]), neck: add(pose.neck, [6, 0, 0]), head: add(pose.head, [10, -6, 0]), rightHand: world(hand([-apart - 0.1, 1.38, 0.12], [-0.5, -0.8, 0.3], [0.2, -0.2, -1], [-0.7, 0.4, -0.3], 35)), leftHand: holdsSide(-0.02) };
  });
}
