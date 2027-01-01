import { Vector3 } from "three";
import { above, add, ANKLE, animations, GRIP, gunTurn, holding, keys, make, mix, track, travelling, vec, wave, world } from "./rig.mjs";

// -- On foot -----------------------------------------------------------------

const HOLD_STILL = { repeats: true, part: "legs", seconds: 5 };

/** How far one foot goes back and forth. Times are in parts of a step with both feet. */
function footing({ stance, front, plant, swing, wide, from = 0, toes }, m, reach) {
  const back = front - reach * stance;
  const planted = keys(...plant);
  const lifted = keys(...swing);
  return (time) => {
    const t = (time - from + 1) % 1;
    const on = t < stance;
    const u = on ? t / stance : (t - stance) / (1 - stance);
    const z = on ? front + (back - front) * u : back + (front - back) * u * u * (3 - 2 * u);
    const [lift, pitch] = on ? planted(u) : lifted(u);
    return { at: [m * wide, ANKLE + lift, z], turn: [pitch, m * 4], toes };
  };
}

/** Walking, running and the like. A hurt leg says what differs for it, and how the body gives way over it. */
export function gait({ seconds, speed, hips, bob, high, sway, tilt, lean, twist, arms, hurt, ...foot }) {
  const reach = speed * seconds;
  const feet = Object.fromEntries([["left", 1], ["right", -1]].map(([side, m]) => {
    // The good leg steps first.
    const from = hurt ? 0 : m > 0 ? 0 : 0.5;
    return [side, footing({ ...foot, from, ...(hurt?.m === m ? hurt : {}) }, m, reach)];
  }));
  return (time) => {
    const t = time / seconds;
    // Legs and arms are farthest apart when the left foot comes down.
    const c = hurt ? hurt.m * -wave(t, 0.25) : wave(t, 0.25);
    const arm = (m) => {
      const ahead = -m * c;
      return {
        [m > 0 ? "leftShoulder" : "rightShoulder"]: [0, -m * ahead * arms.shoulder, 0],
        [m > 0 ? "leftUpperArm" : "rightUpperArm"]: [-(arms.middle + ahead * arms.swing) - lean, 0, -m * arms.down],
        [m > 0 ? "leftLowerArm" : "rightLowerArm"]: [0, -m * (arms.elbow + ahead * arms.bend), 0],
      };
    };
    const up = (lean - tilt) / 2;
    // 1 while the weight is on the hurt leg, and below 0 while it is on the good one.
    const weak = hurt ? Math.cos(2 * Math.PI * (t - hurt.from - hurt.stance / 2)) : 0;
    const over = hurt ? -hurt.m * hurt.lurch * (weak + 0.3) : 0;
    return {
      place: [hurt ? hurt.m * weak * 0.035 : sway * wave(t, 0.07), hips + (hurt ? -hurt.dip * weak : bob * Math.cos(4 * Math.PI * (t - high))), 0],
      hips: [tilt, -twist * c, over * 0.4],
      spine: [up, twist * c * 0.9, over * 0.4],
      chest: [up + Math.max(0, weak) * (hurt?.lurch ?? 0) * 0.6, twist * c * 0.9, over * 0.5],
      neck: [-lean * 0.4, -twist * c * 0.4, -over * 0.4],
      head: [-lean * 0.5, -twist * c * 0.4, -over * 0.5],
      leftFoot: feet.left(t),
      rightFoot: feet.right(t),
      ...arm(1),
      ...arm(-1),
      fist: arms.fist,
    };
  };
}

make("idle", { repeats: true, part: "legs", seconds: 6 }, (time) => {
  const t = time / 6;
  const breath = wave(2 * t);
  const arm = (m) => [-3 + breath * 0.8, 0, -m * (73 - breath * 0.8)];
  return {
    place: [0, -0.014, 0],
    spine: [1 + breath * 0.6, 0, 0],
    chest: [1 - breath * 1.4, wave(t) * 2.5, 0],
    neck: [breath * 0.5, wave(t, -0.04) * 5, 0],
    head: [wave(2 * t, 0.1), wave(t, -0.06) * 11, wave(t) * 1.5],
    leftFoot: { at: [0.13, ANKLE, -0.05], turn: [0, 6] },
    rightFoot: { at: [-0.13, ANKLE, -0.05], turn: [0, -6] },
    leftShoulder: [0, 0, breath * 1.2],
    rightShoulder: [0, 0, -breath * 1.2],
    leftUpperArm: arm(1),
    rightUpperArm: arm(-1),
    leftLowerArm: [0, -22, 0],
    rightLowerArm: [0, 22, 0],
  };
});

export const steps = {};
export const step = (name, look) => {
  steps[name] = look;
  make(name, { repeats: true, part: "legs", seconds: look.seconds, travel: [0, look.speed * look.seconds] }, gait(look));
};
step("walk", {
  seconds: 1.04, speed: 1.35, stance: 0.6, front: 0.36, wide: 0.11, hips: -0.04, bob: 0.018, high: 0.3, sway: 0.018, tilt: 2, lean: 4, twist: 5,
  plant: [[0, [0.025, -18]], [0.18, [0, 0]], [0.55, [0, 0]], [1, [0.105, 42]]],
  swing: [[0, [0.105, 42]], [0.33, [0.15, 30]], [0.7, [0.055, -10]], [1, [0.025, -18]]],
  arms: { shoulder: 4, middle: -2, swing: 20, down: 76, elbow: 22, bend: 9, fist: 22 },
});
/** A walk the other way in time. So the toes come down first, as they do in a real one. */
const stepBack = (name, look) => make(name, { repeats: true, part: "legs", seconds: look.seconds, travel: [0, -look.speed * look.seconds] }, (time) => gait(look)(look.seconds - time));
stepBack("walk-back", { ...steps.walk, seconds: 1, speed: 1.2, front: 0.3, lean: 3 });
step("run", {
  seconds: 0.68, speed: 3.8, stance: 0.33, front: 0.3, wide: 0.08, hips: -0.07, bob: 0.035, high: 0.42, sway: 0.01, tilt: 6, lean: 13, twist: 8,
  plant: [[0, [0.02, -6]], [0.25, [0, 0]], [0.5, [0, 2]], [1, [0.13, 50]]],
  swing: [[0, [0.13, 50]], [0.38, [0.42, 70]], [0.75, [0.2, 8]], [1, [0.02, -6]]],
  arms: { shoulder: 7, middle: 4, swing: 38, down: 72, elbow: 85, bend: 14, fist: 45 },
});
step("crouch-walk", {
  seconds: 1.1, speed: 1, stance: 0.62, front: 0.34, wide: 0.12, hips: -0.3, bob: 0.012, high: 0.3, sway: 0.02, tilt: 14, lean: 34, twist: 5,
  plant: [[0, [0.015, -10]], [0.18, [0, 0]], [0.6, [0, 0]], [1, [0.09, 36]]],
  swing: [[0, [0.09, 36]], [0.4, [0.12, 24]], [0.75, [0.05, -4]], [1, [0.015, -10]]],
  arms: { shoulder: 3, middle: -14, swing: 14, down: 66, elbow: 60, bend: 8, fist: 30 },
});
stepBack("crouch-walk-back", { ...steps["crouch-walk"], speed: 0.9, front: 0.3, lean: 30 });

/** On one knee, with the left foot in front. */
export const CROUCHED = {
  place: [0, -0.375, -0.03],
  hips: [8, -8, 0],
  spine: [8, 4, 0],
  chest: [8, 4, 0],
  neck: [-8, 0, 0],
  head: [-8, 0, 0],
  leftFoot: { at: [0.13, ANKLE, 0.22], turn: [0, 8], knee: [0.25, 0, 1] },
  rightFoot: { at: [-0.13, 0.17, -0.33], turn: [62, -4], knee: [-0.3, -0.35, 1], toes: -52 },
  leftUpperArm: [-32, 0, -66],
  rightUpperArm: [-26, 0, 66],
  leftLowerArm: [0, -62, 0],
  rightLowerArm: [0, 62, 0],
};
make("crouch-idle", HOLD_STILL, (time) => {
  const breath = wave(time / 2.5);
  const look = wave(time / 5);
  return { ...CROUCHED, chest: add(CROUCHED.chest, [-breath * 1.2, look * 2, 0]), neck: add(CROUCHED.neck, [breath * 0.5, look * 5, 0]), head: add(CROUCHED.head, [0, look * 9, 0]) };
});
{
  const seconds = 0.55;
  const from = animations.idle.poseAt(0);
  const go = keys([0, [0]], [seconds, [1]]);
  const back = track([0, from.rightFoot], [0.18, { at: [-0.13, 0.17, -0.2], turn: [30, -4] }], [0.36, { at: [-0.13, 0.17, -0.33], turn: [58, -4] }], [seconds, CROUCHED.rightFoot]);
  const ahead = track([0, from.leftFoot], [0.24, { at: [0.13, 0.15, 0.1], turn: [-4, 8] }], [0.4, CROUCHED.leftFoot]);
  make("crouch", { part: "legs", seconds, next: "crouch-idle" }, (time) => {
    const [t] = go(time);
    const pose = {};
    for (const [name, to] of Object.entries(CROUCHED)) if (Array.isArray(to)) pose[name] = mix(from[name] ?? [0, 0, 0], to, t);
    return { ...pose, leftFoot: { ...ahead(time), knee: [0.25 * t, 0, 1] }, rightFoot: { ...back(time), knee: [-0.3 * t, -0.35 * t, 1], toes: -52 * t } };
  });
}

{
  const [seconds, travel] = [0.9, [0, 3.4]];
  const hips = keys([0, [0, 0.79, 0]], [0.14, [0, 0.72, 0.5]], [0.42, [0, 1.16, 1.6]], [0.72, [0, 0.8, 2.75]], [0.8, [0, 0.72, 3.02]], [seconds, [0, 0.78, 3.4]]);
  const tilt = keys([0, [6]], [0.14, [12]], [0.42, [4]], [0.72, [10]], [seconds, [6]]);
  const right = track(
    [0, { at: [-0.09, 0.11, 0.36], turn: [0] }], [0.12, { at: [-0.09, ANKLE, 0.36], turn: [8] }], [0.22, { at: [-0.09, 0.24, 0.42], turn: [55] }],
    [0.42, { at: [-0.1, 0.62, 1.05], turn: [62] }], [0.65, { at: [-0.1, 0.55, 1.95], turn: [55] }], [seconds, { at: [-0.09, 0.42, 3.25], turn: [30] }]);
  const left = track(
    [0, { at: [0.09, 0.4, -0.3], turn: [60] }], [0.14, { at: [0.09, 0.5, 0.45], turn: [20] }], [0.42, { at: [0.1, 0.78, 2.0], turn: [6] }],
    [0.6, { at: [0.09, 0.42, 2.72], turn: [-8] }], [0.72, { at: [0.09, 0.11, 3.0], turn: [-4] }], [0.82, { at: [0.09, ANKLE, 3.0], turn: [0] }], [seconds, { at: [0.09, 0.14, 3.02], turn: [25] }]);
  const swing = keys([0, [-30, 34]], [0.16, [38, -20]], [0.45, [58, 20]], [0.72, [10, 24]], [seconds, [-20, 30]]);
  make("run-jump", { part: "legs", seconds, next: "run", travel }, travelling(seconds, travel, (time) => {
    const [pitch] = tilt(time);
    const [r, l] = swing(time);
    return {
      place: above(hips(time)), hips: [pitch, 0, 0], spine: [4, 0, 0], chest: [4, 0, 0], neck: [-6, 0, 0], head: [-6, 0, 0], leftFoot: left(time), rightFoot: right(time),
      leftUpperArm: [-l - 10, 0, -62], rightUpperArm: [-r - 10, 0, 62], leftLowerArm: [0, -72, 0], rightLowerArm: [0, 72, 0], fist: 45,
    };
  }));
}

// -- Guns and hands ----------------------------------------------------------

/** Places are as if the body stood in its T-pose, and go along with the chest. */
export const READY = { at: [-0.11, 1.17, 0.17], along: [0.44, -0.2, 0.87], elbow: [-0.7, -1, -0.5] };
export const onGun = (gun, point) => vec(point).applyQuaternion(gunTurn(gun.along, gun.up)).add(vec(gun.at));
/** The left hand under the barrel of a gun, or somewhere else on it. The palm is a little below the place it holds. Whoever draws another weapon has to move the hands from there to its own places. */
export const under = (gun, [x, y, z] = [0, 0.02, 0.25]) => {
  const lies = gunTurn(gun.along, gun.up);
  const fingers = new Vector3(-0.55, 0.1, 0.8).applyQuaternion(lies);
  const palm = new Vector3(0, 1, 0).applyQuaternion(lies);
  return { at: onGun(gun, [x, y, z]).addScaledVector(fingers, -0.09).addScaledVector(palm, -0.03).toArray(), fingers: fingers.toArray(), palm: palm.toArray(), fist: 40, elbow: [0.5, -1, -0.2] };
};
/** The hand that has a gun by its grip, for movements in which it also does something else. */
export function gripped(m, gun) {
  const turn = holding(m, gun);
  const way = (v) => vec(v).applyQuaternion(turn).toArray();
  return { at: vec(gun.at).sub(GRIP(m).applyQuaternion(turn)).toArray(), fingers: way([m, 0, 0]), palm: way([0, -1, 0]), elbow: gun.elbow, fist: 60 };
}
/** Sideways, so that both hands reach the gun and it still points ahead. */
export const SIDEWAYS = { spine: [0, -10, 0], chest: [0, -16, 0], neck: [0, 10, 0], head: [0, 16, 0] };
/** On the way from one of these bodies to the other one, as the gun goes to the shoulder. */
export const sighted = (t) => Object.fromEntries(Object.entries(SIGHTED).map(([bone, turn]) => [bone, mix(SIDEWAYS[bone] ?? [0, 0, 0], turn, t)]));
export const POUCH = { at: [0.2, 1.0, 0.1], fingers: [-0.4, -0.9, 0.2], palm: [-0.8, 0, -0.5], fist: 40 };

make("hold-rifle", { repeats: true, part: "torso", seconds: 4 }, (time) => {
  const breath = wave(time / 4);
  const gun = { ...READY, at: add(READY.at, [0, breath * 0.004, 0]) };
  return { ...SIDEWAYS, gun, leftHand: under(gun) };
});

/** The end of the stock in the hollow before the right shoulder, and the barrel ahead for a body that stands as `SIGHTED`. */
export const SHOULDERED = { at: [0.018, 1.335, 0.28], along: [0.56, 0, 0.83], up: [0, 1, 0], elbow: [-0.9, -0.8, -0.2] };
/** Further sideways than with the gun before the chest, with the left shoulder ahead and the cheek on the stock. */
export const SIGHTED = { spine: [0, -13, 0], chest: [2, -21, 0], neck: [10, 13, 10], head: [10, 21, 9], leftShoulder: [0, -14, 0] };
make("aim-rifle", { repeats: true, part: "torso", seconds: 4 }, (time) => {
  const gun = { ...SHOULDERED, at: add(SHOULDERED.at, [0, wave(time / 4) * 0.003, 0]) };
  return { ...SIGHTED, gun, leftHand: under(gun) };
});

/** Low, and ready to be raised. */
export const LOWERED = { at: [-0.02, 1.2, 0.3], along: [0, -0.5, 0.87], elbow: [-0.7, -1, -0.2] };
export const AIMED = { at: [-0.02, 1.37, 0.37], along: [0, 0, 1], elbow: [-0.7, -1, 0] };
/** The left hand around the right one. */
export const around = (gun) => {
  const lies = gunTurn(gun.along, gun.up);
  const way = (v) => vec(v).applyQuaternion(lies).toArray();
  return { at: onGun(gun, [0.055, -0.075, -0.06]).toArray(), fingers: way([-0.75, 0.15, 0.65]), palm: way([-0.65, 0.35, -0.6]), fist: 50, elbow: [0.7, -1, 0] };
};
for (const [name, held] of [["hold-pistol", LOWERED], ["aim-pistol", AIMED]]) {
  make(name, { repeats: true, part: "torso", seconds: 4 }, (time) => {
    const gun = { ...held, at: add(held.at, [0, wave(time / 4) * 0.004, 0]) };
    return { gun, leftHand: around(gun) };
  });
}

// The magazine of a bullpup is behind its grip, so it goes up and away from the body for the other hand to get there.
for (const [weapon, open, [x, y, z]] of [
  ["rifle", { at: [-0.12, 1.2, 0.18], along: [0.42, 0.22, 0.87], up: [-0.35, 1, 0], elbow: READY.elbow }, [0, -0.1, 0.15]],
  ["bullpup", { at: [-0.06, 1.27, 0.33], along: [0.45, 0.4, 0.8], up: [-0.2, 1, 0], elbow: READY.elbow }, [0, -0.11, -0.13]],
]) {
  const seconds = 2.6;
  const ready = { ...READY, up: [0, 1, 0] };
  const gun = track([0, ready], [0.35, open], [1.95, open], [2.1, { ...open, at: add(open.at, [0, -0.02, -0.01]) }], [seconds, ready]);
  const magazine = under(open, [x, y, z]);
  const pulled = under(open, [x + 0.06, y - 0.14, z - 0.03]);
  const bolt = { ...under(open, [0.05, 0.08, 0.02]), palm: [-0.8, -0.4, 0.2] };
  const left = track([0, under(READY)], [0.35, under(open, [0, -0.02, 0.2])], [0.5, magazine], [0.62, magazine], [0.8, pulled], [1.12, POUCH], [1.28, POUCH], [1.6, pulled], [1.74, magazine], [1.86, magazine], [2.04, bolt], [2.16, { ...bolt, at: add(bolt.at, [-0.02, 0, -0.07]) }], [seconds, under(READY)]);
  const look = keys([0, [0]], [0.4, [1]], [2, [1]], [seconds, [0]]);
  make(`reload-${weapon}`, { part: "torso", seconds }, (time) => {
    const [t] = look(time);
    return { ...SIDEWAYS, neck: [7 * t, 10 + 3 * t, 0], head: [14 * t, 16 + 6 * t, 0], gun: gun(time), leftHand: left(time) };
  });
}
{
  const seconds = 1.9;
  const low = { ...LOWERED, up: [0, 1, 0] };
  const near = { at: [-0.05, 1.27, 0.24], along: [0.3, 0.35, 0.9], up: [-0.3, 1, 0], elbow: LOWERED.elbow };
  const gun = track([0, low], [0.28, near], [1.4, near], [seconds, low]);
  const below = { at: onGun(near, [0.03, -0.16, -0.06]).toArray(), fingers: [-0.7, 0.6, 0.4], palm: [-0.4, 0.8, 0.2], fist: 40 };
  const top = { at: onGun(near, [0.09, 0.09, 0.02]).toArray(), fingers: [-0.95, 0.1, 0.2], palm: [-0.1, -1, 0], fist: 50 };
  const left = track([0, around(LOWERED)], [0.25, below], [0.55, POUCH], [0.7, POUCH], [0.98, below], [1.06, { ...below, at: add(below.at, [0, 0.05, 0.01]) }], [1.24, top], [1.36, { ...top, at: add(top.at, [-0.02, -0.02, -0.08]) }], [seconds, around(LOWERED)]);
  const look = keys([0, [0]], [0.3, [1]], [1.4, [1]], [seconds, [0]]);
  make("reload-pistol", { part: "torso", seconds }, (time) => {
    const [t] = look(time);
    return { neck: [6 * t, 3 * t, 0], head: [12 * t, 5 * t, 0], gun: gun(time), leftHand: left(time) };
  });
}
{
  // The left hand keeps the gun, so this begins and ends with both hands on it.
  const seconds = 1.7;
  const start = under(READY);
  const kept = { at: [0.2, 1.12, 0.26], fingers: [-0.45, 0.2, 0.85], palm: [0, 1, -0.2] };
  const left = track([0, start], [0.35, kept], [1.25, kept], [seconds, start]);
  const gripping = gripped(-1, READY);
  const right = track(
    [0, gripping], [0.28, { at: [-0.2, 1.0, 0.12], fingers: [0.3, -0.9, 0.3], palm: [0.9, 0, 0.2], elbow: [-0.7, -0.6, -0.8] }],
    [0.42, { at: [-0.24, 1.04, 0.1], fingers: [0.1, -0.6, 0.6], palm: [0.9, 0, 0.2], elbow: [-0.9, -0.3, -0.8] }],
    [0.8, { at: [-0.4, 1.58, -0.24], fingers: [-0.1, 0.9, -0.5], palm: [0.1, 0.4, 0.9], elbow: [-0.9, 0.1, -0.6] }],
    [0.9, { at: [-0.38, 1.62, -0.22], fingers: [-0.1, 0.9, -0.5], palm: [0.1, 0.4, 0.9], elbow: [-0.9, 0.1, -0.5] }],
    [1.08, { at: [-0.2, 1.68, 0.3], fingers: [0, 0.6, 0.8], palm: [0, -0.8, 0.6], elbow: [-0.9, -0.2, 0.2] }],
    [1.25, { at: [-0.02, 1.2, 0.4], fingers: [0.3, -0.5, 0.8], palm: [0.2, -0.8, -0.5], elbow: [-0.8, -0.6, 0] }],
    [seconds, gripping]);
  const body = keys([0, [0, -10, 0, -16]], [0.4, [2, -14, 2, -18]], [0.86, [-6, -26, -10, -30]], [1.08, [8, 10, 10, 12]], [1.25, [12, 14, 12, 16]], [seconds, [0, -10, 0, -16]]);
  make("throw-grenade", { part: "torso", seconds, gun: [[0, "left-as-is"]] }, (time) => {
    const [a, b, c, d] = body(time);
    return { spine: [a, b, 0], chest: [c, d, 0], neck: [-(a + c) * 0.4, -(b + d) * 0.4, 0], head: [-(a + c) * 0.4, -(b + d) * 0.6, 0], leftHand: { ...left(time), fist: 40 }, rightHand: { ...right(time), fist: 45 } };
  });
}

// -- Lying -------------------------------------------------------------------

/** Metres that the hips lie above the ground, and behind the middle of the body. */
export const LOW = 0.135;
export const BEHIND = -0.15;
const FLAT = { hips: [84, 0, 0], spine: [-7, 0, 0], chest: [-13, 0, 0], neck: [-22, 0, 0], head: [-28, 0, 0] };
/** The gun lies in the right hand, just above the ground. */
const lyingGun = (z, x = -0.17) => ({ in: "world", at: [x, 0.17, BEHIND + z], along: [0.12, 0.02, 1], up: [0.25, 1, 0], elbow: [-1, -0.35, -0.1] });
export const lyingHand = (z, x = 0.2, y = 0.1) => ({ in: "world", at: [x, y, BEHIND + z], fingers: [-0.35, 0, 1], palm: [0, -1, 0], elbow: [1, -0.35, -0.1], fist: 12 });
export const lyingFoot = (m, z, x = 0.14, y = 0.15) => ({ at: [m * x, y, BEHIND + z], turn: [118, m * 28], knee: [m * 0.8, -0.6, 0.2], toes: 0 });
const lying = (gunZ = 0.72, handZ = 0.72) => ({ place: above([0, LOW, BEHIND]), ...FLAT, gun: lyingGun(gunZ), leftHand: lyingHand(handZ), leftFoot: lyingFoot(1, -0.76), rightFoot: lyingFoot(-1, -0.76) });

make("crawl-idle", { repeats: true, part: "whole", seconds: 5 }, (time) => {
  const look = wave(time / 5);
  return { ...lying(), chest: add(FLAT.chest, [-wave(time / 2.5) * 0.8, 0, 0]), neck: [-22, 0, look * 6], head: [-28, 0, look * 10] };
});
/** Up on both elbows behind a gun, with the legs apart. The simulation turns the upper body from there, and the legs only follow. */
export const PROPPED = { place: above([0, LOW, BEHIND]), hips: [84, 0, 0], spine: [-9, 0, 0], chest: [-17, 0, 0], leftFoot: lyingFoot(1, -0.74, 0.24), rightFoot: lyingFoot(-1, -0.74, 0.24) };
for (const [name, held, support, head] of [
  ["rifle", { at: [-0.125, 0.3, 0.5], along: [0.06, 0, 1], up: [0, 1, 0], elbow: [-0.6, -1, 0] }, under, { neck: [-22, 0, 5], head: [-24, 0, 12] }],
  ["pistol", { at: [-0.02, 0.33, 0.72], along: [0, 0, 1], up: [0, 1, 0], elbow: [-0.6, -1, 0] }, around, { neck: [-22, 0, 0], head: [-26, 0, 2] }],
]) {
  make(`aim-prone-${name}`, { repeats: true, part: "whole", seconds: 4 }, (time) => {
    const breath = wave(time / 4);
    const gun = world({ ...held, at: add(held.at, [0, breath * 0.003, 0]) });
    return { ...PROPPED, chest: add(PROPPED.chest, [-breath * 0.6, 0, 0]), neck: head.neck, head: add(head.head, [breath * 0.6, 0, 0]), gun, leftHand: world(support(gun)) };
  });
}
{
  const seconds = 1.4;
  const travel = [0, 0.7];
  /** Pulls back along the ground for half the time, and reaches ahead for the other half. */
  const pull = (t) => (t < 0.5 ? 0.5 - 2 * t : -0.5 + (t - 0.5) * 2);
  const smooth = (t) => (t < 0.5 ? pull(t) : -0.5 + (1 - Math.cos((t - 0.5) * 2 * Math.PI)) / 2);
  const lift = (t) => (t < 0.5 ? 0 : Math.sin((t - 0.5) * 2 * Math.PI));
  make("crawl", { repeats: true, part: "whole", seconds, travel }, (time) => {
    const t = time / seconds;
    const [a, b] = [t, (t + 0.5) % 1];
    const sway = wave(t, 0.25);
    const stride = travel[1] / 2;
    const foot = (m, u) => {
      const drawn = smooth(u) + 0.5;
      return { ...lyingFoot(m, -0.76 + drawn * stride, 0.14 + drawn * 0.13), knee: [m, -0.35, 0.3] };
    };
    const gun = lyingGun(0.68 + smooth(b) * stride);
    gun.at[1] += lift(b) * 0.05;
    return {
      place: above([sway * 0.02, LOW + 0.01, BEHIND]), hips: [84, 0, sway * 7], spine: [-7, 0, -sway * 6], chest: [-13, sway * 5, -sway * 8], neck: [-22, 0, sway * 3], head: [-28, 0, sway * 4],
      gun, leftHand: lyingHand(0.68 + smooth(a) * stride, 0.2, 0.1 + lift(a) * 0.05), leftFoot: foot(1, b), rightFoot: foot(-1, a),
    };
  });
}
for (const [name, m] of [["left", 1], ["right", -1]]) {
  const [seconds, side] = [1.1, 0.32];
  make(`crawl-${name}`, { repeats: true, part: "whole", seconds, travel: [m * side, 0] }, (time) => {
    const t = time / seconds;
    /** The side that leads steps first, and the other one follows. */
    const x = (leads) => {
      const u = (t + (leads ? 0 : 0.5)) % 1;
      return m * side * (u < 0.35 ? -0.33 + (1 - Math.cos((u / 0.35) * Math.PI)) * 0.325 : 0.32 - (u - 0.35));
    };
    const up = (leads) => {
      const u = (t + (leads ? 0 : 0.5)) % 1;
      return u < 0.35 ? Math.sin((u / 0.35) * Math.PI) * 0.05 : 0;
    };
    const [l, r] = [m > 0, m < 0];
    const lean = wave(t) * m;
    const pose = lying();
    const move = (thing, leads) => ({ ...thing, at: add(thing.at, [x(leads), up(leads), 0]) });
    return {
      ...pose, place: above([0, LOW + 0.012, BEHIND]), hips: [84, lean * 4, 0], chest: [-13, lean * 4, 0], neck: [-22, 0, -m * 5], head: [-28, 0, -m * 9],
      gun: move(pose.gun, r), leftHand: move(pose.leftHand, l), leftFoot: move(pose.leftFoot, l), rightFoot: move(pose.rightFoot, r),
    };
  });
}
for (const [name, m] of [["left", 1], ["right", -1]]) {
  const [seconds, side] = [1, 1.05];
  const travel = [m * side, 0];
  const turned = keys([0, [0]], [0.12, [-m * 12]], [0.5, [-m * 180]], [0.88, [-m * 348]], [seconds, [-m * 360]]);
  const hips = keys([0, [0, LOW, BEHIND]], [0.3, [m * side * 0.24, 0.21, BEHIND]], [0.5, [m * side * 0.5, 0.25, BEHIND]], [0.7, [m * side * 0.76, 0.21, BEHIND]], [seconds, [m * side, LOW, BEHIND]]);
  const curl = keys([0, [0]], [0.2, [1]], [0.8, [1]], [seconds, [0]]);
  make(`roll-${name}`, { part: "whole", seconds, next: "crawl-idle", travel }, travelling(seconds, travel, (time) => {
    const [t] = curl(time);
    const [angle] = turned(time);
    const foot = (m2) => ({ in: "hips", at: [m2 * (0.13 - 0.05 * t), 0.1 + 0.02 * t, -0.1 + 0.09 * t], turn: [30 + 20 * t, 0], knee: [m2 * 0.3, 0, 1], toes: 0 });
    // Both arms are stretched out above the head, so that nothing gets under the body.
    const gun = { at: mix([-0.17, 1.66, 0.28], [-0.05, 1.8, 0.03], t), along: mix([0.12, 0.9, 0.44], [0.12, 1, 0], t), up: mix([0, 0.44, -0.9], [0, 0, -1], t), elbow: mix([-1, 0, 0], [-0.3, 0.2, 1], t) };
    const leftHand = { at: mix([0.2, 1.64, 0.3], [0.07, 1.78, 0.02], t), fingers: mix([-0.35, 0.9, 0.44], [-0.35, 1, 0], t), palm: mix([0, -0.44, 0.9], [-1, 0, 0.2], t), elbow: mix([1, 0, 0], [0.3, 0.2, 1], t), fist: 30 };
    return {
      place: above(hips(time)), hips: [84 + 6 * t, angle, 0], spine: mix(FLAT.spine, [2, 0, 0], t), chest: mix(FLAT.chest, [4, 0, 0], t), neck: mix(FLAT.neck, [6, 0, 0], t), head: mix(FLAT.head, [6, 0, 0], t),
      gun, leftHand, leftFoot: foot(1), rightFoot: foot(-1),
    };
  }));
}
{
  const [seconds, travel] = [1.2, [0, 2.7]];
  const end = lying();
  const z = travel[1];
  const there = (value) => ({ ...value, at: add(value.at, [0, 0, z]) });
  const hips = keys([0, [0, 0.79, 0]], [0.16, [0, 0.62, 0.42]], [0.42, [0, 0.72, 1.3]], [0.64, [0, 0.36, 1.98]], [0.76, [0, 0.16, 2.24]], [seconds, [0, LOW, BEHIND + z]]);
  const body = keys([0, [8, 5, 6, -4, -4]], [0.16, [34, 8, 8, -8, -14]], [0.42, [74, -4, -8, -16, -22]], [0.64, [92, -12, -20, -20, -28]], [0.78, [88, -10, -18, -22, -30]], [seconds, [84, -7, -13, -22, -28]]);
  const right = track(
    [0, { at: [-0.1, ANKLE, 0.2], turn: [0, -4], knee: [0, 0, 1] }], [0.18, { at: [-0.1, 0.13, 0.2], turn: [28, -4], knee: [0, 0, 1] }], [0.32, { at: [-0.11, 0.36, 0.5], turn: [80, -8], knee: [-0.1, -0.3, 1] }],
    [0.5, { at: [-0.13, 0.56, 0.95], turn: [105, -15], knee: [-0.3, -1, 0.4] }], [0.72, { at: [-0.14, 0.36, 1.45], turn: [115, -24], knee: [-0.6, -0.8, 0.2] }], [0.92, { ...there(end.rightFoot) }]);
  const left = track(
    [0, { at: [0.1, 0.3, -0.35], turn: [60, 4], knee: [0, 0, 1] }], [0.18, { at: [0.11, 0.42, -0.02], turn: [75, 6], knee: [0, -0.2, 1] }], [0.42, { at: [0.13, 0.72, 0.62], turn: [100, 12], knee: [0.3, -1, 0.4] }],
    [0.68, { at: [0.15, 0.48, 1.32], turn: [115, 22], knee: [0.6, -0.8, 0.2] }], [0.92, { ...there(end.leftFoot) }]);
  const hand = track(
    [0, { at: [0.22, 1.05, 0.36], fingers: [-0.3, 0, 1], palm: [-0.7, -0.7, 0], elbow: [0.6, -1, -0.4] }], [0.18, { at: [0.2, 0.9, 1.0], fingers: [-0.2, 0.1, 1], palm: [-0.3, -1, 0], elbow: [0.8, -1, -0.3] }],
    [0.42, { at: [0.2, 0.72, 2.2], fingers: [-0.1, 0.1, 1], palm: [0, -1, 0.1], elbow: [1, -0.6, 0] }], [0.62, { at: [0.22, 0.16, 2.72], fingers: [-0.2, 0.2, 1], palm: [0, -1, 0.2], elbow: [1, 0.2, 0] }],
    [0.78, { at: [0.22, 0.1, 2.95], fingers: [-0.3, 0, 1], palm: [0, -1, 0], elbow: [1, 0, -0.1] }], [seconds, there(end.leftHand)]);
  const gun = track(
    [0, { at: [-0.2, 1.05, 0.38], along: [0.3, -0.1, 0.9], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] }], [0.18, { at: [-0.18, 0.88, 1.02], along: [0.2, 0, 1], up: [0, 1, 0], elbow: [-0.8, -1, -0.3] }],
    [0.42, { at: [-0.18, 0.72, 2.24], along: [0.1, 0.1, 1], up: [0.1, 1, 0], elbow: [-1, -0.6, 0] }], [0.62, { at: [-0.18, 0.24, 2.78], along: [0.1, 0.12, 1], up: [0.2, 1, 0], elbow: [-1, 0.2, 0] }],
    [0.78, { at: [-0.18, 0.17, 3.0], along: [0.12, 0.03, 1], up: [0.25, 1, 0], elbow: [-1, 0, -0.1] }], [seconds, there(end.gun)]);
  make("dive-to-crawl", { part: "whole", seconds, next: "crawl-idle", travel }, travelling(seconds, travel, (time) => {
    const [a, b, c, d, e] = body(time);
    return { place: above(hips(time)), hips: [a, 0, 0], spine: [b, 0, 0], chest: [c, 0, 0], neck: [d, 0, 0], head: [e, 0, 0], leftFoot: left(time), rightFoot: right(time), gun: { ...gun(time), in: "world" }, leftHand: { ...hand(time), in: "world" } };
  }));
}

// -- Over a low wall ---------------------------------------------------------

{
  // The wall is 1 m high, and its middle is 1.1 m ahead. The left hand goes on top, and the legs swing past on the right.
  const [seconds, travel] = [1.05, [0, 2.8]];
  const hips = keys([0, [0, 0.79, 0]], [0.18, [0.02, 0.72, 0.42]], [0.4, [0.02, 1.2, 0.9]], [0.56, [0, 1.24, 1.3]], [0.76, [0, 0.86, 1.95]], [0.88, [0, 0.72, 2.3]], [seconds, [0, 0.78, 2.8]]);
  const body = keys([0, [8, 0, 0]], [0.18, [18, 0, 0]], [0.4, [22, 4, -46]], [0.56, [14, 4, -48]], [0.76, [10, 0, -8]], [0.88, [14, 0, 0]], [seconds, [8, 0, 0]]);
  const right = track(
    [0, { at: [-0.1, 0.3, -0.25], turn: [55, 0], knee: [0, 0, 1] }], [0.16, { at: [-0.22, 0.62, 0.42], turn: [20, 0], knee: [-0.3, 0.2, 1] }], [0.38, { at: [-0.55, 1.27, 1.12], turn: [10, 0], knee: [-0.3, 0.8, 0.6] }],
    [0.54, { at: [-0.46, 1.26, 1.6], turn: [10, 0], knee: [-0.3, 0.8, 0.6] }], [0.74, { at: [-0.12, 0.36, 2.28], turn: [-4, 0], knee: [-0.1, 0.2, 1] }], [0.83, { at: [-0.1, ANKLE, 2.4], turn: [0, 0], knee: [0, 0, 1] }], [seconds, { at: [-0.1, 0.14, 2.42], turn: [28, 0], knee: [0, 0, 1] }]);
  const left = track(
    [0, { at: [0.1, ANKLE, 0.3], turn: [0, 0], knee: [0, 0, 1] }], [0.16, { at: [0.1, 0.13, 0.3], turn: [25, 0], knee: [0, 0, 1] }], [0.26, { at: [-0.08, 0.6, 0.4], turn: [55, 0], knee: [-0.2, 0.2, 1] }],
    [0.4, { at: [-0.42, 1.24, 0.8], turn: [40, 0], knee: [-0.2, 0.8, 0.6] }], [0.58, { at: [-0.42, 1.27, 1.4], turn: [25, 0], knee: [-0.2, 0.8, 0.6] }], [0.8, { at: [0.04, 0.6, 2.0], turn: [35, 0], knee: [0, 0.2, 1] }], [seconds, { at: [0.09, 0.32, 2.85], turn: [10, 0], knee: [0, 0, 1] }]);
  const TOP = { at: [0.33, 1.05, 1.06], fingers: [-0.5, 0, 0.8], palm: [0, -1, 0], elbow: [1, 0.2, -0.6] };
  const hand = track(
    [0, { at: [0.24, 1.05, 0.3], fingers: [-0.3, 0.2, 1], palm: [-0.7, -0.7, 0], elbow: [0.6, -1, -0.4] }], [0.2, TOP], [0.6, TOP], [0.8, { at: [0.36, 1.1, 1.95], fingers: [0, -0.4, 0.8], palm: [-0.4, -0.9, 0], elbow: [0.8, -0.4, -0.8] }],
    [seconds, { at: [0.26, 1.02, 3.0], fingers: [-0.3, 0, 1], palm: [-0.7, -0.7, 0], elbow: [0.6, -1, -0.4] }]);
  make("vault", { part: "whole", seconds, next: "run", travel }, travelling(seconds, travel, (time) => {
    const turn = body(time);
    return {
      place: above(hips(time)), hips: turn, spine: [6, 0, -turn[2] * 0.3], chest: [6, 0, -turn[2] * 0.25], neck: [-8, 0, -turn[2] * 0.2], head: [-10, 0, -turn[2] * 0.2], leftFoot: left(time), rightFoot: right(time),
      gun: { at: [-0.13, 1.2, 0.17], along: [0.35, 0.85, 0.4], elbow: [-0.8, -1, -0.5] }, leftHand: { ...hand(time), in: "world", fist: 15 },
    };
  }));
}
