// Through water, over fences, along ropes, and wherever else it is narrow or steep.
import { gait, steps } from "./basics.mjs";
import { hand, stands } from "./moments.mjs";
import { above, add, ANKLE, animations, keys, make, mix, step, track, travelling, wave, world } from "./rig.mjs";
import { again, blended, gunUntil, handOver, inWorld, LOOSE, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];
const SIDES = [["left", 1], ["right", -1]];

// -- Water -------------------------------------------------------------------

/** Metres from the feet of a swimmer up to the water. Deeper than that, nobody can stand with the head out of it. */
export const SURFACE = 1.35;
{
  // The arms push apart and come back under the chin while the legs kick.
  const seconds = 1.8;
  const stroke = (time) => {
    const t = time / seconds;
    const [legs] = keys([0, [0]], [0.45, [0]], [0.68, [1]], [0.84, [0.5]], [1, [0]])(t);
    return { t, legs, rise: (1 - Math.cos(2 * Math.PI * (t - 0.05))) / 2 };
  };
  const swims = (y, pitch, up, name, travel) => make(name, { part: "whole", seconds, repeats: true, travel: [0, travel], blend: 0.4, gun: NO_GUN }, travelling(seconds, [0, travel], (time) => {
    const { t, legs, rise } = stroke(time);
    const z = travel * t;
    const lift = up ? rise * 0.05 : 0;
    const hips = [0, y + lift * 0.5, z - 0.35];
    const path = track([0, { at: [0.08, 0.02, 0.95], fingers: [0.05, 0, 1], palm: [0, -1, 0], elbow: [1, 0, 0], fist: 0 }], [0.18, { at: [0.12, 0.0, 0.95], fingers: [0.3, 0, 1], palm: [0.5, -0.8, 0], elbow: [1, 0, 0], fist: 0 }], [0.46, { at: [0.5, -0.12, 0.62], fingers: [0.9, -0.2, 0.4], palm: [0, -0.4, -1], elbow: [0.6, 0.4, 0.2], fist: 0 }], [0.62, { at: [0.26, -0.22, 0.52], fingers: [-0.6, 0, 0.8], palm: [0, -0.5, -0.8], elbow: [1, -0.3, 0], fist: 0 }], [0.78, { at: [0.09, -0.1, 0.62], fingers: [-0.1, 0, 1], palm: [0, -1, 0], elbow: [1, -0.6, 0], fist: 0 }], [1, { at: [0.08, 0.02, 0.95], fingers: [0.05, 0, 1], palm: [0, -1, 0], elbow: [1, 0, 0], fist: 0 }]);
    const pose = { place: above(hips), hips: [pitch - (up ? rise * 10 : 0), 0, 0], spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [up ? -26 : -12, 0, 0], head: [up ? -26 + rise * 4 : -14, 0, 0] };
    for (const [side, m] of SIDES) {
      const it = path(t);
      const flip = ([x, b, c]) => [m * x, b, c];
      const steep = Math.sin((Math.PI / 180) * (90 - pitch));
      pose[`${side}Hand`] = world({ at: add(flip(it.at), [0, hips[1] + 0.5 * steep, z - 0.1]), fingers: flip(it.fingers), palm: flip(it.palm), elbow: flip(it.elbow), fist: it.fist });
      pose[`${side}Foot`] = { at: [m * (0.08 + legs * 0.22), hips[1] - 0.76 * steep - legs * 0.05, z - 0.35 - 0.72 + legs * 0.38], turn: [120 - legs * 30, m * legs * 40], knee: [m * (0.3 + legs), -0.7, 0.4], toes: 0 };
    }
    return pose;
  }));
  swims(SURFACE - 0.2, 74, true, "swim", 1.5);
  swims(SURFACE - 0.75, 86, false, "swim-under", 1.7);
  // Upright in it, with the hands from side to side and the legs like on a bicycle.
  const idles = 2;
  make("swim-idle", { part: "whole", seconds: idles, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
    const t = time / idles;
    const y = SURFACE - 0.52 + wave(2 * t) * 0.015;
    const pose = { ...trunk([6, 2, -8, wave(t) * 8, 0]), place: above([0, y, 0]) };
    for (const [side, m] of SIDES) {
      const out = wave(2 * t, m > 0 ? 0 : 0.1);
      pose[`${side}Hand`] = hand([m * (0.38 + out * 0.12), 1.24, 0.28 - Math.abs(out) * 0.05], [m * 0.6, 0, 0.8], [m * out * 0.6, -1, 0], [m, -0.4, -0.3], -5);
      const ride = wave(2 * t, m > 0 ? 0 : 0.5);
      const lift = wave(2 * t, m > 0 ? 0.25 : 0.75);
      pose[`${side}Foot`] = { at: [m * 0.14, y - 0.66 + Math.max(0, lift) * 0.16, 0.02 + ride * 0.16], turn: [30 + lift * 20, m * 10], knee: [m * 0.3, 0.1, 1], toes: 0 };
    }
    return pose;
  });
}
{
  // Slow steps against the water, with the gun over the head.
  const seconds = 1.7;
  const walks = gait({ ...steps.walk, seconds, speed: 0.62, front: 0.2, hips: -0.03 });
  make("wade", { part: "whole", seconds, repeats: true, travel: [0, seconds * 0.62], blend: 0.4 }, (time) => {
    const { leftUpperArm, leftLowerArm, leftShoulder, rightUpperArm, rightLowerArm, rightShoulder, ...pose } = walks(time);
    const sway = wave(time / seconds);
    const gun = { at: [-0.3, 1.83 + wave((2 * time) / seconds) * 0.01, 0.1], along: [1, 0.05, 0.12], up: [0, 1, 0], elbow: [-1, -0.2, 0.4] };
    return { ...pose, hips: add(pose.hips, [4, sway * 5, 0]), spine: add(pose.spine, [2, 0, 0]), chest: add(pose.chest, [-2, -sway * 5, sway * 2]), gun, leftHand: hand([0.22, 1.86, 0.12], [0, 0.6, 0.6], [0, 0.6, -0.8], [1, -0.2, 0.4], 60) };
  });
}
/** Seconds of climbing up a ledge that somebody has already done who comes out of the water with a kick. */
const KICKED = 0.55;
{
  const climb = animations["ledge-pull-up"];
  const swims = animations["swim-idle"];
  const seconds = climb.seconds - KICKED;
  const travel = climb.travel;
  const back = (time, whole_) => [0, (-travel[2] * time) / whole_, (-travel[1] * time) / whole_];
  const shifted = (pose, by) => ({ ...pose, place: add(pose.place, by), ...Object.fromEntries(["leftFoot", "rightFoot", "leftHand", "rightHand"].map((name) => [name, pose[name].in === "world" || name.endsWith("Foot") ? { ...pose[name], at: add(pose[name].at, by) } : pose[name]])) });
  const starts = keys([0, [0]], [0.45, [1]]);
  make("climb-out-of-water", { part: "whole", seconds, travel, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, (time) => {
    const at = time + KICKED;
    const own = shifted(climb.poseAt(at), back(at, climb.seconds).map((v) => -v));
    const [t] = starts(time);
    const pose = t < 1 ? blended(swims.poseAt(time), own, t) : own;
    return shifted(pose, back(time, seconds));
  });
}

// -- Over and along ------------------------------------------------------------

{
  // A fence as tall as a wall, 0.35 m ahead: a foot in it, up on the arms, one leg over after the other, and down on the far side.
  const [seconds, travel, TOP, Z, HIGHER] = [3.4, [0, 0.95], 2, 0.36, 0.5];
  const place = keys([0, [0, 0.84, 0]], [0.3, [0, 0.76, 0]], [0.8, [0, 1.12, 0.06]], [1.3, [0.02, 1.62, 0.08]], [1.75, [0.06, 2.06, 0.2]], [2.1, [0, 2.12, 0.5]], [2.45, [0, 1.62, 0.76]], [2.75, [0, 0.95, 0.9]], [2.95, [0, 0.6, 0.94]], [seconds, [0, 0.84, 0.95]]);
  const moves = keys([0, STILL], [0.3, [6, 4, -26, 0, 0]], [0.8, [8, 4, -20, 0, 0]], [1.3, [18, 10, -10, 0, 0]], [1.75, [46, 18, -10, 10, 8]], [2.1, [40, 16, 0, 20, 10]], [2.45, [8, 8, 14, 0, 0]], [2.75, [6, 6, 12, 0, 0]], [2.95, [28, 14, -14, 0, 0]], [seconds, STILL]);
  const toe = (m, y, x = 0.12) => ({ at: [m * x, y, Z - 0.13], turn: [8, m * 4], knee: [m * 0.8, 0, 0.8], toes: 0 });
  const left = track([0, stands(1)], [0.3, stands(1)], [0.55, toe(1, 0.5)], [1, toe(1, 0.5)], [1.3, toe(1, 1.05)], [1.75, toe(1, 1.05)], [2, { at: [0.2, 1.7, 0.1], turn: [50, 10], knee: [1, -0.2, 0.4], toes: 0 }], [2.25, { at: [0.22, 2.2, 0.42], turn: [40, 10], knee: [1, 0.2, 0.4], toes: 0 }], [2.5, { at: [0.16, 1.05, 0.84], turn: [40, 8], knee: [0.3, 0, 1], toes: 0 }], [2.85, stands(1, 0.16, 0.92, 8)], [seconds, stands(1, 0.13, 0.9)]);
  const right = track([0, stands(-1)], [0.5, stands(-1)], [0.85, toe(-1, 0.8)], [1.35, toe(-1, 0.8)], [1.7, { at: [-0.24, 1.9, 0.24], turn: [30, -10], knee: [-1, 0.4, 0.3], toes: 0 }], [1.95, { at: [-0.2, 2.02, 0.6], turn: [20, -8], knee: [-0.8, 0.4, 0.6], toes: 0 }], [2.25, { at: [-0.16, 1.45, 0.78], turn: [30, -6], knee: [-0.3, 0, 1], toes: 0 }], [2.8, stands(-1, 0.16, 0.96, 8)], [seconds, stands(-1, 0.13, 0.9)]);
  const holds = (m) => track([0, inWorldAt(m)], [0.35, { at: [m * 0.2, 1.72, Z - 0.07], fingers: [0, 0.6, 0.8], palm: [0, -0.5, 0.8], elbow: [m * 0.6, -1, 0], fist: 55 }], [0.95, { at: [m * 0.2, 1.72, Z - 0.07], fingers: [0, 0.6, 0.8], palm: [0, -0.5, 0.8], elbow: [m * 0.6, -1, 0], fist: 55 }], [1.2, { at: [m * 0.24, TOP + 0.03, Z - 0.02], fingers: [0, 0.3, 1], palm: [0, -1, 0.2], elbow: [m, 0, -0.5], fist: 45 }], [2.3, { at: [m * 0.24, TOP + 0.03, Z + 0.02], fingers: [0, 0.2, -1], palm: [0, -1, 0], elbow: [m, 0.2, 0], fist: 45 }], [2.6, { at: [m * 0.4, 1.7, 0.84], fingers: [0, 0.9, -0.3], palm: [0, -0.4, -0.8], elbow: [m, 0, 0.3], fist: 10 }], [2.95, { at: [m * 0.36, 0.86, 1.2], fingers: [m * 0.2, 0, 1], palm: [0, -1, 0], elbow: [m, -0.4, -0.3], fist: 10 }], [seconds, { ...inWorldAt(m), at: add(inWorldAt(m).at, [0, 0, 0.95]) }]);
  function inWorldAt(m) { const it = LOOSE[m > 0 ? "leftHand" : "rightHand"]; return { at: it.at, fingers: it.fingers, palm: it.palm, elbow: it.elbow, fist: 25 }; }
  const hands = { left: holds(1), right: holds(-1) };
  // The way above is for two metres. What is high up goes up by the rest of a wall once the arms pull.
  const share = (v, from, until) => Math.max(0, Math.min(1, (v - from) / (until - from)));
  const lift = (y, time, from, until) => y + HIGHER * share(y, from, until) * share(time, 0.8, 1.3);
  const raised = (it, time, from, until) => ({ ...it, at: [it.at[0], lift(it.at[1], time, from, until), it.at[2]] });
  const body = (time) => { const [x, y, z] = place(time); return [x, lift(y, time, 0.9, 1.9), z]; };
  make("climb-fence", { part: "whole", seconds, travel, next: "idle", blend: 0.2, gun: gunUntil(seconds) }, travelling(seconds, travel, (time) => ({ ...trunk(moves(time)), place: above(body(time)), leftFoot: raised(left(time), time, 0.4, 1.05), rightFoot: raised(right(time), time, 0.4, 1.05), leftHand: world(raised(hands.left(time), time, 0.9, 1.9)), rightHand: world(raised(hands.right(time), time, 0.9, 1.9)) })));
}
{
  // Leans back from a wall 0.75 m ahead, with the rope in both hands, and pushes off for a metre at a time.
  const [seconds, down] = [1.3, 1];
  const travel = [0, 0, -down];
  make("abseil", { part: "whole", seconds, repeats: true, travel, blend: 0.35, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const t = time / seconds;
    const [drop, out, legs] = keys([0, [0, 0, 0]], [0.14, [0, 0.02, 1]], [0.5, [-0.55, -0.28, 0.3]], [0.8, [-1, 0, 0.7]], [1, [-1, 0, 0]])(t);
    const y = drop * down;
    const pose = { ...trunk([-34, 8, 14, -22, 0]), place: above([0, 0.95 + y, -0.06 + out]) };
    for (const [side, m] of SIDES) pose[`${side}Foot`] = { at: [m * 0.18, 0.62 + y + legs * 0.03, Math.min(0.62, 0.62 + out * 0.9)], turn: [-62, m * 8], knee: [m * 0.4, 0.8, 0.5], toes: 0 };
    pose.leftHand = world(hand([0.03, 1.72 + y, 0.2 + out * 0.5], [-0.3, 0.8, 0.5], [-0.8, 0, -0.2], [0.8, -0.8, 0], 62));
    pose.rightHand = world(hand([-0.26, 0.92 + y, -0.2 + out], [0.2, -0.5, -0.8], [0.8, 0, 0.2], [-1, 0.2, -0.4], 65));
    return pose;
  }));
  // Down a thick rope that hangs just ahead, with the feet around it.
  const [slides, deep] = [0.8, 3.2];
  make("slide-rope", { part: "whole", seconds: slides, repeats: true, travel: [0, 0, -deep], blend: 0.25, gun: NO_GUN }, (time) => {
    const shake = wave((2 * time) / slides) * 0.012;
    return {
      ...trunk([4, 4, 22 + shake * 100, 12, 0]), place: above([shake, 0.88, -0.02]),
      leftFoot: { at: [0.045, 0.2, 0.2], turn: [30, -8], knee: [0.8, 0, 0.8], toes: 0 }, rightFoot: { at: [-0.045, 0.16, 0.2], turn: [34, 8], knee: [-0.8, 0, 0.8], toes: 0 },
      leftHand: world(hand([0.035, 1.76 + shake, 0.23], [-0.4, 0.3, 0.8], [-0.9, 0, -0.2], [0.8, -0.8, 0.2], 60)), rightHand: world(hand([-0.035, 1.52 - shake, 0.23], [0.4, 0.3, 0.8], [0.9, 0, -0.2], [-0.8, -0.8, 0.2], 60)),
    };
  });
}
{
  // Sideways between two walls, with the back on one and the head turned to where it goes.
  const [seconds, wide] = [1.6, 0.34];
  const goes = (from, until) => keys([from, [0]], [until, [1]]);
  for (const [side, m] of SIDES) {
    const travel = [m * wide, 0];
    const [front, back] = [goes(0.05, 0.42), goes(0.52, 0.9)];
    const foot = (own, go, lead) => (t) => { const [s] = go(t); return { ...stands(own, 0.13, 0, 28), at: [own * 0.13 + m * wide * s, ANKLE + Math.sin(Math.PI * s) * 0.04, 0.0] }; };
    const feet = m > 0 ? { left: foot(1, front), right: foot(-1, back) } : { left: foot(1, back), right: foot(-1, front) };
    make(`squeeze-${side}`, { part: "whole", seconds, repeats: true, travel, blend: 0.35, gun: NO_GUN }, travelling(seconds, travel, (time) => {
      const t = time / seconds;
      const pose = { ...trunk([-2, -4, 0, m * (62 + wave(t) * 6), 0]), place: above([m * (wide * t + wave(t, 0.75) * 0.03), 0.83, -0.05]), leftFoot: feet.left(t), rightFoot: feet.right(t) };
      for (const [hand_, own] of SIDES) {
        const isFront = own === m;
        pose[`${hand_}Hand`] = hand([own * (isFront ? 0.56 : 0.4), isFront ? 1.3 : 1.05, 0.06], [own * 0.9, isFront ? 0.4 : -0.6, 0], [0, 0, 1], [own * 0.4, -1, 0], -15);
      }
      return pose;
    }));
  }
}
{
  // Sits back on one heel, with the other leg ahead, a hand behind on the ground, and stones on the way.
  const seconds = 0.8;
  const down = 2.6;
  make("slide-slope", { part: "whole", seconds, repeats: true, travel: [0, down], blend: 0.25 }, (time) => {
    const t = time / seconds;
    const [a, b] = [wave(t) * 0.02, wave(2 * t, 0.2) * 0.015];
    return {
      ...trunk([-30 + a * 100, 16, 6, 0, 4 + b * 100]), place: above([a, 0.36 + b, -0.16]),
      leftFoot: { at: [0.14, ANKLE + 0.03 + Math.max(0, b), 0.42], turn: [-22, 8], knee: [0.3, 1, 0.4], toes: 0 }, rightFoot: { at: [-0.16, ANKLE, 0.1], turn: [-6, -14], knee: [-0.5, 1, 0.5], toes: 0 },
      leftHand: world(hand([0.36, 0.14 + Math.max(0, a), -0.5], [0.3, -0.1, -0.9], [0, -1, 0], [1, 0.3, 0.2], 0)), gun: { at: [-0.32, 1.3, 0.22], along: [0.1, 0.5, 0.9], up: [0, 1, -0.4], elbow: [-1, -0.6, 0] },
    };
  });
  // One foot right before the other one, and the arms out.
  const steps_ = 1.6;
  const far = 0.6;
  make("balance", { part: "whole", seconds: steps_, repeats: true, travel: [0, far], blend: 0.35, gun: NO_GUN }, travelling(steps_, [0, far], (time) => {
    const t = time / steps_;
    const sway = wave(t, 0.1);
    const foot = (m, late) => {
      const s = (t + late) % 1;
      const [go] = keys([0, [0]], [0.5, [0]], [0.95, [1]], [1, [1]])(s);
      const up = s > 0.5 && s < 0.95 ? Math.sin(((s - 0.5) / 0.45) * Math.PI) : 0;
      return { ...step(m * (0.015 + up * 0.1), far * (Math.floor(t + late) - late + go) + 0.02, up * 0.07, up * 12, m * 4), knee: [m * 0.15, 0, 1] };
    };
    const pose = { ...trunk([2, 2, 22, wave(t) * 4, 0]), hips: [2, 0, sway * 4], chest: [2, 0, -sway * 9], place: above([sway * 0.03, 0.815, far * t]), leftFoot: foot(1, 0), rightFoot: foot(-1, 0.5) };
    for (const [side, m] of SIDES) pose[`${side}Hand`] = hand([m * 0.6, 1.36 + m * sway * 0.12, 0.04], [m, 0.1, 0.1], [0, -1, 0], [m * 0.3, -0.6, -0.8], -10);
    return pose;
  }));
}
