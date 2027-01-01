// Punches, and blows with a weapon. Whoever gets hit stands face to face with the soldier.
import { above, add, keys, make, mix, pointOn, rotated, smooth, step, track, travelling, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, moved } from "./together.mjs";
import { onGun, under } from "./basics.mjs";

const SIDES = [["left", 1], ["right", -1]];
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const body = ([pitch, up, turn, look]) => ({ hips: [pitch, turn * 0.35, 0], spine: [up, turn * 0.3, 0], chest: [up, turn * 0.35, 0], neck: [-(pitch + up) * 0.4, look * 0.4 - turn * 0.4, 0], head: [-(pitch + up) * 0.4, look * 0.6 - turn * 0.5, 0] });

/** Gets hit in the face or the chest at a moment, from the soldier's side `m`, and stumbles. */
function struck(name, { seconds, hit, m, force, low = 0 }) {
  const travel = [0, -0.45 * force];
  const [, back] = travel;
  const place = keys([0, above([0, 0.84, 0])], [hit, above([0, 0.84, 0])], [hit + 0.18, above([m * 0.05, 0.79, back * 0.45])], [hit + 0.5, above([m * 0.06, 0.77, back * 1.05])], [seconds, above([0, 0.84, back])]);
  // The head goes first, away from the blow, and the rest follows.
  const head = keys([0, [0, 0, 0]], [hit, [0, 0, 0]], [hit + 0.08, [-14 + low * 34, m * 38 * (1 - low), m * 14]], [hit + 0.3, [-4 + low * 20, m * 26 * (1 - low), m * 10]], [hit + 0.65, [16, 0, 0]], [seconds, [0, 0, 0]]);
  const rest = keys([0, [0, 1, 0]], [hit + 0.02, [0, 1, 0]], [hit + 0.18, [-8 + low * 22, -8 + low * 18, m * 18 * (1 - low)]], [hit + 0.5, [8, 12, m * 10 * (1 - low)]], [seconds, [0, 1, 0]]);
  const left = track([0, LEFT], [hit + 0.1, LEFT], [hit + 0.22, step(0.15, -0.05 + back * 0.6, 0.06, -6, 8)], [hit + 0.34, step(0.17, -0.1 + back * 1.3, 0, 0, 12)], [seconds - 0.25, step(0.17, -0.1 + back * 1.3, 0, 0, 12)], [seconds - 0.12, step(0.15, -0.07 + back * 1.1, 0.04, 0, 8)], [seconds - 0.02, step(0.13, -0.05 + back, 0, 0, 6)]);
  const right = track([0, RIGHT], [hit + 0.34, RIGHT], [hit + 0.46, step(-0.14, -0.05 + back * 0.5, 0.06, 4, -6)], [hit + 0.58, step(-0.13, -0.05 + back, 0, 0, -6)]);
  const hurts = smooth(hit + 0.15, hit + 0.45);
  const lets = smooth(seconds - 0.45, seconds);
  make(name, { part: "whole", seconds, travel, next: "idle" }, travelling(seconds, travel, (time) => {
    const [nod, turn, tilt] = head(time);
    const [pitch, up, twist] = rest(time);
    const pose = { place: place(time), hips: [pitch, twist * 0.3, 0], spine: [up * 0.5, twist * 0.3, 0], chest: [up * 0.5, twist * 0.4, 0], neck: [nod * 0.4, turn * 0.4, tilt * 0.4], head: [nod * 0.6, turn * 0.6, tilt * 0.6], leftFoot: left(time), rightFoot: right(time) };
    for (const [side, s] of SIDES) {
      const hangs = inWorld(pose, LOOSE[`${side}Hand`]);
      // One hand goes to where it hurts, and the other one keeps the balance.
      const goesTo = s === -m ? { at: [s * 0.08, low ? 1.2 : 1.47, 0.17], fingers: [-s * 0.5, 0.8, 0], palm: [-s * 0.3, 0, -1], elbow: [s * 0.8, -1, 0] } : { at: [s * 0.4, 1.12, 0.22], fingers: [s * 0.4, 0.2, 0.9], palm: [0, -1, 0.2], elbow: [s, -0.5, -0.5] };
      pose[`${side}Hand`] = handOver(hangs, inWorld(pose, goesTo), hurts(time) * (1 - lets(time)));
    }
    return pose;
  }));
}
const opposite = (animation, ahead) => [{ animation, at: [0, ahead], turn: 180 }];

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // The left one is quick and straight. The right one has the whole body behind it, and takes longer.
  const strong = m < 0;
  const hit = strong ? 0.42 : 0.3;
  const seconds = strong ? 1.15 : 1;
  const ahead = 0.78;
  struck(`punch-${side}-other`, { seconds: 1.5, hit, m, force: strong ? 1.2 : 0.7 });
  const place = keys([0, above([0, 0.84, 0])], [hit * 0.55, above([0, 0.79, strong ? -0.04 : 0])], [hit, above([0, 0.77, strong ? 0.22 : 0.15])], [hit + 0.1, above([0, 0.77, strong ? 0.22 : 0.15])], [seconds, above([0, 0.84, 0])]);
  const moves = keys([0, [0, 1, 0, 0]], [hit * 0.55, [4, 4, m * (strong ? 34 : 16), 0]], [hit, [10, 7, -m * (strong ? 44 : 30), 0]], [hit + 0.1, [10, 7, -m * (strong ? 46 : 30), 0]], [seconds - 0.25, [4, 4, 0, 0]], [seconds, [0, 1, 0, 0]]);
  const front = track([0, LEFT], [hit * 0.35, LEFT], [hit * 0.7, step(0.13, 0.12, 0.05, 4, 4)], [hit * 0.95, step(0.12, 0.26, 0, 0, 0)], [seconds - 0.35, step(0.12, 0.26, 0, 0, 0)], [seconds - 0.2, step(0.13, 0.1, 0.05, 4, 4)], [seconds - 0.05, LEFT]);
  const rear = keys([0, [0, -6]], [hit * 0.5, [0, -10]], [hit, [strong ? 34 : 12, strong ? 12 : -10]], [hit + 0.15, [strong ? 34 : 12, strong ? 12 : -10]], [seconds - 0.15, [0, -6]]);
  const guards = keys([0, [0]], [hit * 0.5, [1]], [seconds - 0.4, [1]], [seconds, [0]]);
  const strikes = keys([hit * 0.55, [0]], [hit, [1]], [hit + 0.06, [1]], [hit + 0.32, [0]]);
  make(`punch-${side}`, { part: "whole", seconds, next: "idle", blend: 0.12, gun: [[0, "side"], [seconds - 0.25, "right"]], partners: opposite(`punch-${side}-other`, ahead) }, (time) => {
    const [heel, yaw] = rear(time);
    const pose = { ...body(moves(time)), place: place(time), leftFoot: front(time), rightFoot: { ...step(-0.13, -0.05 + heel * 0.001, heel * 0.0022, heel, yaw) } };
    const other = moved({ ...body([0, 1, 0, 0]), place: above([0, 0.84, 0]) }, [0, 0, 0]);
    const face = add(pointOn(rotated(other, 180), "head", [0, 1.55, 0.06]), [0, 0, ahead]);
    const [guard] = guards(time);
    const [strike] = strikes(time);
    for (const [name, s] of SIDES) {
      const up = inWorld(pose, { at: [s * 0.13, 1.42, 0.24], fingers: [-s * 0.35, 0.85, 0.3], palm: [-s, 0, -0.3], elbow: [s * 0.7, -1, 0], fist: 75 });
      const fist = world({ at: add(face, [m * 0.04, 0, -0.13]), fingers: [-m * 0.15, 0, 1], palm: [0, -1, 0], elbow: [m, -0.4, 0], fist: 80 });
      const ready = { ...handOver(inWorld(pose, LOOSE[`${name}Hand`]), up, guard), fist: 25 + 50 * guard };
      pose[`${name}Hand`] = s === m ? { ...handOver(ready, fist, strike), fist: 25 + 55 * guard } : ready;
    }
    return pose;
  });
}
{
  // The butt comes up from below and goes into the chest.
  const [seconds, hit, ahead] = [1.3, 0.5, 0.86];
  struck("strike-rifle-other", { seconds: 1.6, hit, m: 1, force: 1.5, low: 1 });
  const place = keys([0, above([0, 0.84, 0])], [0.28, above([0, 0.78, -0.05])], [hit, above([0, 0.77, 0.24])], [hit + 0.12, above([0, 0.77, 0.25])], [seconds, above([0, 0.84, 0])]);
  const moves = keys([0, [0, 1, 0, 0]], [0.28, [4, 4, -34, 0]], [hit, [12, 7, 28, 0]], [hit + 0.12, [12, 7, 30, 0]], [seconds, [0, 1, 0, 0]]);
  const left = track([0, LEFT], [0.18, LEFT], [0.34, step(0.13, 0.12, 0.06, 4, 4)], [0.48, step(0.13, 0.32, 0, 0, 4)], [0.92, step(0.13, 0.32, 0, 0, 4)], [1.08, step(0.13, 0.12, 0.05, 4, 6)], [1.22, LEFT]);
  const right = track([0, RIGHT], [0.3, step(-0.13, -0.05, 0, 0, -10)], [hit, step(-0.13, -0.03, 0.05, 28, 4)], [0.8, step(-0.13, -0.03, 0.05, 28, 4)], [1, RIGHT]);
  const START = { at: [-0.11, 1.17, 0.17], along: [0.44, -0.2, 0.87], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] };
  const DRAWN = { at: [-0.17, 1.15, 0.12], along: [0.35, 0.8, 0.5], up: [-0.2, 0.4, -0.9], elbow: [-1, -0.5, -0.8] };
  const STRUCK = { at: [-0.08, 1.4, 0.36], along: [0.3, 0.68, -0.62], up: [-0.1, -0.6, -0.75], elbow: [-1, 0, 0] };
  const gun = track([0, START], [0.28, DRAWN], [hit, STRUCK], [hit + 0.12, STRUCK], [0.9, DRAWN], [seconds, START]);
  make("strike-rifle", { part: "whole", seconds, next: "idle", partners: opposite("strike-rifle-other", ahead) }, (time) => {
    const held = gun(time);
    return { ...body(moves(time)), place: place(time), leftFoot: left(time), rightFoot: right(time), gun: held, leftHand: under(held) };
  });
}
{
  // Down on the side of the head with the pistol.
  const [seconds, hit, ahead] = [1.1, 0.42, 0.8];
  struck("strike-pistol-other", { seconds: 1.5, hit, m: -1, force: 1 });
  const place = keys([0, above([0, 0.84, 0])], [0.24, above([0, 0.82, -0.02])], [hit, above([0, 0.77, 0.24])], [hit + 0.1, above([0, 0.76, 0.25])], [seconds, above([0, 0.84, 0])]);
  const moves = keys([0, [0, 1, 0, 0]], [0.24, [-2, -2, -32, 0]], [hit, [12, 7, 30, 0]], [hit + 0.12, [14, 9, 38, 0]], [seconds, [0, 1, 0, 0]]);
  const left = track([0, LEFT], [0.14, LEFT], [0.28, step(0.13, 0.12, 0.06, 4, 4)], [0.4, step(0.13, 0.3, 0, 0, 4)], [0.75, step(0.13, 0.3, 0, 0, 4)], [0.9, step(0.13, 0.12, 0.05, 4, 6)], [1.03, LEFT]);
  const right = track([0, RIGHT], [0.24, RIGHT], [hit, step(-0.13, -0.03, 0.05, 28, 4)], [0.7, step(-0.13, -0.03, 0.05, 28, 4)], [0.9, RIGHT]);
  const gun = track([0, { at: [-0.02, 1.2, 0.3], along: [0, -0.5, 0.87], up: [0, 1, 0], elbow: [-0.7, -1, -0.2] }], [0.24, { at: [-0.36, 1.66, 0.04], along: [0.1, 0.9, 0.4], up: [0, 0.4, -0.9], elbow: [-1, 0, -0.4] }], [hit, { at: [-0.2, 1.56, 0.44], along: [0.55, 0.35, 0.75], up: [0.3, 0.8, -0.5], elbow: [-1, -0.2, 0] }], [hit + 0.12, { at: [0.02, 1.36, 0.42], along: [0.8, -0.2, 0.55], up: [0.2, 0.9, 0.1], elbow: [-1, -0.2, 0] }], [seconds, { at: [-0.02, 1.2, 0.3], along: [0, -0.5, 0.87], up: [0, 1, 0], elbow: [-0.7, -1, -0.2] }]);
  const wards = keys([0, [0]], [0.24, [1]], [hit + 0.12, [1]], [seconds, [0]]);
  make("strike-pistol", { part: "whole", seconds, next: "idle", blend: 0.15, partners: opposite("strike-pistol-other", ahead) }, (time) => {
    const [t] = wards(time);
    const held = gun(time);
    const [low, up] = [{ at: onGun(held, [0.055, -0.075, -0.06]).toArray(), fingers: [-0.75, 0.15, 0.65], palm: [-0.65, 0.35, -0.6] }, { at: [0.22, 1.3, 0.32], fingers: [-0.2, 0.6, 0.8], palm: [-0.4, -0.7, 0.4] }];
    return { ...body(moves(time)), place: place(time), leftFoot: left(time), rightFoot: right(time), gun: held, leftHand: { at: mix(low.at, up.at, t), fingers: mix(low.fingers, up.fingers, t), palm: mix(low.palm, up.palm, t), elbow: [0.8, -1, 0], fist: 30 } };
  });
}
