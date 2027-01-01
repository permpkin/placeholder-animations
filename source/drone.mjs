// Flying a drone with a box in both hands that has a stick for each thumb.
import { make, wave } from "./rig.mjs";
import { acting, again, treads } from "./together.mjs";

/** Looks up at where it is, steers with the whole body, checks the screen, and follows it from one side to the other. */
const SECONDS = 9;
const thumbs = (m) => (time) => {
  const nudge = wave(time * 0.9 + m * 0.15) * 0.6 + wave(time * 2, m * 0.3) * 0.4;
  return { at: [m * 0.115, 1.13 + nudge * 0.004, 0.25], fingers: [-m * 0.3, 0.12 + nudge * 0.05, 0.95], palm: [-m * 0.9, 0.15, -0.3], elbow: [m, -0.9, -0.3], fist: 48 + nudge * 6 };
};
make("use-drone", { part: "whole", seconds: SECONDS, repeats: true, blend: 0.4, gun: [[0, "side"]] }, acting({
  place: again(SECONDS, [[0, [0, 0.83, 0]], [1.6, [0.04, 0.825, 0]], [3, [0.02, 0.83, 0]], [4.4, [-0.045, 0.82, 0.01]], [6, [-0.02, 0.83, -0.02]], [7.4, [0, 0.83, 0]]]),
  moves: again(SECONDS, [[0, [2, 4, 18, 0, 0]], [0.7, [2, 4, 20, 0, 0]], [1.2, [-3, -4, -20, 14, -3]], [2.4, [-4, -5, -26, 30, -5]], [3.1, [-2, -2, -16, 20, -2]], [3.5, [2, 4, 18, 2, 0]], [4, [2, 4, 18, 0, 0]], [4.5, [-3, -4, -22, -16, 4]], [5.8, [-4, -6, -28, -34, 7]], [6.5, [-5, -7, -32, -8, 2]], [7.2, [-4, -5, -24, 6, 0]], [7.9, [2, 4, 16, 0, 0]]]),
  leftFoot: treads(1, [0.14, 0]), rightFoot: treads(-1, [-0.14, -0.08, -14]),
  leftHand: [[0, thumbs(1)]], rightHand: [[0, thumbs(-1)]],
}));
