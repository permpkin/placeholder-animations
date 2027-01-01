// On a skateboard, with the left foot ahead. Where the board is, is in src/things.ts. Whoever rides stays in place, and what is passed comes along.
import { PATHS } from "../src/things.ts";
import { animations, make, step, travelling } from "./rig.mjs";
import { acting, again, footOn, landing, oneThen, seenIn } from "./together.mjs";

const NO_GUN = [[0, "side"]];
/** Metres from the ground to the top of the board, and from the sole to the ankle. */
const DECK = 0.11 + 0.095;
/** How far the body is turned to the right of where it goes. */
const SIDE = -72;
const front = (z = 0.2, yaw = -62) => ({ at: [0.02, DECK, z], turn: [0, yaw], knee: [-1, 0, 0.7] });
const back = (z = -0.24) => ({ at: [0.02, DECK, z], turn: [0, -86], knee: [-1, 0, -0.1] });
/** Hips above the board, and a trunk that looks ahead over the left shoulder. */
const RIDES = [[0, 0.84, -0.02], [14, 7, -6, 62, 0]];
const wide = (m, up = 0, ahead = 0) => ({ at: [m * 0.46, 1.2 + up, 0.1 + ahead], fingers: [m, -0.2 + up * 1.5, 0.3], palm: [0, -1, 0.1], elbow: [m * 0.6, -0.8, -0.5], fist: 8 });
const on = (path) => ({ leftFoot: [[0, footOn(path, front())]], rightFoot: [[0, footOn(path, back())]] });
const loop = (seconds) => ({ part: "whole", seconds, repeats: true, blend: 0.3, gun: NO_GUN });
const once = (seconds, next = "skate-ride") => ({ part: "whole", seconds, next, blend: 0.2, gun: NO_GUN });

{
  const seconds = 3;
  make("skate-ride", loop(seconds), acting({
    place: again(seconds, [[0, [0.02, 0.84, -0.02]], [1.5, [-0.03, 0.82, -0.02]]]), moves: again(seconds, [[0, [12, 6, -6, 62, 1]], [0.8, [14, 7, -6, 58, 0]], [1.5, [17, 8, -8, 64, -1]], [2.3, [14, 7, -4, 60, 0]]]), facing: [[0, [SIDE]]],
    ...on(PATHS["skate-ride"].board), leftHand: again(seconds, [[0, wide(1, 0)], [1.5, wide(1, 0.08, 0.05)]]), rightHand: again(seconds, [[0, wide(-1, 0)], [1.5, wide(-1, -0.06, 0.05)]]),
  }));
}
{
  // The left foot stays on the board and turns ahead, while the right one pushes the ground away beside it.
  const seconds = 1.4;
  const { board } = PATHS["skate-push"];
  const pushes = (z, lift, pitch) => ({ ...step(-0.24, z, lift, pitch, -4), knee: [-0.1, 0, 1], toes: pitch > 20 ? -pitch * 0.6 : 0 });
  const hand = (m, up, ahead) => ({ at: [m * 0.38, 1.08 + up, ahead], fingers: [m * 0.3, -0.5, 0.8], palm: [-m * 0.6, -0.6, 0], elbow: [m * 0.7, -0.4, -1], fist: 25 });
  make("skate-push", loop(seconds), acting({
    place: again(seconds, [[0, [-0.03, 0.86, 0.02]], [0.35, [-0.07, 0.78, 0.08]], [0.7, [-0.05, 0.8, 0.12]], [1.05, [-0.02, 0.87, 0.06]]]),
    moves: again(seconds, [[0, [16, 8, -14, 14, 0]], [0.35, [26, 10, -22, 8, 0]], [0.7, [28, 10, -24, 6, 3]], [1.05, [18, 8, -16, 14, 0]]]),
    facing: again(seconds, [[0, [-18]], [0.4, [-6]], [0.7, [-14]], [1.05, [-24]]]),
    leftFoot: [[0, footOn(board, { ...front(0.14, -14), knee: [0.1, 0, 1] })]],
    rightFoot: again(seconds, [[0, pushes(0.12, 0.22, 4)], [0.2, pushes(0.3, 0.02, -6)], [0.28, pushes(0.26, 0, 0)], [0.62, pushes(-0.42, 0, 12)], [0.72, pushes(-0.6, 0.07, 45)], [0.95, pushes(-0.5, 0.3, 50)]]),
    leftHand: again(seconds, [[0, hand(1, 0, -0.1)], [0.3, hand(1, 0, -0.24)], [0.75, hand(1, 0.12, 0.26)]]), rightHand: again(seconds, [[0, hand(-1, 0.04, 0.12)], [0.3, hand(-1, 0.12, 0.26)], [0.75, hand(-1, 0, -0.24)]]),
  }));
}

/** Crouches, snaps the tail, and pulls the knees up. `lands` is when the wheels touch something `high`. */
function jumps(name, seconds, next, { lands, high = 0, starts = 0, flips = false }) {
  const { board } = PATHS[name];
  const pop = starts + 0.45;
  const base = starts === 0 ? 0 : 0.35;
  const level = (y) => 0.84 + y;
  // In a kickflip, the feet leave the board to it and catch it again.
  const air = (foot, m) => (time) => ({ ...footOn(board, foot)(time), ...(flips && time > 0.54 && time < 0.93 ? { at: [m > 0 ? (time < 0.66 ? -0.16 : 0.02) : 0.02, footHeight(time), foot.at[2] * 1.15], turn: [0, foot.turn[1]] } : {}) });
  const footHeight = (time) => DECK + 0.2 + 0.5 * Math.sin((Math.PI * Math.min(1, Math.max(0, (time - 0.5) / 0.6))));
  const feet = flips
    ? { leftFoot: [[0, air(front(), 1)], [0.5, air(front(), 1)], [0.58, air(front(), 1)], [0.66, air(front(), 1)], [0.9, air(front(), 1)], [0.98, footOn(board.slice(-2), { ...front(), at: [0.02, DECK + 0.33, 0.2] })], [lands, footOn(board.slice(-2), front())], [seconds, footOn(board.slice(-2), front())]],
        rightFoot: [[0, air(back(), -1)], [0.5, air(back(), -1)], [0.62, air(back(), -1)], [0.9, air(back(), -1)], [0.98, footOn(board.slice(-2), { ...back(), at: [0.02, DECK + 0.33, -0.24] })], [lands, footOn(board.slice(-2), back())], [seconds, footOn(board.slice(-2), back())]] }
    : on(board);
  make(name, once(seconds, next), acting({
    place: [[0, [0, level(base), -0.02]], [pop - 0.13, [0, level(base) - 0.24, -0.02]], [pop + 0.05, [0, level(base) + 0.06, -0.06]], [pop + 0.32, [0, level(Math.max(base, 0.35)) + 0.3, -0.03]], [lands - 0.08, [0, level(high) + 0.12, -0.01]], [lands + 0.12, [0, level(high) - 0.24, 0]], [Math.min(seconds, lands + 0.42), [0, level(high) - 0.02, -0.02]], [seconds + 0.01, [0, level(high), -0.02]]],
    moves: [[0, RIDES[1]], [pop - 0.13, [40, 14, -26, 58, 0]], [pop + 0.05, [8, 2, 0, 58, 0]], [pop + 0.32, [30, 14, 6, 56, 0]], [lands - 0.08, [16, 8, 4, 60, 0]], [lands + 0.12, [38, 15, -20, 58, 0]], [Math.min(seconds, lands + 0.42), [16, 8, -8, 62, 0]], [seconds + 0.01, RIDES[1]]],
    facing: [[0, [SIDE]]], ...feet,
    leftHand: [[0, wide(1)], [pop - 0.13, wide(1, -0.2, 0.1)], [pop + 0.1, wide(1, 0.35)], [pop + 0.35, wide(1, 0.3, 0.05)], [lands + 0.12, wide(1, 0.08, 0.12)], [seconds + 0.01, wide(1)]],
    rightHand: [[0, wide(-1)], [pop - 0.13, wide(-1, -0.25, -0.1)], [pop + 0.1, wide(-1, 0.25)], [pop + 0.35, wide(-1, 0.36, 0.05)], [lands + 0.12, wide(-1, 0.12, 0.12)], [seconds + 0.01, wide(-1)]],
  }));
}
jumps("skate-jump", 1.8, "skate-ride", { lands: 1.08 });
jumps("skate-kickflip", 1.8, "skate-ride", { lands: 1.12, flips: true });
jumps("skate-jump-to-grind", 1.3, "skate-grind", { lands: 0.95, high: 0.35 });
{
  // Balances with both arms, low over the rail.
  const seconds = 1;
  make("skate-grind", loop(seconds), acting({
    place: again(seconds, [[0, [0.02, 1.11, -0.02]], [0.5, [-0.03, 1.09, -0.01]]]), moves: again(seconds, [[0, [28, 12, -14, 60, 3]], [0.5, [32, 13, -16, 62, -3]]]), facing: [[0, [SIDE]]],
    ...on(PATHS["skate-grind"].board), leftHand: again(seconds, [[0, wide(1, 0.24)], [0.5, wide(1, 0.06)]]), rightHand: again(seconds, [[0, wide(-1, 0.04)], [0.5, wide(-1, 0.24)]]),
  }));
}
{
  const [seconds, lands] = [1.4, 0.78];
  make("skate-grind-land", once(seconds), acting({
    place: [[0, [0.02, 1.11, -0.02]], [0.28, [0, 1.02, -0.02]], [0.42, [0, 1.26, -0.04]], [0.55, [0, 1.3, -0.02]], [lands, [0, 0.82, 0]], [lands + 0.12, [0, 0.62, 0]], [1.15, [0, 0.82, -0.02]], [seconds, RIDES[0]]],
    moves: [[0, [28, 12, -14, 60, 3]], [0.28, [36, 14, -18, 60, 0]], [0.42, [10, 4, 0, 58, 0]], [0.55, [18, 10, 8, 56, 0]], [lands, [20, 10, 0, 58, 0]], [lands + 0.12, [38, 15, -18, 58, 0]], [1.15, [16, 8, -8, 62, 0]], [seconds, RIDES[1]]],
    facing: [[0, [SIDE]]], ...on(PATHS["skate-grind-land"].board),
    leftHand: [[0, wide(1, 0.24)], [0.28, wide(1, -0.05)], [0.5, wide(1, 0.36)], [lands + 0.12, wide(1, 0.08, 0.1)], [seconds, wide(1)]], rightHand: [[0, wide(-1, 0.04)], [0.28, wide(-1, -0.1)], [0.5, wide(-1, 0.32)], [lands + 0.12, wide(-1, 0.12, 0.1)], [seconds, wide(-1)]],
  }));
}
{
  // The board stops at a stone at 0.45 seconds and the body doesn't: two steps that are too short, and then flat on the hands and the belly at 1.2. It gets up as after a blow.
  const [hits, stays, gone] = [1.2, 1.9, 2.55];
  const wakes = animations["wake-up-front"];
  const seconds = stays + wakes.seconds;
  const { board } = PATHS["skate-fall"];
  const lies = seenIn("wake-up-front", [0, 0, gone]);
  const runs = (x, z, lift = 0, pitch = 0) => ({ ...step(x, z, lift, pitch), knee: [0, 0, 1], toes: Math.min(0, -pitch * 0.6) });
  const falls = landing(acting({
    place: [[0, RIDES[0]], [0.35, [0, 0.83, 0.93]], [0.5, [0, 0.86, 1.26]], [0.7, [0, 0.78, 1.66]], [0.9, [0, 0.66, 2.04]], [1.08, [0, 0.4, 2.36]], [hits, [0, 0.18, 2.56]], [hits + 0.1, [0, 0.21, 2.62]], [hits + 0.25, [0, 0.15, 2.65]], [stays, [0, 0.15, 2.65]]],
    moves: [[0, RIDES[1]], [0.35, RIDES[1]], [0.5, [26, 10, -10, 30, 0]], [0.7, [38, 8, -26, 0, 0]], [0.9, [54, 6, -32, 0, 0]], [1.08, [76, -2, -34, 0, 0]], [hits, [88, -6, -24, 0, 0]], [hits + 0.25, [88, -2, 0, 20, 0]], [stays, [88, -2, -8, 40, 0]]],
    facing: [[0, [SIDE]], [0.4, [SIDE]], [0.65, [0]], [stays, [0]]],
    leftFoot: [[0, footOn(board, front())], [0.4, footOn(board, front())], [0.55, runs(0.1, 1.5, 0.12)], [0.65, runs(0.1, 1.78)], [0.88, runs(0.1, 1.78, 0.06, 40)], [1.08, { at: [0.13, 0.36, 1.78], turn: [90, 6], knee: [0.2, -0.6, 1], toes: 0 }], [hits + 0.05, { at: [0.16, 0.42, 1.86], turn: [120, 20], knee: [0.5, -0.5, 0.4], toes: 0 }], [1.6, lies(0).leftFoot]],
    rightFoot: [[0, footOn(board, back())], [0.44, footOn(board, back())], [0.62, runs(-0.1, 1.4, 0.2, 40)], [0.8, runs(-0.1, 1.95, 0.08)], [0.88, runs(-0.1, 2.08)], [1.04, runs(-0.1, 2.06, 0.08, 45)], [hits + 0.05, { at: [-0.2, 0.3, 1.92], turn: [118, -20], knee: [-0.6, -0.5, 0.4], toes: 0 }], [1.55, lies(0).rightFoot]],
    leftHand: [[0, wide(1)], [0.35, wide(1)], [0.55, wide(1, 0.4)], [0.8, wide(1, 0.1, 0.25)], [1.05, { at: [0.2, 1.4, 0.4], fingers: [0, 0.6, 0.8], palm: [0, -0.7, 0.7], elbow: [1, -0.4, 0], fist: 0 }], [hits + 0.05, lies(0).leftHand], [stays, lies(0).leftHand]],
    rightHand: [[0, wide(-1)], [0.35, wide(-1)], [0.6, wide(-1, 0.45)], [0.85, wide(-1, 0, 0.3)], [1.05, { at: [-0.2, 1.4, 0.4], fingers: [0, 0.6, 0.8], palm: [0, -0.7, 0.7], elbow: [-1, -0.4, 0], fist: 0 }], [hits + 0.05, lies(0).rightHand], [stays, lies(0).rightHand]],
  }), hits + 0.1, stays - 0.1, lies(0));
  const travel = [0, gone];
  make("skate-fall", { part: "whole", seconds, travel, next: "idle", blend: 0.15, gun: [[0, "side"], [seconds - 0.25, "right"]] }, travelling(seconds, travel, oneThen(falls, stays, lies, 0.2)));
}
