// What somebody does alone to pass the time or to keep fit, mostly because a routine says so. All of it goes on until something else begins.
import { add, keys, step, wave, world } from "./rig.mjs";
import { hand, stands, whole } from "./moments.mjs";
import { again, LOOSE } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const GOES_ON = { repeats: true, gun: NO_GUN, blend: 0.35 };
/** From 0 to 1 and back in each round. */
const swell = (time, seconds, shift = 0) => 0.5 - Math.cos(2 * Math.PI * (time / seconds + shift)) / 2;
/** Both hands, from what the left one does with 1 and the right one with -1. */
const both = (of) => ({ left: [[0, of(1)]], right: [[0, of(-1)]] });

{
  // Apart with the arms over the head, and together with the arms down, with a small hop to each.
  const seconds = 1.1;
  const hop = (time) => Math.abs(wave(time / seconds)) * 0.06;
  const foot = (m) => (time) => {
    const wide = swell(time, seconds);
    return { ...step(m * (0.1 + wide * 0.2), -0.05, hop(time) * 0.9, hop(time) * 160, m * (6 + wide * 8)), knee: [m * (0.1 + wide * 0.3), 0, 1] };
  };
  const arm = (m) => (time) => {
    const way = (12 + swell(time, seconds) * 148) * (Math.PI / 180);
    const out = [m * Math.sin(way), -Math.cos(way), 0.08];
    return { at: [m * 0.18 + out[0] * 0.45, 1.39 + out[1] * 0.45, 0.02], fingers: out, palm: [m * Math.cos(way) * -1, -Math.sin(way), 0.1], elbow: [m * 0.3, -0.2, -1], fist: "flat" };
  };
  whole("jumping-jacks", seconds, {
    place: (time) => [0, 0.81 + hop(time), -0.03], moves: (time) => [1, 1, -4 + swell(time, seconds) * -4, 0, 0],
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]], ...both(arm),
  }, { ...GOES_ON, blend: 0.25 });
}
{
  // Down with the arms stretched out ahead, a moment there, and up.
  const seconds = 2.4;
  const down = keys([0, [0]], [0.95, [1]], [1.2, [1]], [2, [0]], [seconds, [0]]);
  const arm = (m) => (time) => {
    const [t] = down(time);
    return { at: [m * (0.27 - t * 0.08), 1.0 + t * 0.62, 0.05 + t * 0.3], fingers: [-m * 0.05 * t, -1 + t * 1.6, 0.1 + t * 0.7], palm: [-m * (1 - t), -t, 0], elbow: [m, -0.4, -0.6 + t * 0.4], fist: "flat" };
  };
  whole("squats", seconds, {
    place: (time) => [0, 0.835 - down(time)[0] * 0.39, -0.05 - down(time)[0] * 0.2], moves: (time) => { const [t] = down(time); return [t * 30, 1 + t * 8, -t * 26, 0, 0]; },
    leftFoot: [[0, stands(1, 0.19, -0.05, 18)]], rightFoot: [[0, stands(-1, 0.19, -0.05, 18)]], ...both(arm),
  }, GOES_ON);
}
{
  // On the back with the knees up and the hands behind the head, and up to the knees.
  const seconds = 2.6;
  const up = keys([0, [0]], [0.2, [0]], [1.05, [1]], [1.3, [1]], [2.3, [0]], [seconds, [0]]);
  const foot = (m) => ({ at: [m * 0.13, 0.095, 0.46], turn: [0, m * 6], knee: [m * 0.1, 1, 0.2], toes: 0 });
  const behind = (m) => hand([m * 0.17, 1.55, -0.07], [-m * 0.9, 0.35, -0.2], [-m * 0.1, 0.1, 1], [m, 0.3, 0.3], 10);
  whole("sit-ups", seconds, {
    place: (time) => [0, 0.14, -0.05 + up(time)[0] * 0.02],
    moves: (time) => { const [t] = up(time); return [-82 + t * 52, t * 24, 8 + t * 14, 0, 0]; },
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]], left: [[0, behind(1)]], right: [[0, behind(-1)]],
  }, { ...GOES_ON, blend: 0.6 });
}
{
  // Against nobody: two quick ones, a duck, and a long one with the whole body behind it. The feet never quite rest.
  const seconds = 4;
  const guard = (m) => hand([m * 0.12, 1.4, 0.2], [-m * 0.35, 0.85, 0.3], [-m, 0, -0.3], [m * 0.7, -1, 0], 76);
  const jab = (m, out) => hand([m * 0.05, 1.41, out], [-m * 0.1, 0, 1], [0, -1, 0], [m, -0.5, 0], 80);
  const blow = (m, times, out) => again(seconds, [[0, guard(m)], ...times.flatMap((at) => [[at - 0.14, guard(m)], [at, jab(m, out)], [at + 0.06, jab(m, out)], [at + 0.26, guard(m)]]), [seconds - 0.02, guard(m)]]);
  const BASE = [6, 6, 0, 0, 0];
  whole("shadow-box", seconds, {
    place: (time) => { const [duck] = keys([0, [0]], [1.65, [0]], [1.95, [1]], [2.3, [0]], [seconds, [0]])(time); return [wave(time / 2) * 0.04, 0.79 + Math.abs(wave(time)) * 0.015 - duck * 0.13, keys([0, [0]], [2.55, [0]], [2.75, [0.08]], [3.1, [0]], [seconds, [0]])(time)[0]]; },
    moves: again(seconds, [[0, BASE], [0.6, [8, 8, 0, 0, 0]], [1.1, [8, 8, 0, 0, 0]], [1.6, BASE], [1.95, [20, 16, -16, 0, 10]], [2.3, BASE], [2.75, [13, 10, -8, 0, 0]], [3.2, BASE], [seconds - 0.02, BASE]]),
    more: (time, pose) => {
      const [turn] = keys([0, [0]], [0.45, [0]], [0.6, [-22]], [0.85, [0]], [1.1, [-22]], [1.4, [0]], [2.45, [-14]], [2.75, [34]], [3.15, [0]], [seconds, [0]])(time);
      return { hips: add(pose.hips, [0, -8 + turn * 0.4, 0]), chest: add(pose.chest, [0, turn * 0.6, 0]), head: add(pose.head, [0, 8 - turn, 0]) };
    },
    leftFoot: [[0, stands(1, 0.13, 0.14, 4)]], rightFoot: [[0, stands(-1, 0.16, -0.2, 34)]],
    left: blow(1, [0.6, 1.1], 0.4), right: blow(-1, [2.75], 0.42),
  }, GOES_ON);
}
{
  const breathes = (time, seconds) => wave(time / seconds);
  whole("stand-at-attention", 6, {
    place: (time) => [0, 0.845 + breathes(time, 3) * 0.001, -0.04], moves: (time) => [-1, -2 - breathes(time, 3) * 0.6, 3, 0, 0],
    leftFoot: [[0, stands(1, 0.07, -0.05, 20)]], rightFoot: [[0, stands(-1, 0.07, -0.05, 20)]],
    ...both((m) => hand([m * 0.25, 0.93, 0], [0, -1, 0], [-m, 0, 0], [m * 0.4, 0, -1], 45)),
  }, GOES_ON);
  // The hands on the back, the feet apart, and a look to each side now and then.
  whole("stand-at-ease", 8, {
    place: (time) => [breathes(time, 8) * 0.012, 0.825, -0.04],
    moves: again(8, [[0, [0, -1, 2, 0, 0]], [1.6, [0, -1, 2, 0, 0]], [2.4, [0, -1, 2, 34, 0]], [3.5, [0, -1, 2, 34, 0]], [4.4, [0, -1, 2, -30, 0]], [5.6, [0, -1, 2, -30, 0]], [6.4, [0, -1, 2, 0, 0]]]),
    leftFoot: [[0, stands(1, 0.2, -0.05, 12)]], rightFoot: [[0, stands(-1, 0.2, -0.05, 12)]],
    left: [[0, hand([0.09, 1.02, -0.2], [-0.95, -0.25, -0.1], [0, 0.1, -1], [1, 0, -0.7], 30)]], right: [[0, hand([-0.09, 1.0, -0.24], [0.95, -0.25, -0.1], [0, 0.1, -1], [-1, 0, -0.7], 30)]],
  }, GOES_ON);
}
{
  // Cross-legged on the ground with the hands on the knees, and nothing but slow breath.
  const seconds = 6;
  const foot = (m) => ({ at: [m * -0.13, 0.13, 0.3 + (m > 0 ? 0.09 : 0)], turn: [20, m * -62], knee: [m, 0.25, 0.7], toes: 0 });
  whole("meditate", seconds, {
    place: [[0, [0, 0.13, 0]]], moves: (time) => [-6, 5 - wave(time / seconds) * 1.4, 8 + wave(time / seconds) * 1.5, 0, 0],
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]],
    ...both((m) => world(hand([m * 0.33, 0.32, 0.2], [m * 0.35, -0.1, 0.9], [0, 1, 0], [m, -0.2, -0.6], "pinch"))),
  }, { ...GOES_ON, blend: 0.6 });
}
{
  // The left hand runs along the neck, the right one strikes across the belly, and the head goes along.
  const [seconds, beat] = [3.2, 0.4];
  const neck = (time) => hand([0.42 - swell(time, 1.6) * 0.12, 1.33 + swell(time, 1.6) * -0.05, 0.22], [-0.2, 0.7, 0.4], [-0.6, 0.2, -0.7], [0.5, -1, 0], "claw");
  const strum = (time) => hand([-0.08 + wave(time / beat) * 0.02, 1.06 + wave(time / beat) * 0.09, 0.2], [0.85, -0.3, 0.2], [0, -0.2, -1], [-1, -0.3, 0.1], "pinch");
  whole("air-guitar", seconds, {
    place: (time) => [wave(time / seconds) * 0.03, 0.79 - Math.abs(wave(time / beat / 2)) * 0.02, -0.03],
    moves: (time) => [-4 + swell(time, seconds) * 12, 2, 6 + wave(time / beat) * 13, wave(time / seconds) * 10, 5],
    leftFoot: [[0, stands(1, 0.22, 0.06, 18)]], rightFoot: [[0, stands(-1, 0.2, -0.16, 26)]], left: [[0, neck]], right: [[0, strum]],
  }, GOES_ON);
}
{
  // One leg far ahead and a deep lean into it, then the other one.
  const seconds = 8;
  const side = keys([0, [0]], [0.7, [1]], [3.1, [1]], [3.7, [0]], [4, [0]], [4.7, [-1]], [7.1, [-1]], [7.7, [0]], [seconds, [0]]);
  const goes = (m) => (time) => {
    const t = side(time)[0] * m;
    const lift = Math.abs(t) > 0.02 && Math.abs(t) < 0.98 ? Math.sin(Math.abs(t) * Math.PI) * 0.05 : 0;
    return t >= 0 ? { ...step(m * 0.13, -0.05 + t * 0.42, lift, 0, m * 6), knee: [m * 0.1, 0, 1] } : { at: [m * 0.13, 0.095 + -t * 0.07 + lift, -0.05 + t * 0.4], turn: [-t * 42, m * 6], knee: [m * 0.1, 0, 1], toes: t * 38 };
  };
  whole("stretch-legs", seconds, {
    place: (time) => { const t = Math.abs(side(time)[0]); return [0, 0.84 - t * 0.21, -0.02 + t * 0.06 + (t > 0.95 ? wave(time) * 0.008 : 0)]; },
    moves: (time) => { const t = Math.abs(side(time)[0]); return [t * 8, 1 + t * 4, t * 8, 0, 0]; },
    leftFoot: [[0, goes(1)]], rightFoot: [[0, goes(-1)]],
    ...both((m) => (time) => { const t = Math.abs(side(time)[0]); const { at, fingers, palm, elbow, fist } = LOOSE[m > 0 ? "leftHand" : "rightHand"]; const hip = hand([m * 0.2, 1.0, 0.08], [-m * 0.6, -0.5, 0.5], [-m * 0.6, 0, -0.6], [m, 0, -0.5], 20); return { at: at.map((v, i) => v + (hip.at[i] - v) * t), fingers: fingers.map((v, i) => v + (hip.fingers[i] - v) * t), palm: palm.map((v, i) => v + (hip.palm[i] - v) * t), elbow: elbow.map((v, i) => v + (hip.elbow[i] - v) * t), fist }; }),
  }, GOES_ON);
}
