// Current through the body: every muscle pulls at once, so it goes stiff, shakes, and falls like a plank. Afterwards it is awake, but doesn't obey yet.
import { gait, steps } from "./basics.mjs";
import { above, add, animations, keys, make, mix, pointOn, rotated, step, track, wave } from "./rig.mjs";
import { carried, handOver, inWorld, leading, LOOSE, mixed, moved, ON_BACK, ON_FRONT, trunk } from "./together.mjs";

const SIDES = [["left", 1], ["right", -1]];
const NO_GUN = [[0, "side"]];
/** Metres from the ground to the hips of the T-pose. */
const TALL = -above([0, 0, 0])[1];
const on = (m, z = -0.05) => ({ ...step(m * 0.13, z, 0, 0, m * 6), knee: [m * 0.1, 0, 1], toes: 0 });

/** Shaking that nobody does on purpose. All of its waves fit into half seconds, so whatever repeats after some of those has no seam. */
const buzz = (time, shift = 0) => wave(time * 8, shift) * 0.55 + wave(time * 6, shift * 2.3 + 0.2) * 0.45;
/** The same twitches now and then instead of all the time, for the minutes after it. */
const bursts = (time) => Math.max(0, wave(time / 1.5, 0.1)) ** 3 + Math.max(0, wave(time, 0.55)) ** 6 * 0.7;
/** Shakes everything of a pose. Hands and feet only by little, because they are far out. */
function shaken(pose, time, strength) {
  const by = (size, shift) => buzz(time, shift) * size * strength;
  const next = { ...pose, spine: add(pose.spine, [by(2, 0), by(2, 0.3), by(2, 0.6)]), chest: add(pose.chest, [by(3, 0.15), by(3, 0.45), by(3, 0.7)]), neck: add(pose.neck, [by(4, 0.5), by(4, 0.1), by(3, 0.8)]), head: add(pose.head, [by(6, 0.35), by(6, 0.6), by(4, 0.05)]) };
  for (const [side, m] of SIDES) {
    next[`${side}Shoulder`] = add(pose[`${side}Shoulder`] ?? [0, 0, 0], [0, by(3, 0.2 * m), m * by(4, 0.4)]);
    const hand = pose[`${side}Hand`];
    if (hand) next[`${side}Hand`] = { ...hand, at: add(hand.at, [by(0.02, 0.25 * m), Math.abs(by(0.022, 0.4)), by(0.018, 0.1 * m)]), fingers: add(hand.fingers, [by(0.12, 0.3), by(0.12, 0.7 * m), 0]) };
  }
  return next;
}

/** Stiff, with the fists pulled up and the chin back. */
const FISTS = Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, { at: [m * 0.2, 1.17, 0.2], fingers: [-m * 0.35, 0.75, 0.4], palm: [-m * 0.8, 0, -0.5], elbow: [m * 0.7, -1, -0.5], fist: 80 }]));
const STIFF = { hips: [0, 0, 0], spine: [-4, 0, 0], chest: [-6, 0, 0], neck: [-8, 0, 0], head: [-10, 0, 4], leftShoulder: [0, 0, 11], rightShoulder: [0, 0, -11] };
const stands = (x = 0, z = 0, y = 0.835) => ({ ...STIFF, place: above([x, y, z]), leftFoot: on(1), rightFoot: on(-1), ...FISTS });

make("tasered", { part: "whole", seconds: 2, repeats: true, blend: 0.08, gun: NO_GUN }, (time) => {
  // The knees give way a little, again and again, but the legs are too stiff to fall.
  const pose = stands(buzz(time, 0.2) * 0.008, wave(time / 2) * 0.015, 0.82 + buzz(time) * 0.007);
  return shaken({ ...pose, hips: [wave(time / 2) * 2, 0, wave(time / 2, 0.3) * 2.5] }, time, 1);
});

// -- Falling -----------------------------------------------------------------

/** Where the foot of a stiff body on its back or belly is in the world. */
const carriedFoot = (pose, foot, sign) => ({ at: pointOn(pose, "hips", foot.at), turn: [sign * 90, 0], knee: [0, -sign, 0], toes: 0 });
/** Falls like a plank, bounces once, shakes on the ground, and goes limp. */
{
  const seconds = 3;
  const [tips, lands, rolled, limp] = [0.3, 1, 1.75, 2.5];
  const falls = keys([tips, [0]], [0.6, [16]], [0.82, [52]], [lands, [90]], [lands + 0.1, [84]], [lands + 0.2, [90]]);
  const slack = keys([rolled, [0]], [limp, [1]]);
  const shakes = keys([0, [1]], [rolled, [0.9]], [limp, [0.15]], [2.7, [0.35]], [2.8, [0]], [seconds, [0]]);
  const legs = Object.fromEntries(SIDES.map(([side, m]) => [`${side}Foot`, { in: "hips", at: [m * 0.115, 0.095, -0.04], turn: [0, m * 6], knee: [m * 0.1, 0, 1], toes: 0 }]));
  /** `turn` is how it lies in the end, and `side` how far it is turned around its own length while it falls: on its back, or on one shoulder first. */
  const fall = (name, { ends, sign, side, turn }) => {
    const rolls = keys([lands + 0.2, [side]], [rolled, [0]]);
    // Its feet stay where they are, so the rest ends a body's length away.
    const far = sign * (TALL - 0.02) - ends.place[2];
    const lies = moved(ends, [0, 0, far]);
    const angle = (turn * Math.PI) / 180;
    const [by, poseAt] = leading(seconds, [Math.sin(angle) * far, Math.cos(angle) * far, 0], turn, (time) => {
      const [degrees] = falls(time);
      const [around] = rolls(time);
      const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
      const [t] = slack(time);
      const thick = 0.15 + 0.06 * Math.abs(Math.sin((around * Math.PI) / 180));
      const plank = { ...STIFF, place: above([0, (TALL - 0.015) * cos + thick * sin, sign * TALL * sin]), hips: [sign * degrees, around, 0] };
      // The head would go into the ground when it falls back.
      const lifts = sin * (sign < 0 ? 1 : -0.3) * (1 - t);
      const pose = { ...plank, ...mixed(plank, lies, t), leftShoulder: mix(STIFF.leftShoulder, [0, 0, 0], t), rightShoulder: mix(STIFF.rightShoulder, [0, 0, 0], t) };
      pose.neck = add(pose.neck, [14 * lifts, 0, 0]);
      pose.head = add(pose.head, [16 * lifts, 0, 0]);
      const body = shaken(pose, time, shakes(time)[0]);
      for (const [which, m] of SIDES) {
        const [foot, hand] = [`${which}Foot`, `${which}Hand`];
        body[foot] = legs[foot];
        if (time >= rolled) {
          const at = carriedFoot(plank, legs[foot], sign);
          const goal = lies[foot];
          body[foot] = { at: add(mix(at.at, goal.at, t), [0, Math.abs(buzz(time, 0.3 * m)) * 0.02 * shakes(time)[0], 0]), turn: mix(at.turn, goal.turn, t), knee: mix(at.knee, goal.knee, t), toes: 0 };
        }
        const [px, py, pz] = [buzz(time, 0.2 * m), Math.abs(buzz(time, 0.5)), buzz(time, 0.7 * m)].map((v) => v * 0.018 * shakes(time)[0]);
        const own = carried(pose, FISTS[hand]);
        body[hand] = { ...handOver({ ...own, at: [own.at[0], Math.max(0.09, own.at[1]), own.at[2]] }, lies[hand], t), fist: 80 - 55 * t };
        body[hand].at = add(body[hand].at, [px, py, pz]);
      }
      return rotated(body, turn);
    });
    make(name, { part: "whole", seconds, next: sign < 0 ? "lying-on-back" : "lying-on-front", blend: 0.1, gun: NO_GUN, ...by }, poseAt);
  };
  fall("tasered-fall-forward", { ends: ON_FRONT, sign: 1, side: 0, turn: 0 });
  fall("tasered-fall-back", { ends: ON_BACK, sign: -1, side: 0, turn: 0 });
  // On that shoulder, and then over onto the back.
  fall("tasered-fall-left", { ends: ON_BACK, sign: -1, side: 90, turn: -90 });
  fall("tasered-fall-right", { ends: ON_BACK, sign: -1, side: -90, turn: 90 });
}

// -- Hit somewhere -----------------------------------------------------------

/** Where it hits, and then as stiff as anybody else. `[seconds, x, down, ahead, lean, bend, nod, look, side]` */
function hitAt(name, { seconds, body, hands, left = [[0, on(1)]], right = [[0, on(-1)]] }) {
  const moves = keys(...body.map(([time, ...values]) => [time, values]));
  const feet = { leftFoot: track(...left), rightFoot: track(...right) };
  const holds = { leftHand: track(...hands(1)), rightHand: track(...hands(-1)) };
  const stiffens = keys([seconds - 0.45, [0]], [seconds, [1]]);
  make(name, { part: "whole", seconds, next: "tasered", blend: 0.06, gun: NO_GUN }, (time) => {
    const [x, down, ahead, lean, bend, nod, look, side] = moves(time);
    const [t] = stiffens(time);
    const pose = { ...trunk([lean, bend, nod, look, side]), place: above([x, 0.84 - down, ahead]) };
    const end = stands(0, 0, 0.82);
    const both = { ...pose, ...mixed(pose, end, t), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time), leftShoulder: mix([0, 0, 8], end.leftShoulder, t), rightShoulder: mix([0, 0, -8], end.rightShoulder, t) };
    for (const hand of ["leftHand", "rightHand"]) both[hand] = { ...inWorld(both, handOver(holds[hand](time), FISTS[hand], t)), fist: 40 + 40 * t };
    return shaken(both, time, Math.min(1, time * 8));
  });
}
const flung = (m) => ({ at: [m * 0.42, 1.36, 0.16], fingers: [m * 0.6, 0.5, 0.5], palm: [0, -0.6, 0.8], elbow: [m, -0.6, -0.5], fist: 10 });
const hangs = (m) => LOOSE[m > 0 ? "leftHand" : "rightHand"];
{
  // Knees together, on the toes, and both hands go where it hurts.
  const seconds = 2.4;
  const holds = (m) => ({ at: [m * 0.05, 0.93, 0.2 + m * 0.025], fingers: [-m * 0.45, -0.85, 0.1], palm: [0, 0.1, -1], elbow: [m, -0.2, 0], fist: 40 });
  const toes = (m) => ({ at: [m * 0.11, 0.135, -0.05], turn: [24, -m * 14], knee: [-m * 0.35, 0, 1], toes: -20 });
  hitAt("tasered-groin", {
    seconds, body: [[0, 0, 0, 0, 0, 1, 0, 0, 0], [0.16, 0, 0.03, -0.1, 22, 10, -18, 0, 0], [0.5, 0, 0.13, -0.09, 34, 16, -34, 6, 3], [1.1, 0.02, 0.17, -0.08, 38, 18, -20, -8, -4], [1.8, -0.01, 0.14, -0.08, 34, 16, -30, 4, 3], [seconds, 0, 0.02, 0, 0, -4, -10, 0, 0]],
    hands: (m) => [[0, hangs(m)], [0.2, holds(m)], [1.9, holds(m)], [seconds, FISTS[m > 0 ? "leftHand" : "rightHand"]]].map(([time, hand]) => [time, { ...hand }]),
    left: [[0, on(1)], [0.2, toes(1)], [1.9, toes(1)], [2.2, on(1)]], right: [[0, on(-1)], [0.24, toes(-1)], [1.9, toes(-1)], [2.2, on(-1)]],
  });
}
{
  // The back bends the wrong way and pushes the belly ahead. One hand tries to get there.
  const seconds = 2.2;
  const behind = { at: [-0.16, 1.16, -0.24], fingers: [0.7, 0.5, 0], palm: [0, 0, 1], elbow: [-1, 0, -0.7], fist: 30 };
  const back = (m) => ({ at: [m * 0.4, 1.3, -0.22], fingers: [m * 0.7, 0.3, -0.5], palm: [0, -0.3, 1], elbow: [m, -0.4, -0.7], fist: 5 });
  const ahead = { ...step(0.14, 0.2, 0, 0, 8), knee: [0.1, 0, 1], toes: 0 };
  hitAt("tasered-back", {
    seconds, body: [[0, 0, 0, 0, 0, 1, 0, 0, 0], [0.12, 0, 0.01, 0.1, -10, -12, -26, 0, 0], [0.4, 0, 0.04, 0.13, -12, -14, -32, 12, 4], [1, 0.02, 0.05, 0.11, -9, -15, -28, -10, -5], [1.5, 0, 0.04, 0.09, -10, -12, -30, 6, 3], [seconds, 0, 0.02, 0, 0, -4, -10, 0, 0]],
    hands: (m) => (m > 0 ? [[0, hangs(1)], [0.14, back(1)], [0.6, flung(1)], [1.1, back(1)], [seconds, flung(1)]] : [[0, hangs(-1)], [0.14, back(-1)], [0.5, behind], [1.6, behind], [seconds, flung(-1)]]),
    left: [[0, on(1)], [0.05, on(1)], [0.15, { ...step(0.14, 0.1, 0.05, 8, 8), knee: [0.1, 0, 1], toes: 0 }], [0.25, ahead], [1.7, ahead], [1.85, { ...step(0.14, 0.08, 0.05, 4, 8), knee: [0.1, 0, 1], toes: 0 }], [2, on(1)]],
  });
}
{
  // The head is thrown back and to the side, and both hands go to the face without getting hold of it.
  const seconds = 2.4;
  const face = (m) => ({ at: [m * 0.13, 1.5, 0.22], fingers: [-m * 0.25, 0.95, -0.15], palm: [-m * 0.4, 0, -1], elbow: [m, -0.8, 0.2], fist: 35 });
  const away = (m) => ({ ...face(m), at: [m * 0.19, 1.47, 0.29] });
  const behind = { ...step(-0.17, -0.34, 0, 0, -16), knee: [-0.2, 0, 1], toes: 0 };
  hitAt("tasered-face", {
    seconds, body: [[0, 0, 0, 0, 0, 1, 0, 0, 0], [0.1, 0, 0.01, -0.06, -6, -8, -40, 22, 8], [0.4, 0, 0.05, -0.17, -8, -6, -30, 30, 10], [0.9, -0.02, 0.07, -0.15, 2, 6, 6, -14, -6], [1.4, 0.01, 0.06, -0.13, -4, -2, -20, 18, 8], [1.8, 0, 0.04, -0.08, -2, -2, -12, 0, 0], [seconds, 0, 0.02, 0, 0, -4, -10, 0, 0]],
    hands: (m) => [[0, hangs(m)], [0.12, flung(m)], [0.38, face(m)], [0.75, away(m)], [1, face(m)], [1.35, away(m)], [1.7, face(m)], [seconds, face(m)]],
    right: [[0, on(-1)], [0.12, on(-1)], [0.24, { ...step(-0.15, -0.2, 0.06, -6, -10), knee: [-0.1, 0, 1], toes: 0 }], [0.36, behind], [1.8, behind], [1.95, { ...step(-0.15, -0.2, 0.05, 4, -10), knee: [-0.1, 0, 1], toes: 0 }], [2.1, on(-1)]],
  });
}

// -- On the ground already ---------------------------------------------------

for (const [name, lies, sign] of [["tasered-face-up", ON_BACK, -1], ["tasered-face-down", ON_FRONT, 1]]) {
  // Bends up from the ground as long as it lasts, with the fists at the chest, and falls back when it is over.
  const [seconds, over] = [2.6, 1.9];
  const pulls = keys([0, [0]], [0.12, [1]], [0.7, [0.75]], [1.2, [1]], [over, [0.85]], [over + 0.25, [0]]);
  const shakes = keys([0, [0]], [0.08, [1]], [over, [1]], [over + 0.2, [0.1]], [2.35, [0.4]], [seconds, [0]]);
  make(name, { part: "whole", seconds, next: sign < 0 ? "lying-on-back" : "lying-on-front", blend: 0.06, gun: NO_GUN }, (time) => {
    const [[t], [strength]] = [pulls(time), shakes(time)];
    const pose = { ...lies, place: add(lies.place, [0, (sign < 0 ? 0.09 : 0.01) * t, 0]) };
    // On the back it stands on heels and shoulders, on the belly the chest and the feet leave the ground.
    pose.hips = add(lies.hips, [sign < 0 ? -9 * t : 2 * t, 0, 0]);
    pose.spine = add(lies.spine, [sign < 0 ? 6 * t : -9 * t, 0, 0]);
    pose.chest = add(lies.chest, [sign < 0 ? 4 * t : -14 * t, 0, 0]);
    pose.neck = mix(lies.neck, [sign < 0 ? 2 : -14, 0, 0], t);
    pose.head = mix(lies.head, [sign < 0 ? 4 : -18, 0, 0], t);
    const body = shaken(pose, time, strength);
    for (const [side, m] of SIDES) {
      const [foot, hand] = [`${side}Foot`, `${side}Hand`];
      const kick = buzz(time, 0.3 * m) * 0.03 * strength;
      body[foot] = { ...lies[foot], at: add(mix(lies[foot].at, [m * 0.13, lies[foot].at[1] + (sign > 0 ? 0.09 : 0), lies[foot].at[2]], t), [0, Math.abs(kick), 0]), turn: mix(lies[foot].turn, [lies[foot].turn[0], m * 6], t) };
      const own = carried(pose, { ...FISTS[hand], at: sign > 0 ? [m * 0.34, 1.32, 0.1] : FISTS[hand].at, elbow: sign > 0 ? [m, -0.6, 0] : FISTS[hand].elbow });
      const goes = handOver(lies[hand], { ...own, at: [own.at[0], Math.max(0.1, own.at[1]), own.at[2]] }, t);
      body[hand] = { ...goes, at: add(goes.at, [kick * 0.6, Math.abs(kick) * 0.7, 0]), fist: 25 + 55 * t };
    }
    return body;
  });
}
{
  // On its way over a low wall as in "vault". The current comes at 0.5 seconds, on top of it, and it flies on like a log.
  const [seconds, starts, lands, limp, far] = [2.9, 0.5, 1, 2.3, 2.3];
  const { vault } = animations;
  const speed = vault.travel[1] / vault.seconds;
  const over = (time) => moved(vault.poseAt(time), [0, 0, speed * time]);
  const lies = moved(ON_FRONT, [0, 0, far]);
  const begun = over(starts);
  const place = keys([starts, begun.place], [0.68, above([0.02, 1.12, 1.72])], [0.85, above([0, 0.62, 2.12])], [lands, add(lies.place, [0, 0.01, -0.03])], [lands + 0.1, add(lies.place, [0, 0.06, 0])], [lands + 0.2, lies.place]);
  const turns = keys([starts, begun.hips], [0.68, [42, 2, -40]], [0.85, [74, 0, -20]], [lands, [88, 0, -4]], [lands + 0.2, lies.hips]);
  const stiffens = keys([starts, [0]], [starts + 0.12, [1]], [limp - 0.5, [1]], [limp, [0]]);
  const shakes = keys([starts, [0]], [starts + 0.08, [1]], [limp - 0.5, [0.9]], [limp, [0.1]], [limp + 0.2, [0.4]], [seconds, [0]]);
  const settles = keys([limp - 0.5, [0]], [limp, [1]]);
  // Clear of the wall, the feet drop behind it.
  const feet = Object.fromEntries(SIDES.map(([side, m]) => [`${side}Foot`, track([starts, { ...begun[`${side}Foot`], toes: 0 }], [0.68, { at: [m * 0.12 - 0.3, 1.24, 1.5], turn: [50, 0], knee: [0, 0.2, 1] }], [0.86, { at: [m * 0.13 - 0.1, 0.72, 1.46], turn: [88, 0], knee: [0, -0.4, 1] }], [lands + 0.05, lies[`${side}Foot`]]) ]));
  const { gun, rightHand, ...unarmed } = begun;
  const own = { leftHand: begun.leftHand, rightHand: carried(begun, { at: [-0.2, 1.15, 0.2], fingers: [0.2, 0.7, 0.6], palm: [0.8, 0, -0.4], elbow: [-0.8, -1, -0.5], fist: 60 }) };
  make("tasered-over-wall", { part: "whole", seconds, travel: [0, far], next: "lying-on-front", blend: 0.15, gun: [[0, "right"], [starts, "side"]] }, (time) => {
    const back = [0, 0, (-far * time) / seconds];
    if (time < starts) return moved(over(time), back);
    const [[t], [strength], [ends]] = [stiffens(time), shakes(time), settles(time)];
    const pose = { ...unarmed, place: place(time), hips: turns(time) };
    for (const bone of ["spine", "chest", "neck", "head"]) pose[bone] = mix(ends > 0 ? lies[bone] : begun[bone], bone === "neck" || bone === "head" ? [-12, 0, 0] : STIFF[bone], t);
    const body = shaken(pose, time, strength);
    for (const [side, m] of SIDES) {
      const [foot, hand] = [`${side}Foot`, `${side}Hand`];
      body[foot] = feet[foot](time);
      body[foot].at = add(body[foot].at, [0, Math.abs(buzz(time, 0.3 * m)) * 0.03 * strength, 0]);
      const fists = carried(pose, { ...FISTS[hand], at: [m * 0.33, 1.34, 0.08], elbow: [m, -0.6, 0] });
      const goes = handOver(ends > 0 ? lies[hand] : own[hand], { ...fists, at: [fists.at[0], Math.max(0.1, fists.at[1]), fists.at[2]] }, t);
      body[hand] = { ...goes, at: add(goes.at, [0, Math.abs(buzz(time, 0.4 * m)) * 0.02 * strength, 0]), fist: 25 + 50 * t };
    }
    return moved(body, back);
  });
}

// -- Afterwards --------------------------------------------------------------

for (const way of ["back", "front"]) {
  // As after any other blow, but slower, and the muscles still go off by themselves.
  const from = animations[`wake-up-${way}`];
  const seconds = from.seconds * 1.35;
  const calms = keys([0, [0]], [0.3, [1]], [seconds * 0.7, [0.75]], [seconds, [0]]);
  make(`wake-up-tasered-${way}`, { part: "whole", seconds, next: "idle", travel: from.travel, blend: 0.3, gun: NO_GUN }, (time) => shaken(from.poseAt(time / 1.35), time, calms(time)[0] * (0.12 + bursts(time) * 0.9)));
}
{
  // Short steps on legs that give way now and then, in six of them the same twitches.
  const strides = 5;
  const look = { ...steps.walk, seconds: 1.2, speed: 0.62, stance: 0.68, front: 0.22, wide: 0.15, hips: -0.075, bob: 0.012, sway: 0.04, lean: 13, tilt: 5, twist: 3, arms: { shoulder: 3, middle: 14, swing: 6, down: 62, elbow: 62, bend: 5, fist: 50 } };
  const seconds = look.seconds * strides;
  const walks = gait(look);
  make("walk-tasered", { part: "legs", seconds, repeats: true, travel: [0, look.speed * seconds], blend: 0.3 }, (time) => {
    const pose = walks(time % look.seconds);
    const jerks = bursts(time);
    const next = shaken(pose, time, 0.15 + jerks * 0.9);
    // The arms have no place of their own, so they shake by their bones.
    for (const [side, m] of SIDES) {
      next[`${side}UpperArm`] = add(pose[`${side}UpperArm`], [buzz(time, 0.2 * m) * 5 - jerks * 12, 0, m * (buzz(time, 0.6) * 4 + jerks * 6)]);
      next[`${side}LowerArm`] = add(pose[`${side}LowerArm`], [0, -m * (jerks * 22 + buzz(time, 0.4 * m) * 6), 0]);
    }
    return { ...next, place: add(pose.place, [wave(time / seconds) * 0.03, -jerks * 0.03, 0]), hips: add(pose.hips, [jerks * 3, 0, wave((time * 2) / seconds) * 3]), neck: add(next.neck, [6, wave(time / seconds) * 8, 0]) };
  });
}
{
  // Shakes the hands, then the head, then everything, rolls the shoulders, and is fine.
  const seconds = 4;
  const moves = keys([0, [6, 8, 12, 0, 0]], [0.4, [4, 6, 16, 0, 0]], [1.3, [6, 9, 18, 0, 0]], [1.45, [10, 10, 14, 0, 0]], [2.1, [10, 10, 14, 0, 0]], [2.4, [0, -3, -10, 0, 0]], [2.9, [0, -4, -6, 14, 10]], [3.3, [0, -2, -4, -14, -10]], [seconds, [0, 1, 0, 0, 0]]);
  const place = keys([0, [0, 0.81, 0]], [1.4, [0, 0.79, 0]], [2.1, [0, 0.79, 0]], [2.4, [0, 0.85, 0]], [2.6, [0, 0.83, 0]], [seconds, [0, 0.84, 0]]);
  const [flicks, wags, all] = [keys([0.25, [0]], [0.45, [1]], [1.2, [1]], [1.4, [0]]), keys([1.2, [0]], [1.4, [1]], [1.95, [1]], [2.2, [0]]), keys([1.7, [0]], [1.9, [1]], [2.2, [1]], [2.4, [0]])];
  const rolls = keys([2.3, [0, 0]], [2.55, [16, -10]], [2.8, [10, 14]], [3.05, [0, 0]], [3.2, [14, -8]], [3.5, [0, 0]]);
  make("shake-off-tasered", { part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] }, (time) => {
    const [[flick], [wag], [shiver], [up, back]] = [flicks(time), wags(time), all(time), rolls(time)];
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: on(1), rightFoot: on(-1), leftShoulder: [0, back, up], rightShoulder: [0, -back, -up] };
    const turns = wave(time * 3.5) * wag;
    pose.chest = add(pose.chest, [0, -turns * 6, 0]);
    pose.neck = add(pose.neck, [0, turns * 14, 0]);
    pose.head = add(pose.head, [0, turns * 26, wave(time * 3.5, 0.2) * 6 * wag]);
    for (const [side, m] of SIDES) {
      const low = { at: [m * 0.33, 1.05, 0.22], fingers: [m * 0.2, -0.6, 0.8], palm: [-m * 0.3, -0.8, -0.5], elbow: [m, -0.6, -0.6], fist: 5 };
      const hand = handOver(LOOSE[`${side}Hand`], low, Math.max(flick, wag * 0.5));
      const snap = wave(time * 4.5, m > 0 ? 0 : 0.35) * flick;
      pose[`${side}Hand`] = { ...hand, at: add(hand.at, [0, snap * 0.045, 0]), fingers: add(hand.fingers, [m * snap * 0.3, snap * 0.8, 0]) };
    }
    const twitches = Math.max(shiver * 0.9, 0.35 * Math.max(0, 1 - time / 0.5));
    return shaken(pose, time, twitches);
  });
}
