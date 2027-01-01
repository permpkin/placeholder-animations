// Around somebody who stands or crouches in the way, without stopping: a bow in the steps, and a look at them on the way past.
// The body gets straight ahead, and only the poses go out to the side. `movement.ts` begins these when somebody is half of the way ahead.
import { gait, steps } from "./basics.mjs";
import { add, keys, make } from "./rig.mjs";

const DEGREES = 180 / Math.PI;

/** `rounds` is how many times both feet step, and `wide` how many metres it gets out to the side. The first step is with the same foot on either side, as in the walk before it. */
function passing(name, like, still, { rounds, ...sizes }, m) {
  const [wide, turned, look] = [sizes.wide * m, sizes.turned * m, sizes.look * m];
  const walk = steps[like];
  const seconds = walk.seconds * rounds;
  const length = walk.speed * seconds;
  const poseAt = gait(walk);
  /** Metres to the left after some metres ahead, and the way that it goes there. */
  const bow = (z) => (z <= 0 || z >= length ? 0 : wide * Math.sin((Math.PI * z) / length) ** 2);
  const way = (z) => (z <= 0 || z >= length ? 0 : Math.atan(((wide * Math.PI) / length) * Math.sin((2 * Math.PI * z) / length)) * DEGREES);
  // The shoulders turn towards the other one while there is little room, and the eyes go there first and ahead again first.
  const part = (share) => share * seconds;
  const towards = keys([0, [0, 0]], [part(0.22), [0.15, 1]], [part(0.42), [1, 0.85]], [part(0.58), [1, 0.35]], [part(0.8), [0.2, 0]], [seconds, [0, 0]]);
  const poseWith = (time) => {
    const pose = poseAt(time);
    const z = (time / seconds) * length;
    const [body, eyes] = towards(time);
    // A foot goes along the same bow, by where on the ground it is. So one that stands stays there.
    const foot = (it) => {
      const [x, y, off] = it.at;
      const on = way(z + off);
      return { ...it, at: [bow(z + off) + x * Math.cos(on / DEGREES), y, off - x * Math.sin(on / DEGREES)], turn: [it.turn[0], it.turn[1] + on], knee: [Math.sin(on / DEGREES), 0, Math.cos(on / DEGREES)] };
    };
    return {
      ...pose, facing: way(z), place: add(pose.place, [bow(z), 0, 0]),
      spine: add(pose.spine, [0, -turned * 0.5 * body, 0]), chest: add(pose.chest, [0, -turned * 0.5 * body, 0]),
      neck: add(pose.neck, [0, -look * 0.4 * eyes, 0]), head: add(pose.head, [0, -look * 0.6 * eyes, 0]),
      leftFoot: foot(pose.leftFoot), rightFoot: foot(pose.rightFoot),
    };
  };
  make(name, { part: "legs", seconds, next: like, travel: [0, length], partners: [{ animation: still, at: [0, length / 2], turn: 180 }] }, poseWith);
}

for (const [side, m] of [["left", 1], ["right", -1]]) {
  passing(`walk-around-${side}`, "walk", "idle", { rounds: 2, wide: 0.7, turned: 22, look: 38 }, m);
  passing(`crouch-around-${side}`, "crouch-walk", "crouch-idle", { rounds: 3, wide: 0.72, turned: 18, look: 34 }, m);
}
