// Out from behind a corner, and into a room.
import { gait, steps } from "./basics.mjs";
import { OUT_AT } from "./cover.mjs";
import { above, add, ANKLE, animations, keys, make, mix, smooth, step, track, travelling, wave } from "./rig.mjs";
import { moved } from "./together.mjs";

const RUN = { ...steps.run, seconds: 0.72, speed: 2.8, stance: 0.42, front: 0.3, hips: -0.085, bob: 0.022, lean: 12, tilt: 5, twist: 3 };
const running = gait(RUN);
make("aim-run", { part: "legs", seconds: RUN.seconds, repeats: true, travel: [0, RUN.speed * RUN.seconds], torso: "aim" }, running);

const planted = (x, z, yaw = 0) => step(x, z, 0, 0, yaw);
/** A foot that stands in some places, one after the other: `[from, until, foot]`. It is lifted in between. */
export function walks(...stands) {
  const all = [];
  stands.forEach(([from, until, foot], i) => {
    if (i > 0) {
      const [, left, before] = stands[i - 1];
      const middle = (left + from) / 2;
      const far = Math.hypot(foot.at[0] - before.at[0], foot.at[2] - before.at[2]);
      all.push([middle, { at: add(mix(before.at, foot.at, 0.45), [0, 0.06 + far * 0.13, 0]), turn: [12 + far * 22, (before.turn[1] + foot.turn[1]) / 2], ...(foot.knee && { knee: mix(before.knee, foot.knee, 0.5) }) }]);
    }
    all.push([from, foot]);
    if (until > from) all.push([until, { ...foot, at: add(foot.at, [0, 0, 0]) }]);
  });
  return track(...all);
}

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // Leans out and looks to both sides, and then runs past the corner. The wall is where it is for the ones who aim around it.
  const seconds = 1.9;
  const out = OUT_AT[side];
  const start = { ...out, place: [m * out.place[0], out.place[1], out.place[2]] };
  const x = start.place[0];
  const travel = [x, 1.95];
  const end = running(0);
  const at = ([fx, fy, fz]) => [m * fx, fy, fz];
  const [ownLeft, ownRight] = m > 0 ? [out.leftFoot, out.rightFoot] : [out.rightFoot, out.leftFoot].map((foot) => ({ ...foot, at: at(foot.at), turn: [foot.turn[0], -foot.turn[1]] }));
  const foot = ({ at: place, turn }) => ({ at: [place[0], ANKLE, place[2]], turn: [0, turn[1]] });
  const place = keys([0, start.place], [0.8, start.place], [1.1, above([x, 0.74, 0.18])], [1.4, above([x, 0.77, 0.7])], [1.65, above([x, 0.76, 1.3])], [seconds, add(end.place, [x, 0, travel[1]])]);
  const goes = keys([0, [0]], [0.75, [0]], [1.15, [1]]);
  const look = keys([0, [0]], [0.12, [0]], [0.3, [m * 26]], [0.45, [m * 26]], [0.65, [m * -16]], [0.8, [0]]);
  const left = walks([0, m > 0 ? 1.06 : 0.92, foot(ownLeft)], [m > 0 ? 1.34 : 1.2, 1.56, planted(x + 0.09, 0.95, 4)], [seconds, seconds, { ...end.leftFoot, at: add(end.leftFoot.at, [x, 0, travel[1]]) }]);
  const right = walks([0, m > 0 ? 0.92 : 1.06, foot(ownRight)], [m > 0 ? 1.12 : 1.26, 1.32, planted(x - 0.09, 0.5, -4)], [1.55, 1.8, planted(x - 0.09, 1.36, -4)], [seconds, seconds, { ...end.rightFoot, at: add(end.rightFoot.at, [x, 0, travel[1]]) }]);
  const lean = (name) => [out[name][0], m * out[name][1], m * out[name][2]];
  make(`corner-run-${side}`, { part: "legs", seconds, travel, next: "aim-run", torso: "aim", blend: 0.35 }, travelling(seconds, travel, (time) => {
    const [t] = goes(time);
    const [yaw] = look(time);
    const pose = { place: place(time), facing: 0, leftFoot: left(time), rightFoot: right(time) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(lean(name), end[name], t);
    pose.chest = add(pose.chest, [0, yaw * 0.5, 0]);
    pose.neck = add(pose.neck, [0, yaw * 0.3, 0]);
    pose.head = add(pose.head, [0, yaw * 0.4, 0]);
    // Arms only count for somebody without a weapon.
    for (const name of ["leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm"]) pose[name] = mix(out[name], end[name], t);
    return pose;
  }));
}

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // A leap to the side from behind the wall, and then the dive that everybody does.
  const leap = 0.5;
  const x = m * 0.95;
  const dive = animations["dive-to-crawl"];
  const seconds = leap + dive.seconds;
  const travel = [x, dive.travel[1]];
  const diving = (time) => moved(dive.poseAt(time), [x, 0, (dive.travel[1] * time) / dive.seconds]);
  const from = diving(0);
  const place = keys([0, above([0, 0.82, -0.05])], [0.16, above([m * 0.1, 0.7, -0.08])], [0.34, above([x * 0.55, 0.76, -0.04])], [leap, from.place]);
  const lean = keys([0, [0, 0, 0]], [0.18, [16, 14, m * -8]], [0.34, [18, 12, m * -14]], [leap, [8, 0, 0]]);
  // The barrel is up until it is past the corner.
  const clears = smooth(0.3, leap + 0.01);
  const drifts = keys([0, [-x]], [0.16, [-x * 0.9]], [leap, [0]]);
  // The right foot has to push for the dive, so it lands last, or only.
  const feet = m > 0
    ? { leftFoot: track([0, planted(0.13, -0.05, 6)], [0.06, planted(0.13, -0.05, 10)], [0.15, step(0.34, -0.06, 0.09, 6, 14)], [0.24, planted(0.55, -0.06, 10)], [0.38, planted(0.55, -0.06, 10)], [leap, from.leftFoot]), rightFoot: track([0, planted(-0.13, -0.05, -6)], [0.2, planted(-0.13, -0.05, -6)], [0.32, step(0.4, 0.02, 0.12, 25, 0)], [0.44, planted(0.85, 0.2, -4)], [leap, from.rightFoot]) }
    : { rightFoot: track([0, planted(-0.13, -0.05, -6)], [0.1, planted(-0.13, -0.05, -10)], [0.24, step(-0.6, 0.04, 0.12, 6, -14)], [0.38, planted(-1.05, 0.2, -4)], [leap, from.rightFoot]), leftFoot: track([0, planted(0.13, -0.05, 6)], [0.24, step(0.11, -0.05, 0.02, 14, 0)], [0.36, step(-0.4, -0.2, 0.16, 45, 0)], [leap, from.leftFoot]) };
  make(`corner-dive-${side}`, { part: "whole", seconds, travel, next: dive.next }, travelling(seconds, travel, (time) => {
    if (time >= leap) return diving(time - leap);
    const [pitch, yaw, roll] = lean(time);
    const [drift] = drifts(time);
    const t = Math.min(time / leap, 1);
    const along = (thing) => ({ ...thing, at: add(thing.at, [drift, 0, -0.06 * (1 - t)]) });
    return { ...from, place: place(time), hips: [pitch, m * yaw, roll], spine: mix([2, 0, 0], from.spine, t), chest: mix([2, 0, 0], from.chest, t), gun: { ...along(from.gun), along: mix([0.25, 0.95, 0.15], from.gun.along, clears(time)) }, leftHand: along(from.leftHand), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
  }));
}

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // The middle of the doorway is 1.3 m ahead. Turns to the side it goes to first, and then to the other one.
  const [seconds, travel] = [3.4, [m * 0.45, 2.7]];
  const [x, z] = travel;
  const place = keys([0, above([0, 0.84, 0])], [0.25, above([0, 0.75, 0.08])], [0.65, above([0, 0.77, 0.78])], [0.95, above([m * 0.06, 0.76, 1.55])], [1.2, above([m * 0.26, 0.76, 2.2])], [1.45, above([m * 0.42, 0.74, 2.6])], [1.7, above([x, 0.75, z])], [3, above([x, 0.76, z])], [seconds, above([x, 0.84, z])]);
  const facing = keys([0, [0]], [0.95, [0]], [1.45, [m * 42]], [2.05, [m * 42]], [2.5, [m * -34]], [2.85, [m * -34]], [seconds, [0]]);
  const looks = keys([0, [0]], [0.8, [0]], [1.2, [m * 34]], [1.5, [m * 12]], [1.8, [m * 16]], [2.05, [m * -10]], [2.4, [m * -34]], [2.6, [m * -12]], [2.85, [m * -16]], [seconds, [0]]);
  const lean = keys([0, [0, 1]], [0.25, [12, 6]], [0.95, [9, 5]], [1.3, [-2, 3]], [1.6, [8, 5]], [3, [6, 4]], [seconds, [0, 1]]);
  // The foot on the side it goes to is the first to step and the last to land.
  const near = walks([0, 0.22, planted(m * 0.13, -0.05, m * 6)], [0.45, 0.68, planted(m * 0.09, 0.62)], [0.95, 1.14, planted(m * 0.16, 1.95, m * 8)], [1.4, 2.98, planted(x + m * 0.2, z + 0.14, m * 26)], [3.2, seconds, planted(x + m * 0.13, z - 0.05, m * 6)]);
  const far = walks([0, 0.44, planted(-m * 0.13, -0.05, -m * 6)], [0.68, 0.92, planted(-m * 0.09, 1.22)], [1.2, 2.72, planted(x - m * 0.2, z - 0.2, -m * 6)], [2.92, seconds, planted(x - m * 0.13, z - 0.05, -m * 6)]);
  make(`doorway-${side}`, { part: "legs", seconds, travel, next: "idle", torso: "aim" }, travelling(seconds, travel, (time) => {
    const [pitch, up] = lean(time);
    const [look] = looks(time);
    const shift = wave(time / 0.7) * (time < 1.4 ? 1 : 0);
    return {
      place: place(time), facing: facing(time)[0], hips: [pitch, shift * 2, 0], spine: [up, look * 0.15, 0], chest: [up, look * 0.25, 0], neck: [-(pitch + up) * 0.4, look * 0.3, 0], head: [-(pitch + up) * 0.5, look * 0.4, 0],
      leftFoot: m > 0 ? near(time) : far(time), rightFoot: m > 0 ? far(time) : near(time), leftUpperArm: [-22, 0, -66], rightUpperArm: [-22, 0, 66], leftLowerArm: [0, -60, 0], rightLowerArm: [0, 60, 0],
    };
  }));
}
