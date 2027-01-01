// At a concert. All of them go on, two beats a second, so that a crowd that mixes them keeps time.
import { add, make, step, wave } from "./rig.mjs";
import { acting, again } from "./together.mjs";

const DANCE = { part: "whole", repeats: true, blend: 0.35, gun: [[0, "side"]] };
/** Seconds between two beats. */
const BEAT = 0.5;
/** Off the ground for the middle part of each beat, and in the knees around it. Returns metres above where it stands. */
function hop(time, high, air = 0.66) {
  const t = (((time / BEAT) % 1) + 1) % 1;
  const [from, until] = [(1 - air) / 2, (1 + air) / 2];
  if (t > from && t < until) {
    const share = (t - from) / air;
    return { up: 4 * high * share * (1 - share), bends: 0 };
  }
  const near = t <= from ? t / from : (1 - t) / (1 - until);
  return { up: 0, bends: Math.cos((near * Math.PI) / 2) };
}
/** A foot under the body that leaves the ground with it, toes last. */
const springs = (m, x, z, high, air) => (time) => {
  const { up } = hop(time, high, air);
  const hangs = Math.min(1, up / 0.06);
  return { ...step(m * x, z, up, hangs * 26, m * 10), knee: [m * 0.2, 0, 1], toes: -hangs * 8 };
};
{
  // One fist in the air for four beats, both arms for the other four, and the head goes along with every beat.
  const seconds = 8 * BEAT;
  const high = 0.13;
  const pumps = (m) => (time) => {
    const up = Math.cos((2 * Math.PI * time) / BEAT) * -0.5 + 0.5;
    return { at: [m * (0.27 - 0.04 * up), 1.66 + 0.17 * up, 0.17], fingers: [-m * 0.05, 0.95, 0.15], palm: [-m * 0.4, 0, 0.9], elbow: [m, -0.4, 0.2], fist: 76 };
  };
  const swings = (m) => (time) => ({ at: [m * 0.31, 1.13 + wave(time / BEAT) * 0.03, 0.18], fingers: [-m * 0.2, 0.2, 0.9], palm: [-m, 0, 0], elbow: [m * 0.8, -0.8, -0.6], fist: 60 });
  make("dance-jump", { ...DANCE, seconds }, acting({
    place: (time) => {
      const { up, bends } = hop(time, high);
      return [wave(time / seconds) * 0.03, 0.83 + up - bends * 0.09, -bends * 0.02];
    },
    moves: (time) => {
      const { bends } = hop(time, high);
      return [2 + bends * 7, 2 + bends * 4, -12 + bends * 20, wave(time / seconds) * 16, wave(time / seconds, 0.2) * 4];
    },
    leftFoot: [[0, springs(1, 0.14, -0.02, high)]], rightFoot: [[0, springs(-1, 0.14, -0.04, high)]],
    leftHand: again(seconds, [[0, swings(1)], [1.7, swings(1)], [2.1, pumps(1)], [3.6, pumps(1)]]),
    rightHand: [[0, pumps(-1)]],
  }));
}
{
  // Once around in six small steps with the arms out and the head back, and then two beats on the spot with a clap above the head on each.
  const seconds = 8 * BEAT;
  const spins = 5 * BEAT;
  const facing = (time) => {
    const share = Math.min(1, time / spins);
    return [360 * share * share * (3 - 2 * share)];
  };
  const turnedStep = (m, turn, lift = 0) => {
    const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
    const [x, z] = [m * 0.12, -0.03];
    const yaw = turn + m * 8;
    const way = (yaw * Math.PI) / 180;
    return { ...step(x * cos + z * sin, z * cos - x * sin, lift, lift * 120, yaw), knee: [Math.sin(way), 0, Math.cos(way)], toes: lift * -60 };
  };
  /** `[time, turn]` of each time that it lands. */
  const lands = (m, all) => all.flatMap(([time, turn], i) => (i === 0 ? [[time, turnedStep(m, turn)]] : [[time - 0.26, turnedStep(m, all[i - 1][1])], [time - 0.13, turnedStep(m, (turn + all[i - 1][1]) / 2, 0.07)], [time, turnedStep(m, turn)]]));
  const wide = (m) => ({ at: [m * 0.56, 1.47, 0.03], fingers: [m, 0.2, 0.1], palm: [0, 0.3, 0.9], elbow: [m * 0.3, -1, -0.4], fist: 8 });
  const claps = (m, apart) => ({ at: [m * (0.045 + apart), 1.76 - apart * 0.2, 0.14], fingers: [-m * 0.05, 0.95, 0.15], palm: [-m, 0, 0.1], elbow: [m, -0.3, 0.2], fist: "flat" });
  const hand = (m) => [[0, wide(m)], [spins - 0.35, wide(m)], [spins + 0.1, claps(m, 0.2)], [6 * BEAT, claps(m, 0)], [6.4 * BEAT, claps(m, 0.18)], [7 * BEAT, claps(m, 0)], [7.35 * BEAT, claps(m, 0.18)], [seconds, wide(m)]];
  const bob = (time) => 0.82 + Math.abs(wave(time / BEAT / 2)) * 0.03;
  const list = [[0, [-3, -4, -18, 0, 8]], [spins * 0.5, [-3, -5, -24, 10, 11]], [spins, [0, 0, -6, -10, 0]], [6 * BEAT, [2, 2, -12, 0, 0]], [7 * BEAT, [2, 2, -14, 0, -3]], [7.5 * BEAT, [2, 3, -2, 18, 0]]];
  make("dance-spin", { ...DANCE, seconds }, acting({
    place: (time) => [wave(time / BEAT / 2) * 0.02, bob(time), 0],
    moves: again(seconds, list), facing,
    leftFoot: lands(1, [[0, 0], [0.42, 72], [1.25, 216], [2.05, 335], [2.75, 360], [3.75, 360], [4.42, 432]]),
    rightFoot: lands(-1, [[0, 0], [0.84, 144], [1.65, 288], [2.4, 360], [3.25, 360], [4.84, 504]]),
    leftHand: hand(1), rightHand: hand(-1),
  }));
}
{
  // Both balls of the feet and the hips turn one way and the arms the other, down in the knees and up again.
  const seconds = 8 * BEAT;
  const swivel = (time) => wave(time / BEAT / 2);
  const low = (time) => (1 - Math.cos((2 * Math.PI * time) / seconds)) / 2;
  const foot = (m) => (time) => {
    const yaw = -swivel(time) * 34 + m * 4;
    const way = (yaw * Math.PI) / 180;
    // It turns on the ball, so the heel swings and is off the ground.
    const ball = 0.13;
    return { ...step(m * 0.13 - Math.sin(way) * ball, 0.09 - Math.cos(way) * ball - 0.03, 0.03, 14, yaw), knee: [Math.sin(way) * 0.9 + m * 0.1, 0, 1], toes: -14 };
  };
  const arm = (m) => (time) => {
    const s = swivel(time);
    return { at: [m * 0.27 + s * 0.13, 1.16 + m * s * 0.03, 0.24 - m * s * 0.09], fingers: [-m * 0.1 + s * 0.4, 0.15, 0.9], palm: [-m, 0, 0], elbow: [m, -0.7, -0.5], fist: 62 };
  };
  make("dance-twist", { ...DANCE, seconds }, acting({
    place: (time) => [swivel(time) * 0.02, 0.79 - low(time) * 0.17, -0.03 - low(time) * 0.05],
    moves: (time) => [6 + low(time) * 10, 4 + low(time) * 4, -8 - low(time) * 10, swivel(time) * -6, wave(time / BEAT / 2, 0.1) * 4],
    more: (time, pose) => {
      const s = swivel(time);
      return { hips: [pose.hips[0], -s * 26, pose.hips[2]], spine: add(pose.spine, [0, s * 24, 0]), chest: add(pose.chest, [0, s * 24, 0]), neck: add(pose.neck, [0, -s * 9, 0]), head: add(pose.head, [0, -s * 11, 0]) };
    },
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]], leftHand: [[0, arm(1)]], rightHand: [[0, arm(-1)]],
  }));
}
{
  // Straight up and down like on a stick, as high as it gets, with stiff arms. It lands a little off each time.
  const seconds = 6 * BEAT;
  const high = 0.26;
  const air = 0.8;
  const drift = (time) => [wave(time / seconds) * 0.06, wave(time / seconds, 0.3) * 0.04];
  const foot = (m) => (time) => {
    const { up } = hop(time, high, air);
    const hangs = Math.min(1, up / 0.08);
    // Where it lands only changes in the air.
    const beat = Math.floor(time / BEAT);
    const t = Math.max(0, Math.min(1, ((time / BEAT - beat) - (1 - air) / 2) / air));
    const [a, b] = [drift(beat * BEAT), drift((beat + 1) * BEAT)];
    return { ...step(m * 0.075 + a[0] + (b[0] - a[0]) * t, -0.03 + a[1] + (b[1] - a[1]) * t, up, hangs * 38, m * 4), knee: [m * 0.05, 0, 1], toes: -hangs * 5 };
  };
  const stiff = (m) => (time) => {
    const { up } = hop(time, high, air);
    return { at: [m * (0.25 + up * 0.12), 0.96 + up * 0.12, 0.05], fingers: [m * 0.05, -1, 0.1], palm: [-m, 0, 0], elbow: [m * 0.4, 0, -1], fist: 72 };
  };
  make("dance-pogo", { ...DANCE, seconds }, acting({
    place: (time) => {
      const { up, bends } = hop(time, high, air);
      const [x, z] = drift(time);
      return [x, 0.86 + up - bends * 0.13, z - bends * 0.02];
    },
    moves: (time) => {
      const { up, bends } = hop(time, high, air);
      return [bends * 9, bends * 5, bends * 14 - up * 40, wave(time / seconds) * 22, wave(time / seconds, 0.4) * 6];
    },
    leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]], leftHand: [[0, stiff(1)]], rightHand: [[0, stiff(-1)]],
  }));
}
