// On escalators. Only the legs are needed for all of these, so that hands, eyes and gun stay free. Steps are 0.4 m deep.
import { above, keys, make, step, travelling, wave, world } from "./rig.mjs";

/** Metres a second of the steps, and metres from the middle of a side to the top of its rail. */
const BELT = 0.65;
const RAIL = { aside: 0.4, high: 0.98 };

const ARMS = { leftUpperArm: [-4, 0, -73], rightUpperArm: [-4, 0, 73], leftLowerArm: [0, -22, 0], rightLowerArm: [0, 22, 0] };
/** The right hand on the rail, which rises by `slope` for each metre ahead. */
const onRail = (ahead, slope) => world({ at: [-RAIL.aside, RAIL.high + slope * ahead, ahead], fingers: [0, slope, 1], palm: [0, -1, 0], elbow: [-0.5, -0.6, -0.8], fist: 30 });

/** Metres up for each metre ahead on a flight three cells long, which is what most are. */
const SLOPE = 0.57;
for (const [name, way] of [["escalator-ride-up", 1], ["escalator-ride-down", -1]]) {
  // The weight goes from one leg to the other and back, and the eyes go around.
  const seconds = 8;
  const weight = keys([0, [-1]], [2.6, [-1]], [3.6, [1]], [6.4, [1]], [7.4, [-1]], [seconds, [-1]]);
  const looks = keys([0, [0]], [1, [0]], [1.7, [22]], [2.8, [22]], [3.6, [-4]], [4.8, [-4]], [5.4, [-26]], [6.4, [-26]], [7.3, [0]], [seconds, [0]]);
  make(name, { part: "legs", seconds, repeats: true, blend: 0.3 }, (time) => {
    const [side] = weight(time);
    const [look] = looks(time);
    const breath = wave(time / 4);
    return {
      ...ARMS, place: above([side * 0.03, 0.828 - Math.abs(side) * 0.004, way > 0 ? 0.01 : -0.01]), hips: [way > 0 ? 2 : 0, 0, side * 2], spine: [1 + breath * 0.6, look * 0.05, -side * 1.5], chest: [2 - breath * 1.4, look * 0.12, -side],
      neck: [way > 0 ? -4 : 5, look * 0.35, 0], head: [way > 0 ? -6 : 6, look * 0.6, 0],
      leftFoot: step(0.12, way > 0 ? 0.03 : -0.05, 0, 0, 10), rightFoot: step(-0.11, way > 0 ? -0.05 : 0.04, 0, 0, -8), rightHand: onRail(way > 0 ? 0.02 : 0.12, way * SLOPE),
    };
  });
}

/** A foot that stands, swings to another place and stands there, once or more. Each stand is from when until when, where at first, and how fast that place moves. */
function stands(x, yaw, all) {
  const at = ({ from, z, speed = 0 }, time) => z + speed * (time - from);
  return (time) => {
    const i = all.findLastIndex(({ from }) => time >= from);
    const now = all[i];
    if (time <= now.until || i === all.length - 1) return step(x, at(now, time), 0, 0, yaw);
    const next = all[i + 1];
    const u = (time - now.until) / (next.from - now.until);
    const [a, b] = [at(now, now.until), at(next, next.from)];
    // The heel goes first, and the toes are up when it comes down.
    const pitch = u < 0.35 ? (28 * u) / 0.35 : u < 0.75 ? 28 - (40 * (u - 0.35)) / 0.4 : (-12 * (1 - u)) / 0.25;
    return step(x, a + (b - a) * u * u * (3 - 2 * u), Math.sin(Math.PI * u) * 0.11 + Math.max(0, pitch) * 0.0018, pitch, yaw);
  };
}
/** Eyes go down to the edge first, and up again once a foot is over it. */
function goes(name, { seconds, travel, next, left, right, hips, eyes, lean, reaches }) {
  const [leftAt, rightAt, hipsAt, eyesAt, leanAt, reach] = [stands(0.115, 8, left), stands(-0.115, -8, right), keys(...hips), keys(...eyes), keys(...lean), keys(...reaches)];
  make(name, { part: "legs", seconds, travel: [0, travel], next, blend: 0.2 }, travelling(seconds, [0, travel], (time) => {
    const [side, high, ahead] = hipsAt(time);
    const [down] = eyesAt(time);
    const [bend] = leanAt(time);
    const [hand] = reach(time);
    const swing = wave(time / seconds) * 8;
    return {
      ...ARMS, leftUpperArm: [-4 + swing, 0, -68], rightUpperArm: [-4 - swing * (1 - hand) - hand * 14, 0, 73 - hand * 16], rightLowerArm: [0, 22 + hand * 22, 0],
      place: above([side, high, ahead + (travel * time) / seconds]), hips: [bend * 0.4, 0, -side * 40], spine: [bend * 0.3, 0, side * 25], chest: [bend * 0.3, 0, 0], neck: [down * 0.45, 0, 0], head: [down * 0.55, 0, 0],
      leftFoot: leftAt(time), rightFoot: rightAt(time),
    };
  }));
}
const ON = { seconds: 1.2, travel: 1.3 };
/** Where a foot comes down on a step to stand beside the middle of the body in the end. */
const landing = (from, beside) => ({ from, until: Infinity, z: ON.travel + beside - BELT * (ON.seconds - from), speed: BELT });
for (const [way, up] of [["up", true], ["down", false]]) {
  goes(`escalator-on-${way}`, {
    ...ON, next: `escalator-ride-${way}`,
    left: [{ from: 0, until: 0.05, z: 0.02 }, { from: 0.3, until: 0.7, z: 0.42 }, landing(0.98, up ? 0.03 : -0.05)],
    right: [{ from: 0, until: 0.34, z: -0.02 }, landing(0.64, up ? -0.05 : 0.04)],
    // The steps pull the feet ahead, so the body stays behind them for a moment.
    hips: [[0, [0, 0.83, 0]], [0.2, [-0.03, 0.815, 0.02]], [0.5, [0.035, 0.825, 0.04]], [0.68, [0, 0.8, -0.02]], [0.85, [-0.035, 0.815, -0.05]], [1.05, [0, 0.82, 0.02]], [ON.seconds, [0, 0.828, 0]]],
    eyes: up ? [[0, [8]], [0.2, [34]], [0.62, [32]], [0.95, [0]], [ON.seconds, [-8]]] : [[0, [12]], [0.2, [40]], [0.7, [38]], [1.0, [14]], [ON.seconds, [9]]],
    lean: up ? [[0, [2]], [0.4, [9]], [0.72, [0]], [ON.seconds, [4]]] : [[0, [2]], [0.4, [7]], [0.72, [-4]], [ON.seconds, [2]]],
    reaches: [[0, [0]], [0.35, [0.2]], [0.75, [1]], [ON.seconds, [1]]],
  });
}
const OFF = { seconds: 1.2, travel: 1.25 };
for (const [way, up] of [["up", true], ["down", false]]) {
  goes(`escalator-off-${way}`, {
    ...OFF, next: "idle",
    left: [{ from: 0, until: 0.46, z: up ? 0.03 : -0.05, speed: BELT }, { from: 0.8, until: Infinity, z: OFF.travel - 0.03 }],
    right: [{ from: 0, until: 0.12, z: up ? -0.05 : 0.04, speed: BELT }, { from: 0.42, until: 0.84, z: 0.66 }, { from: 1.12, until: Infinity, z: OFF.travel + 0.03 }],
    hips: [[0, [0, 0.828, 0]], [0.25, [0.03, 0.825, 0]], [0.45, [0, 0.805, 0.03]], [0.65, [-0.03, 0.83, 0.05]], [0.82, [0, 0.81, 0.03]], [1.0, [0.02, 0.825, 0.01]], [OFF.seconds, [0, 0.83, 0]]],
    eyes: [[0, [up ? 4 : 10]], [0.15, [32]], [0.5, [28]], [0.8, [2]], [OFF.seconds, [0]]],
    lean: [[0, [3]], [0.35, [9]], [0.8, [4]], [OFF.seconds, [2]]],
    reaches: [[0, [1]], [0.3, [0.8]], [0.7, [0]], [OFF.seconds, [0]]],
  });
}
