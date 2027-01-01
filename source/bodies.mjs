// Pushing and pulling somebody who stands face to face, and moving somebody who lies still.
import { gait } from "./basics.mjs";
import { above, add, keys, make, mix, pointOn, rotated, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed, moved, ON_BACK } from "./together.mjs";

const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const LEFT = step(0.13, -0.05, 0, 0, 6);
const RIGHT = step(-0.13, -0.05, 0, 0, -6);
const SIDES = [["left", 1], ["right", -1]];
const leaning = ([pitch, up, head]) => ({ hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head, 0, 0], head: [head, 0, 0] });
/** The gun is at the side while both hands are busy, and back in the hand at the end. */
const slung = (until) => (until === undefined ? [[0, "side"]] : [[0, "side"], [until, "right"]]);

// -- Face to face ------------------------------------------------------------

/** Both hands flat on the chest of somebody who stands ahead, or closed around the vest. */
const onChest = (other, m, fist) => world({ at: add(pointOn(other, "chest", [-m * 0.11, 1.3, 0.13]), [0, 0, fist > 30 ? -0.08 : -0.03]), fingers: fist > 30 ? [-m * 0.2, 0.2, 1] : [0, 0.95, 0.3], palm: fist > 30 ? [-m * 0.4, -0.9, 0] : [0, -0.2, 1], elbow: [m, -0.9, -0.2], fist });
{
  // Hits after 0.4 seconds. The other one stumbles back.
  const seconds = 1.5;
  const at = [0, 0.66];
  const away = [0, -0.85];
  const hips = keys([0, [0, 0.84, 0]], [0.3, [0, 0.8, -0.05]], [0.45, [0, 0.79, 0.12]], [0.6, [0, 0.78, 0.22]], [1.05, [0, 0.81, 0.12]], [seconds, [0, 0.84, 0]]);
  const body = keys([0, [0, 1, 0]], [0.3, [-4, 0, 0]], [0.45, [14, 6, -8]], [0.6, [20, 8, -12]], [1.05, [8, 4, -4]], [seconds, [0, 1, 0]]);
  const left = track([0, LEFT], [0.18, LEFT], [0.32, step(0.13, 0.12, 0.06, 6, 6)], [0.46, step(0.13, 0.3, 0, 0, 6)], [1.05, step(0.13, 0.3, 0, 0, 6)], [1.2, step(0.13, 0.12, 0.05, 6, 6)], [1.36, LEFT]);
  const push = smooth(0.12, 0.4);
  const lets = smooth(0.62, 1.1);
  const other = (time) => {
    const theirs = keys([0, [0, 0.84, 0]], [0.38, [0, 0.84, 0]], [0.6, [0, 0.79, -0.24]], [0.95, [0, 0.77, -0.62]], [1.2, [0, 0.8, -0.85]], [seconds, [0, 0.84, away[1]]]);
    const lean = keys([0, [0, 1, 0]], [0.38, [0, 1, 0]], [0.5, [-8, -14, 12]], [0.7, [-4, -4, 10]], [0.95, [12, 10, -4]], [1.2, [8, 6, -2]], [seconds, [0, 1, 0]]);
    const l = track([0, LEFT], [0.42, LEFT], [0.55, step(0.15, -0.3, 0.06, -8, 6)], [0.68, step(0.16, -0.6, 0, 0, 10)], [1.05, step(0.16, -0.6, 0, 0, 10)], [1.2, step(0.14, -0.8, 0.05, 0, 6)], [1.32, step(0.13, -0.9, 0, 0, 6)]);
    const r = track([0, RIGHT], [0.66, RIGHT], [0.82, step(-0.15, -0.55, 0.07, -8, -8)], [0.98, step(-0.16, -1.02, 0, 0, -14)], [1.32, step(-0.16, -1.02, 0, 0, -14)], [1.4, step(-0.14, -0.95, 0.03, 0, -8)], [seconds, step(-0.13, -0.9, 0, 0, -6)]);
    const pose = { ...leaning(lean(time)), place: above(theirs(time)), leftFoot: l(time), rightFoot: r(time) };
    const flung = keys([0.4, [0]], [0.62, [1]], [0.95, [0.8]], [seconds, [0]])(time)[0];
    for (const [side, m] of SIDES) pose[`${side}Hand`] = handOver(inWorld(pose, LOOSE[`${side}Hand`]), inWorld(pose, { at: [m * 0.42, 1.25, 0.3], fingers: [m * 0.4, 0.4, 0.8], palm: [0, -0.7, 0.7], elbow: [m, -0.7, -0.3], fist: 12 }), flung);
    return pose;
  };
  make("push-away-other", { part: "whole", seconds, next: "idle", travel: away }, travelling(seconds, away, other));
  make("push-away", { part: "whole", seconds, next: "idle", gun: slung(1.05), partners: [{ animation: "push-away-other", at, turn: 180 }] }, (time) => {
    const pose = { ...leaning(body(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: RIGHT };
    const theirs = moved(rotated(other(Math.min(time, 0.62)), 180), [at[0], 0, at[1]]);
    for (const [side, m] of SIDES) {
      const hangs = inWorld(pose, LOOSE[`${side}Hand`]);
      const drawn = inWorld(pose, { at: [m * 0.2, 1.28, 0.2], fingers: [0, 0.95, 0.3], palm: [0, -0.2, 1], elbow: [m, -0.9, -0.4], fist: 8 });
      pose[`${side}Hand`] = handOver(handOver(handOver(hangs, drawn, smooth(0, 0.26)(time)), onChest(theirs, m, 8), push(time)), hangs, lets(time));
    }
    return pose;
  });
}
{
  // Takes hold after 0.4 seconds and pulls. Both stand close together at the end.
  const seconds = 1.5;
  const at = [0, 0.86];
  const closer = [0, 0.42];
  const hips = keys([0, [0, 0.84, 0]], [0.38, [0, 0.79, 0.14]], [0.5, [0, 0.79, 0.14]], [0.8, [0, 0.79, -0.1]], [seconds, [0, 0.84, 0]]);
  const body = keys([0, [0, 1, 0]], [0.38, [16, 8, -8]], [0.5, [16, 8, -8]], [0.8, [-8, -2, 4]], [seconds, [0, 1, 0]]);
  const left = track([0, LEFT], [0.12, LEFT], [0.24, step(0.13, 0.08, 0.05, 6, 6)], [0.36, step(0.13, 0.22, 0, 0, 6)], [0.95, step(0.13, 0.22, 0, 0, 6)], [1.1, step(0.13, 0.08, 0.05, 6, 6)], [1.25, LEFT]);
  const right = track([0, RIGHT], [0.5, RIGHT], [0.62, step(-0.15, -0.16, 0.05, 6, -14)], [0.75, step(-0.15, -0.28, 0, 0, -18)], [1.2, step(-0.15, -0.28, 0, 0, -18)], [1.32, step(-0.14, -0.14, 0.04, 6, -8)], [1.44, RIGHT]);
  const other = (time) => {
    const theirs = keys([0, [0, 0.84, 0]], [0.5, [0, 0.84, 0]], [0.8, [0, 0.78, 0.38]], [1, [0, 0.79, 0.46]], [seconds, [0, 0.84, closer[1]]]);
    const lean = keys([0, [0, 1, 0]], [0.48, [0, 1, 0]], [0.6, [10, 10, 14]], [0.8, [16, 6, 4]], [1, [-6, -2, -2]], [seconds, [0, 1, 0]]);
    const l = track([0, LEFT], [0.58, step(0.13, -0.05, 0.02, 14, 6)], [0.7, step(0.14, 0.2, 0.07, 6, 6)], [0.82, step(0.14, 0.56, 0, 0, 8)], [1.15, step(0.14, 0.56, 0, 0, 8)], [1.28, step(0.13, 0.45, 0.04, 0, 6)], [1.4, step(0.13, 0.37, 0, 0, 6)]);
    const r = track([0, RIGHT], [0.8, step(-0.13, -0.05, 0.05, 30, -6)], [0.92, step(-0.14, 0.2, 0.06, 6, -8)], [1.04, step(-0.13, 0.37, 0, 0, -6)]);
    const pose = { ...leaning(lean(time)), place: above(theirs(time)), leftFoot: l(time), rightFoot: r(time) };
    const flung = keys([0.45, [0]], [0.65, [1]], [0.95, [0.7]], [seconds, [0]])(time)[0];
    for (const [side, m] of SIDES) pose[`${side}Hand`] = handOver(inWorld(pose, LOOSE[`${side}Hand`]), inWorld(pose, { at: [m * 0.44, 1.12, 0.12], fingers: [m * 0.7, 0, 0.6], palm: [0, -1, 0.2], elbow: [m, -0.5, -0.8], fist: 12 }), flung);
    return pose;
  };
  make("grab-closer-other", { part: "whole", seconds, next: "idle", travel: closer }, travelling(seconds, closer, other));
  const grabs = smooth(0.08, 0.4);
  const lets = smooth(1.05, 1.4);
  make("grab-closer", { part: "whole", seconds, next: "idle", gun: slung(1.15), partners: [{ animation: "grab-closer-other", at, turn: 180 }] }, (time) => {
    const pose = { ...leaning(body(time)), place: above(hips(time)), leftFoot: left(time), rightFoot: right(time) };
    const theirs = moved(rotated(other(time), 180), [at[0], 0, at[1]]);
    for (const [side, m] of SIDES) {
      const hangs = inWorld(pose, LOOSE[`${side}Hand`]);
      pose[`${side}Hand`] = handOver(handOver(hangs, onChest(theirs, m, 55), grabs(time)), hangs, lets(time));
    }
    return pose;
  });
}

// -- Dragging a body ---------------------------------------------------------

/** How far ahead of whoever has the shoulders the body is. Its head is towards that one, and it looks up. */
const BODY_AT = [0, 0.75];
const LIES = moved(ON_BACK, [BODY_AT[0], 0, BODY_AT[1]]);
/** Arms that hang down from a body that is carried. */
const LIMP = (pose, spread = 0.36, low = 0.42) => ({
  ...pose,
  ...Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, world({ at: [m * spread, low, pose.armsAt], fingers: [m * 0.1, -1, 0.1], palm: [-m, 0, 0], elbow: [m, 0, -0.6], fist: 28 })])),
});
/** Held under the arms, with the heels on the ground. */
const HANGING = LIMP({
  place: above([0, 0.42, 0.72]), hips: [-52, 0, 0], spine: [4, 0, 0], chest: [6, 0, 0], neck: [22, 6, 4], head: [24, 8, 6], armsAt: 0.5,
  leftFoot: { at: [0.13, 0.09, 1.36], turn: [-58, 18], knee: [0.3, 1, 0] }, rightFoot: { at: [-0.13, 0.09, 1.32], turn: [-54, -24], knee: [-0.4, 1, 0] },
}, 0.4, 0.4);
/** Hands of the one behind, under the arms and in front of the chest. */
const underArms = (body, m) => world({ at: pointOn(body, "chest", [m * 0.18, 1.25, 0.04]), fingers: [-m * 0.6, 0.2, 0.8], palm: [-m * 0.4, 0.9, -0.2], elbow: [m, -0.2, -0.8], fist: 45 });
/** Bent over the shoulders of the body. */
const DRAGS = { place: above([0, 0.72, -0.08]), ...leaning([26, 12, -10]), leftFoot: step(0.2, 0.08, 0, 0, 14), rightFoot: step(-0.2, -0.24, 0, 0, -18) };
const holdsUp = (pose, body) => ({ ...pose, leftHand: underArms(body, 1), rightHand: underArms(body, -1) });
/** Between lying and hanging. */
function lifted(t) {
  const pose = { ...mixed(LIES, HANGING, t) };
  for (const name of ["leftFoot", "rightFoot"]) pose[name] = Object.fromEntries(["at", "turn", "knee"].map((key) => [key, mix(LIES[name][key], HANGING[name][key], t)]));
  for (const name of ["leftHand", "rightHand"]) pose[name] = handOver(LIES[name], HANGING[name], t);
  return pose;
}
const ofBody = (poseAt) => (time) => moved(poseAt(time), [-BODY_AT[0], 0, -BODY_AT[1]]);
const withBody = (animation) => [{ animation, at: BODY_AT, turn: 0 }];

/** Down with the hands at the shoulders of the body. */
const REACHES = { place: above([0, 0.52, -0.14]), ...leaning([46, 20, -18]) };
{
  const seconds = 2.2;
  const rises = smooth(1.1, 2);
  const body = (time) => lifted(rises(time));
  const down = smooth(0.1, 0.8);
  const hold = smooth(0.45, 0.95);
  const feet = {
    leftFoot: track([0, LEFT], [0.12, LEFT], [0.28, step(0.18, 0.02, 0.05, 6, 10)], [0.45, DRAGS.leftFoot]),
    rightFoot: track([0, RIGHT], [0.4, RIGHT], [0.55, step(-0.18, -0.15, 0.04, 6, -14)], [0.7, DRAGS.rightFoot]),
  };
  make("lift-body-lifted", { part: "whole", seconds, next: "hold-body-held" }, ofBody(body));
  make("lift-body", { part: "whole", seconds, next: "hold-body", gun: slung(), partners: withBody("lift-body-lifted") }, (time) => {
    const pose = { ...mixed(mixed(STAND, REACHES, down(time)), DRAGS, rises(time)), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
    const holding = holdsUp(pose, body(time));
    for (const name of ["leftHand", "rightHand"]) pose[name] = handOver(inWorld(pose, LOOSE[name]), holding[name], hold(time));
    return pose;
  });
}
{
  const options = { part: "whole", seconds: 4, repeats: true };
  const body = (time) => ({ ...HANGING, place: add(HANGING.place, [0, wave(time / 4) * 0.006, 0]) });
  make("hold-body-held", options, ofBody(body));
  make("hold-body", { ...options, gun: slung(), partners: withBody("hold-body-held") }, (time) => holdsUp({ ...DRAGS, place: add(DRAGS.place, [0, wave(time / 4) * 0.006, 0]), head: [-10, wave(time / 4, 0.2) * 8, 0] }, body(time)));
}
{
  // Backwards, so every number of a step goes the other way.
  const [seconds, speed] = [1.3, -0.55];
  const travel = [0, speed * seconds];
  const legs = gait({
    seconds, speed, stance: 0.64, front: -0.32, wide: 0.19, hips: 0, bob: 0, high: 0, sway: 0, tilt: 0, lean: 0, twist: 0, arms: { shoulder: 0, middle: 0, swing: 0, down: 0, elbow: 0, bend: 0, fist: 40 },
    plant: [[0, [0.05, 28]], [0.25, [0, 0]], [0.8, [0, 0]], [1, [0.01, -8]]], swing: [[0, [0.01, -8]], [0.5, [0.08, 6]], [1, [0.05, 28]]],
  });
  const options = { part: "whole", seconds, repeats: true, travel };
  // Every step pulls, so the body goes on in jerks.
  const jerk = (time) => wave((2 * time) / seconds) * 0.018;
  const body = (time) => {
    const sway = wave(time / seconds);
    const pose = { ...HANGING, place: add(HANGING.place, [sway * 0.02, 0, jerk(time)]), hips: [-52, sway * 3, sway * 2], head: [24, 8 + sway * 6, 6] };
    for (const name of ["leftFoot", "rightFoot"]) pose[name] = { ...pose[name], at: add(pose[name].at, [sway * 0.015, 0, jerk(time)]) };
    return pose;
  };
  make("drag-body-dragged", options, ofBody(body));
  make("drag-body", { ...options, gun: slung(), partners: withBody("drag-body-dragged") }, (time) => {
    const { leftFoot, rightFoot } = legs(time);
    const sway = wave(time / seconds);
    return holdsUp({ ...DRAGS, place: add(DRAGS.place, [sway * 0.025, Math.abs(sway) * 0.012, jerk(time) - 0.02]), hips: [26, 0, sway * 2], neck: [-10, sway * 4, 0], leftFoot, rightFoot }, body(time));
  });
}
{
  const seconds = 1.9;
  const falls = smooth(0.15, 0.6);
  const body = (time) => lifted(1 - falls(time));
  const lets = smooth(0.3, 0.75);
  const bends = keys([0, [0]], [0.4, [0.35]], [0.7, [0.2]], [1, [0]]);
  const rises = smooth(0.7, 1.7);
  const feet = {
    leftFoot: track([0, DRAGS.leftFoot], [1, DRAGS.leftFoot], [1.15, step(0.16, 0, 0.05, 6, 10)], [1.32, LEFT]),
    rightFoot: track([0, DRAGS.rightFoot], [1.3, DRAGS.rightFoot], [1.45, step(-0.16, -0.14, 0.05, 6, -12)], [1.6, RIGHT]),
  };
  make("drop-body-dropped", { part: "whole", seconds, next: "lying-on-back" }, ofBody(body));
  make("drop-body", { part: "whole", seconds, next: "idle", gun: slung(1.4), partners: withBody("drop-body-dropped") }, (time) => {
    const pose = { ...mixed(mixed(DRAGS, REACHES, bends(time)[0]), STAND, rises(time)), leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
    const holding = holdsUp(pose, body(Math.min(time, 0.35)));
    for (const name of ["leftHand", "rightHand"]) pose[name] = handOver(holding[name], inWorld(pose, LOOSE[name]), lets(time));
    return pose;
  });
}

// -- Carrying a body together ------------------------------------------------

/** The one behind has the shoulders, and the one in front the knees, with the back to the body. Both walk ahead. */
const FRONT_AT = [0, 1.42];
const CARRIED = LIMP({
  place: above([0, 0.7, 0.84]), hips: [-76, 0, 0], spine: [6, 0, 0], chest: [6, 0, 0], neck: [12, 6, 4], head: [14, 10, 6], armsAt: 0.44,
  leftFoot: { at: [0.3, 0.5, 1.46], turn: [-10, 14], knee: [0.3, 1, 0] }, rightFoot: { at: [-0.3, 0.5, 1.46], turn: [-10, -14], knee: [-0.3, 1, 0] },
}, 0.42, 0.38);
const BEHIND = { place: above([0, 0.79, -0.06]), ...leaning([8, 4, -2]) };
const AHEAD = { place: above([0, 0.79, FRONT_AT[1]]), ...leaning([10, 4, -4]) };
/** Hands of the one in front, under the knees. */
const underKnees = (m, by) => world({ at: add([m * 0.25, 0.7, 1.24], by), fingers: [-m * 0.3, 0.3, -0.9], palm: [-m * 0.3, 0.95, 0.1], elbow: [m, 0, -0.6], fist: 45 });
/** Everybody and the body, moved by as much as it swings. */
function carried(by, tilt = 0) {
  const body = moved({ ...CARRIED, hips: [-76, 0, tilt] }, by);
  return {
    body,
    behind: (pose) => holdsUp(pose, body),
    ahead: (pose) => ({ ...pose, leftHand: underKnees(1, by), rightHand: underKnees(-1, by) }),
  };
}
/** Makes the three animations of one movement. Their poses are where the one behind has its place. */
function trio(name, options, nexts, { travels = [], guns = slung() }, posesAt) {
  const { seconds, travel } = options;
  const who = [["back", [0, 0]], ["front", FRONT_AT], ["carried", BODY_AT]];
  who.forEach(([role, [x, z]], i) => {
    const goes = travels[i] ?? travel;
    make(`${name}-${role}`, { part: "whole", ...options, travel: goes, ...(nexts && { next: nexts[i] }), ...(i < 2 && { gun: guns }), ...(i === 0 && { partners: who.slice(1).map(([other, at]) => ({ animation: `${name}-${other}`, at, turn: 0 })) }) },
      travelling(seconds, goes, (time) => moved(posesAt(time)[i], [-x, 0, -z])));
  });
}
{
  const look = { seconds: 1.2, speed: 0.85, stance: 0.65, front: 0.3, wide: 0.14, hips: 0, bob: 0, high: 0, sway: 0, tilt: 0, lean: 0, twist: 0, arms: { shoulder: 0, middle: 0, swing: 0, down: 0, elbow: 0, bend: 0, fist: 40 }, plant: [[0, [0.015, -10]], [0.2, [0, 0]], [0.6, [0, 0]], [1, [0.07, 30]]], swing: [[0, [0.07, 30]], [0.4, [0.1, 16]], [1, [0.015, -10]]] };
  const { seconds } = look;
  const travel = [0, look.speed * seconds];
  const legs = gait(look);
  trio("carry-body", { seconds, repeats: true, travel }, null, {}, (time) => {
    const gone = [0, 0, (travel[1] * time) / seconds];
    const sway = wave(time / seconds);
    const bob = Math.abs(sway) * 0.014;
    const all = carried(add(gone, [sway * 0.02, bob, 0]), sway * 3);
    // In step, but not quite.
    const walks = (pose, late, z) => {
      const { leftFoot, rightFoot } = legs((time - late + seconds) % seconds);
      const on = (foot) => ({ ...foot, at: add(foot.at, add(gone, [0, 0, z])) });
      return { ...pose, place: add(pose.place, add(gone, [sway * 0.02, bob, 0])), chest: add(pose.chest, [0, 0, sway * 2]), leftFoot: on(leftFoot), rightFoot: on(rightFoot) };
    };
    return [all.behind(walks(BEHIND, 0, -0.05)), all.ahead(walks(AHEAD, 0.05, FRONT_AT[1])), all.body];
  });
}
{
  // Two swings, and it flies to the left after 1.5 seconds.
  const seconds = 2.8;
  const letsGo = 1.5;
  const away = [1.35, 0];
  const swing = keys([0, [0, 0]], [0.35, [-0.16, 0.04]], [0.75, [0.16, 0.05]], [1.1, [-0.24, 0.08]], [letsGo, [0.34, 0.16]]);
  const lies = moved(LIES, [away[0], 0, away[1]]);
  const flight = keys([letsGo, [0.34, 0.86, 0.84]], [1.7, [0.85, 0.72, 0.85]], [1.95, [1.3, 0.16, 0.85]], [2.05, lies.place.map((v, i) => (i === 1 ? 0.14 : v))]);
  const lands = smooth(1.65, 2.05);
  const weight = keys([0, [0]], [0.35, [-0.06]], [0.75, [0.06]], [1.1, [-0.09]], [letsGo, [0.12]], [1.9, [0.06]], [seconds, [0]]);
  const rests = smooth(1.9, seconds);
  const lets = smooth(letsGo, 2);
  const bodyAt = (time) => {
    const [x, y] = swing(time);
    const { body } = carried([x, y, 0], x * 60);
    if (time <= letsGo) return body;
    const t = lands(time);
    const pose = { ...mixed(body, lies, t), place: above(flight(time)) };
    // Arms and legs fly along, until they are on the ground.
    const flown = add(pose.place, body.place.map((v) => -v));
    for (const name of ["leftFoot", "rightFoot"]) pose[name] = { at: mix(add(body[name].at, flown), lies[name].at, t), turn: mix(body[name].turn, lies[name].turn, t), knee: mix(body[name].knee, lies[name].knee, t) };
    for (const name of ["leftHand", "rightHand"]) pose[name] = { ...handOver(body[name], lies[name], t), at: mix(add(body[name].at, flown), lies[name].at, t) };
    return pose;
  };
  /** Wide feet, and back to standing. */
  const feet = (z) => Object.fromEntries(SIDES.map(([side, m]) => {
    const wide = step(m * 0.24, z - 0.05, 0, 0, m * 14);
    const [from, to] = m > 0 ? [2.1, 2.45] : [2.35, 2.7];
    const lift = m > 0 ? 0 : 0.12;
    return [`${side}Foot`, track([0, step(m * 0.14, z - 0.05, 0, 0, m * 8)], [0.1 + lift, step(m * 0.19, z - 0.05, 0.04, 0, m * 10)], [0.22 + lift, wide], [from, wide], [(from + to) / 2, step(m * 0.18, z - 0.05, 0.04, 4, m * 10)], [to, step(m * 0.13, z - 0.05, 0, 0, m * 6)])];
  }));
  const [backFeet, frontFeet] = [feet(0), feet(FRONT_AT[1])];
  trio("dump-body", { seconds, travel: [0, 0] }, ["idle", "idle", "lying-on-back"], { travels: [[0, 0], [0, 0], away], guns: slung(2.2) }, (time) => {
    const [x, y] = swing(time);
    const all = carried([x, y, 0]);
    const stand = (pose, z, legs) => {
      const [side] = weight(time);
      const t = rests(time);
      const next = { ...mixed({ ...pose, place: add(pose.place, [side, -0.05, 0]) }, moved(STAND, [0, 0, z]), t), leftFoot: legs.leftFoot(time), rightFoot: legs.rightFoot(time) };
      next.hips = add(next.hips, [0, side * 120, 0]);
      next.chest = add(next.chest, [0, side * 160, 0]);
      return next;
    };
    const free = (pose) => {
      for (const name of ["leftHand", "rightHand"]) pose[name] = handOver(pose[name], inWorld(pose, LOOSE[name]), lets(time));
      return pose;
    };
    return [free(all.behind(stand(BEHIND, 0, backFeet))), free(all.ahead(stand(AHEAD, FRONT_AT[1], frontFeet))), bodyAt(time)];
  });
}
