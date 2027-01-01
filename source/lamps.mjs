// When the lights go out, and at a light switch.
import { HANGS, LOW, UP } from "./fear.mjs";
import { hand, stands, whole } from "./moments.mjs";
import { above, keys, make, step, track, world } from "./rig.mjs";
import { LOOSE } from "./together.mjs";

const STILL = [0, 1, 0, 0, 0];

{
  // Flinches, stands frozen, looks up to where the light was, and then into the dark on both sides with a hand out ahead.
  const seconds = 3;
  const hips = keys([0, [0, 0.84, 0]], [0.12, [0, 0.79, -0.05]], [0.55, [0, 0.79, -0.05]], [0.85, [0, 0.82, -0.03]], [1.3, [0, 0.82, -0.03]], [1.65, [0, 0.77, 0.03]], [2.6, [0, 0.77, 0.03]], [seconds, [0, 0.84, 0]]);
  const moves = keys([0, [0, 1, 0, 0]], [0.12, [6, 9, 10, 0]], [0.5, [5, 8, 8, 0]], [0.85, [-3, -5, -32, 8]], [1.3, [-3, -5, -34, -6]], [1.65, [8, 7, -12, 46]], [1.95, [8, 7, -12, 50]], [2.2, [8, 7, -12, -42]], [2.55, [8, 7, -12, -46]], [seconds, [0, 1, 0, 0]]);
  const FLINCH = { at: [0.2, 1.36, 0.26], fingers: [-0.3, 0.9, 0.2], palm: [-0.1, 0, 1], elbow: [1, -0.8, 0], fist: "open" };
  const GROPES = (x) => ({ at: [x, 1.2, 0.36], fingers: [-0.1, 0.35, 1], palm: [0, -1, 0.35], elbow: [1, -0.6, -0.3], fist: "open" });
  const left = track([0, step(0.13, -0.05, 0, 0, 6)], [1.35, step(0.13, -0.05, 0, 0, 6)], [1.5, step(0.15, 0.06, 0.05, 4, 8)], [1.65, step(0.16, 0.16, 0, 0, 10)], [2.6, step(0.16, 0.16, 0, 0, 10)], [2.75, step(0.15, 0.05, 0.05, 4, 8)], [2.92, step(0.13, -0.05, 0, 0, 6)]);
  const RIGHT = step(-0.13, -0.05, 0, 0, -6);
  const free = track([0, HANGS], [0.14, FLINCH], [0.55, FLINCH], [0.95, HANGS], [1.3, HANGS], [1.7, GROPES(0.26)], [2.1, GROPES(0.3)], [2.45, GROPES(0.12)], [seconds, HANGS]);
  const READY = { ...UP, at: [-0.2, 1.18, 0.2], along: [0.3, -0.1, 0.95] };
  const gun = track([0, LOW], [0.14, UP], [0.55, UP], [0.95, READY], [2.6, READY], [seconds, LOW]);
  const body = ([pitch, up, head, look]) => ({ hips: [pitch, look * 0.1, 0], spine: [up, look * 0.15, 0], chest: [up, look * 0.15, 0], neck: [head * 0.4, look * 0.25, 0], head: [head * 0.6, look * 0.35, 0] });
  make("startled-by-dark", { part: "whole", seconds, next: "idle", blend: 0.08 }, (time) => ({ ...body(moves(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: RIGHT, gun: gun(time), leftHand: free(time) }));
}
{
  // The switch is 1.25 m up, 0.12 m to the right and 0.5 m ahead. It moves down or up at these seconds, and each time a look at the lamp follows.
  const at = (y) => world(hand([-0.125, y, 0.335], [0.02, 0.12, 1], [0.35, -1, 0.1], [-0.8, -1, -0.1], "point"));
  const [HIGH, LOWER] = [at(1.255), at(1.2)];
  const FLIPS = [1.2, 2, 2.7];
  const seconds = 3.8;
  const reaches = [[0, LOOSE.rightHand], [0.45, LOOSE.rightHand], [1, HIGH]];
  whole("try-light-switch", seconds, {
    place: [[0, [0, 0.84, 0]], [0.9, [-0.01, 0.835, 0.03]], [3, [-0.01, 0.835, 0.03]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.5, [2, 4, 8, -10, 0]], [1.15, [4, 5, 8, -8, 0]], [1.3, [4, 5, 6, -8, 0]], [1.55, [0, -3, -30, 6, 0]], [1.75, [0, -3, -30, 6, 0]], [1.95, [4, 5, 6, -8, 0]], [2.1, [5, 6, 6, -8, 0]], [2.3, [0, -3, -32, -4, 0]], [2.48, [0, -3, -32, -4, 0]], [2.65, [6, 6, 8, -8, 0]], [2.9, [3, 2, 0, -8, 0]], [3.1, [-1, -5, -34, 4, 0]], [3.45, [-1, -5, -34, 4, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1)]], rightFoot: [[0, stands(-1)]],
    left: [[0, LOOSE.leftHand]],
    right: [...reaches, [FLIPS[0] - 0.08, HIGH], [FLIPS[0] + 0.02, LOWER], [FLIPS[1] - 0.08, LOWER], [FLIPS[1] + 0.02, HIGH], [FLIPS[2] - 0.08, HIGH], [FLIPS[2] + 0.02, LOWER], [3, LOWER], [3.6, LOOSE.rightHand], [seconds, LOOSE.rightHand]],
  });
  whole("flip-light-switch", 1.4, {
    moves: [[0, STILL], [0.55, [3, 4, 4, -10, 0]], [0.8, [3, 4, 4, -10, 0]], [1.4, STILL]],
    leftFoot: [[0, stands(1)]], rightFoot: [[0, stands(-1)]],
    left: [[0, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.1, LOOSE.rightHand], [0.6, HIGH], [0.64, HIGH], [0.72, LOWER], [0.85, LOWER], [1.3, LOOSE.rightHand], [1.4, LOOSE.rightHand]],
  });
}
