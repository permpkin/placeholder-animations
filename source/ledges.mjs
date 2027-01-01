// On the edge of something high: getting up there, along it, and down again, on purpose or not.
import { above, add, ANKLE, keys, make, mix, step, track, travelling, wave, world } from "./rig.mjs";
import { gunUntil, handOver, inWorld, LOOSE, ON_FRONT, onGround, trunk } from "./together.mjs";

const SIDES = [["left", 1], ["right", -1]];
const NO_GUN = [[0, "side"]];
const STANDS = [0, 1, 0, 0, 0];
const on = (m, z = -0.05, y = 0, lift = 0, pitch = 0) => ({ ...step(m * 0.13, z, y + lift, pitch, m * 6), knee: [m * 0.1, 0, 1], toes: Math.min(0, -pitch * 0.6) });

/** Metres from the feet of somebody who hangs there up to the ledge and ahead to its wall, and from the ground to the ledge. The page with the animations has the same one. */
const [HIGH, FACE] = [1.85, 0.3];
const TOP = 2.45;

// -- Hanging -----------------------------------------------------------------

const grips = (m, x = m * 0.2) => world({ at: [x, HIGH - 0.03, FACE - 0.06], fingers: [0, 0.45, 0.9], palm: [0, -0.9, 0.45], elbow: [m * 0.6, -1, 0], fist: 45 });
/** The toes are against the wall. */
const braced = (m, y = 0.2, x = m * 0.11) => ({ at: [x, ANKLE + y - 0.13, 0.07], turn: [24, m * 6], knee: [m * 0.7, 0, 1], toes: 0 });
const HANGS = [5, 2, -14, 0, 0];
const HUNG = [0, 0.84, -0.06];
make("ledge-hang", { part: "whole", seconds: 5, repeats: true, blend: 0.25, gun: NO_GUN }, (time) => {
  const [look, nod] = keys([0, [0, 0]], [0.9, [0, 0]], [1.5, [44, 4]], [2.3, [44, 4]], [3, [-40, 8]], [3.8, [-40, 8]], [5, [0, 0]])(time);
  return { ...trunk(add(HANGS, [wave(time / 2.5) * 1, 0, nod, look, wave(time / 5) * 1.5])), place: above(add(HUNG, [wave(time / 5) * 0.015, wave(time / 2.5) * 0.004, 0])), leftFoot: braced(1), rightFoot: braced(-1, 0.13), leftHand: grips(1), rightHand: grips(-1) };
});
{
  // The hand in front reaches out, the body swings after it, and the other hand closes up.
  const [seconds, way] = [1.5, 0.36];
  const goes = (from, until) => keys([from * seconds, [0]], [until * seconds, [1]]);
  const [reaches, follows, treads, trails] = [goes(0.04, 0.32), goes(0.54, 0.82), goes(0.12, 0.4), goes(0.6, 0.88)];
  for (const [side, m] of SIDES) {
    const travel = [m * way, 0];
    const limb = (go, make_, high) => (time) => {
      const [t] = go(time);
      const thing = make_(t * m * way);
      return { ...thing, at: add(thing.at, [0, Math.sin(Math.PI * t) * high, -Math.sin(Math.PI * t) * 0.03]) };
    };
    const [front, back] = [m, -m];
    const named = (it, name) => `${it > 0 ? "left" : "right"}${name}`;
    const frontHand = limb(reaches, (x) => grips(front, front * 0.2 + x), 0.06);
    const backHand = limb(follows, (x) => grips(back, back * 0.2 + x), 0.05);
    const frontFoot = limb(treads, (x) => braced(front, 0.2, front * 0.11 + x), 0.03);
    const backFoot = limb(trails, (x) => braced(back, 0.13, back * 0.11 + x), 0.03);
    make(`ledge-shimmy-${side}`, { part: "whole", seconds, repeats: true, travel, blend: 0.25, gun: NO_GUN }, travelling(seconds, travel, (time) => {
      const t = time / seconds;
      const swing = wave(t, -0.2);
      return {
        ...trunk(add(HANGS, [0, 0, 4, m * 30, 0])), hips: [5, m * swing * 5, -m * swing * 7],
        place: above(add(HUNG, [m * (way * t + swing * 0.045), wave(2 * t) * 0.012, 0])),
        [named(front, "Foot")]: frontFoot(time), [named(back, "Foot")]: backFoot(time), [named(front, "Hand")]: frontHand(time), [named(back, "Hand")]: backHand(time),
      };
    }));
  }
}

// -- Up ----------------------------------------------------------------------

{
  // Looks up at it, swings the arms back, and has it at 0.95 seconds. The legs swing on and find the wall.
  const [seconds, travel, takes] = [1.7, [0, 0.4, TOP - HIGH], 0.95];
  const by = [0, travel[2], travel[1]];
  const place = keys([0, [0, 0.84, 0]], [0.2, [0, 0.83, 0]], [0.52, [0, 0.62, -0.04]], [0.7, [0, 0.9, 0.1]], [takes, add([0, 0.9, 0], [0, by[1] - 0.02, 0.3])], [1.15, add([0, 0.82, 0.02], by)], [1.4, add([0, 0.845, -0.05], by)], [seconds, add(HUNG, by)]);
  const moves = keys([0, STANDS], [0.2, [0, -1, -26, 0, 0]], [0.52, [26, 14, -44, 0, 0]], [0.7, [2, -2, -28, 0, 0]], [takes, [-4, -4, -20, 0, 0]], [1.15, [-10, 0, -6, 0, 0]], [1.4, [9, 3, -16, 0, 0]], [seconds, HANGS]);
  const foot = (m, y) => track([0, on(m)], [0.58, { ...on(m), turn: [6, m * 6] }], [0.7, on(m, 0, 0.03, 0, 45)], [takes, { ...on(m, 0.12, by[1] + 0.02, 0, 40), knee: [m * 0.2, 0, 1] }], [1.13, { ...braced(m), at: [m * 0.12, by[1] + ANKLE + y + 0.06, by[2] + 0.12], turn: [-4, m * 6] }], [1.4, { ...braced(m), at: [m * 0.11, by[1] + ANKLE + y - 0.04, by[2] + 0.02] }], [seconds, { ...braced(m, y), at: add(braced(m, y).at, by) }]);
  const [leftFoot, rightFoot] = [foot(1, 0.2), foot(-1, 0.13)];
  const back = (m) => ({ at: [m * 0.33, 1.05, -0.32], fingers: [0, -0.8, -0.6], palm: [-m, 0, 0], elbow: [m * 0.6, 0.3, -1], fist: 10 });
  const up = (m) => ({ at: [m * 0.2, 1.82, 0.12], fingers: [0, 1, 0.2], palm: [0, -0.2, 1], elbow: [m * 0.7, -0.6, 0.4], fist: 5 });
  const hand = (m) => track([0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.2, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.5, back(m)], [0.75, up(m)]);
  const hands = { left: hand(1), right: hand(-1) };
  const holds = keys([0.76, [0]], [takes, [1]]);
  make("ledge-jump-up", { part: "whole", seconds, travel, next: "ledge-hang", blend: 0.2, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    for (const [side, m] of SIDES) pose[`${side}Hand`] = { ...handOver(inWorld(pose, hands[side](time)), { ...grips(m), at: add(grips(m).at, by) }, holds(time)[0]), fist: 5 + 40 * holds(time)[0] };
    return pose;
  }));
}
{
  // Pulls until the chin is over it, gets the weight onto the hands, and a foot up beside them.
  const [seconds, travel] = [3, [0, 0.75, HIGH]];
  const place = keys([0, HUNG], [0.25, [0, 0.8, -0.05]], [0.9, [0.02, 1.32, -0.12]], [1.15, [0, 1.42, -0.1]], [1.5, [-0.02, 1.8, -0.03]], [1.9, [0.05, 2.16, 0.2]], [2.25, [0.02, HIGH + 0.5, 0.52]], [2.6, [0, HIGH + 0.7, 0.72]], [seconds, [0, HIGH + 0.84, travel[1]]]);
  const moves = keys([0, HANGS], [0.25, [2, 0, -20, 0, 0]], [0.9, [8, 6, -14, 0, 3]], [1.15, [16, 10, -10, 0, 0]], [1.5, [34, 14, -18, 0, 0]], [1.9, [50, 16, -24, 0, -4]], [2.25, [40, 16, -10, 0, 0]], [2.6, [18, 8, -8, 0, 0]], [seconds, STANDS]);
  const wall = (m, y, pitch = 28) => ({ ...braced(m, y), turn: [pitch, m * 6], knee: [m * 1.3, 0.1, 0.7] });
  const left = track([0, braced(1)], [0.35, braced(1)], [0.6, wall(1, 0.5)], [1.05, wall(1, 0.5)], [1.4, wall(1, 0.95)], [1.7, wall(1, 1.05, 40)], [2.05, { ...on(1, 0.18, HIGH, 0.2, 40), knee: [0.4, 0, 1] }], [2.35, on(1, 0.62, HIGH)], [2.62, on(1, 0.62, HIGH)], [2.8, on(1, 0.7, HIGH, 0.03)], [2.92, on(1, travel[1] - 0.05, HIGH)]);
  const right = track([0, braced(-1, 0.13)], [0.55, braced(-1, 0.13)], [0.85, wall(-1, 0.68)], [1.2, wall(-1, 0.75)], [1.55, { ...wall(-1, 1.45, 20), at: [-0.2, ANKLE + 1.45, -0.02], knee: [-1, 0.3, 0.6] }], [1.85, { ...on(-1, 0.46, HIGH), at: [-0.2, HIGH + ANKLE, 0.46], knee: [-0.7, 0.2, 1] }], [2.45, { ...on(-1, 0.46, HIGH), at: [-0.2, HIGH + ANKLE, 0.46], knee: [-0.7, 0.2, 1] }], [2.62, on(-1, 0.6, HIGH, 0.05)], [2.78, on(-1, travel[1] - 0.05, HIGH)]);
  const flat = (m) => world({ at: [m * 0.27, HIGH + 0.05, FACE + 0.08], fingers: [-m * 0.4, 0, 1], palm: [0, -1, 0], elbow: [m, 0.4, -0.7], fist: -10 });
  const [presses, lets] = [keys([1.05, [0]], [1.35, [1]]), keys([2.05, [0]], [2.6, [1]])];
  make("ledge-pull-up", { part: "whole", seconds, travel, next: "idle", blend: 0.2, gun: gunUntil(seconds) }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: left(time), rightFoot: right(time) };
    for (const [side, m] of SIDES) pose[`${side}Hand`] = handOver(handOver(grips(m), flat(m), presses(time)[0]), inWorld(pose, LOOSE[`${side}Hand`]), lets(time)[0]);
    return pose;
  }));
}

// -- Down --------------------------------------------------------------------

/** Falling face down with everything going around, at some share of the time. Whoever begins to fall ends in the first pose of it. */
const falls = (t) => {
  const pose = { ...trunk([48 + wave(t) * 4, -4, -26 + wave(t, 0.3) * 6, wave(t) * 10, wave(t, 0.1) * 6]), place: above([0, 0.84, 0]) };
  for (const [side, m] of SIDES) {
    const u = t + (m > 0 ? 0 : 0.5);
    pose[`${side}Hand`] = { at: [m * 0.42, 1.5 + wave(u) * 0.2, 0.05 + wave(u, 0.25) * 0.2], fingers: [m * 0.6, 0.6 + wave(u) * 0.4, 0.5], palm: [0, -0.6, 0.8], elbow: [m, -0.4, -0.3], fist: 4 };
    pose[`${side}Foot`] = { in: "hips", at: [m * 0.15, 0.22 + wave(u, 0.2) * 0.08, 0.02 + wave(u) * 0.24], turn: [40, m * 10], knee: [m * 0.2, 0, 1], toes: -10 };
  }
  return pose;
};
make("falling", { part: "whole", seconds: 0.8, repeats: true, blend: 0.15, gun: NO_GUN }, (time) => falls(time / 0.8));

{
  // On the edge, 0.18 m ahead, with the toes over it. The arms go around, it nearly has it, looks down, and is gone at 2.4 seconds.
  const [seconds, travel, tips] = [3, [0, 0.95, -1.1], 2.35];
  const last = falls(0);
  const place = keys([0, [0, 0.84, 0]], [0.35, [0, 0.82, 0.1]], [0.75, [0, 0.8, -0.08]], [1.15, [0, 0.82, 0.12]], [1.55, [0, 0.79, -0.05]], [1.95, [0, 0.83, 0.09]], [tips, [0, 0.76, 0.32]], [2.65, [0, 0.42, 0.66]], [seconds, [0, 0.84 + travel[2], travel[1]]]);
  const moves = keys([0, STANDS], [0.35, [16, 8, 6, 0, 0]], [0.75, [-10, -4, 10, 0, 6]], [1.15, [20, 10, 4, 0, -5]], [1.55, [-8, -2, 14, 0, 0]], [1.95, [8, 8, 30, 0, 0]], [tips, [30, 4, 10, 0, 0]], [2.65, [44, -2, -20, 0, 0]], [seconds, [48, -4, -26, 0, 0]]);
  const circles = keys([0, [0]], [0.3, [1]], [2.6, [1]], [seconds, [0]]);
  // It tips over around the edge, and the feet leave it last.
  const foot = (m) => {
    const stood = on(m, -0.05);
    const toes = (pitch, y, z) => ({ ...stood, at: [m * 0.13, ANKLE + y, z], turn: [pitch, m * 6], toes: -pitch * 0.6 });
    return track([0, { ...stood, toes: 0 }], [0.35, toes(20, 0.03, -0.03)], [0.75, toes(-10, 0.02, -0.05)], [1.15, m > 0 ? toes(24, 0.035, -0.02) : toes(20, 0.2, -0.22)], [1.55, toes(-8, 0.015, -0.05)], [1.95, toes(4, 0, -0.05)], [tips, toes(48, 0.1, 0)], [2.6, toes(66, 0.05, 0.1)], [2.8, { ...toes(70, -0.35, 0.3) }]);
  };
  const [leftFoot, rightFoot] = [foot(1), foot(-1)];
  const lets = keys([2.55, [0]], [seconds, [1]]);
  make("ledge-fall", { part: "whole", seconds, travel, next: "falling", blend: 0.2, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)) };
    const [flails] = circles(time);
    const [gone] = lets(time);
    const feet = { left: leftFoot(time), right: rightFoot(time) };
    for (const [side, m] of SIDES) {
      const t = time * 1.7 + (m > 0 ? 0 : 0.35);
      const around = { at: [m * 0.45, 1.42 + wave(t) * 0.24, wave(t, 0.25) * 0.24], fingers: [m * 0.7, wave(t) * 0.8, 0.3 + wave(t, 0.25) * 0.5], palm: [0, -1, 0.3], elbow: [m, -0.4, -0.4], fist: 4 };
      pose[`${side}Hand`] = handOver(handOver(LOOSE[`${side}Hand`], around, flails), last[`${side}Hand`], gone);
      pose[`${side}Foot`] = { ...feet[side], to: [last[`${side}Foot`], gone] };
    }
    return pose;
  }));
}
{
  // Looks down, drops, and lands at 1.25 seconds, deep in the knees with a hand on the ground.
  const [seconds, travel, lands] = [2.4, [0, 1.3, -TOP], 1.25];
  const down = travel[2];
  const place = keys([0, [0, 0.84, 0]], [0.3, [0, 0.82, 0.02]], [0.55, [0, 0.66, 0.04]], [0.72, [0, 0.93, 0.3]], [0.85, [0, 0.93, 0.6]], [1, [0, 0.45, 0.85]], [1.12, [0, -0.35, 1.02]], [lands, [0, down + 0.78, 1.16]], [1.42, [0, down + 0.38, 1.2]], [1.62, [0, down + 0.4, 1.2]], [2.1, [0, down + 0.76, 1.27]], [seconds, [0, down + 0.84, travel[1]]]);
  const moves = keys([0, STANDS], [0.3, [10, 8, 28, 0, 0]], [0.55, [30, 14, 0, 0, 0]], [0.75, [8, 4, 14, 0, 0]], [1.05, [4, 6, 26, 0, 0]], [lands, [16, 10, 10, 0, 0]], [1.42, [44, 20, -20, 0, 0]], [1.62, [42, 18, -24, 0, 0]], [2.1, [12, 6, -8, 18, 0]], [seconds, STANDS]);
  const foot = (m, off) => track([0, on(m)], [0.6, { ...on(m), turn: [4, m * 6] }], [0.72 + off, on(m, 0.04, 0.03, 0, 50)], [0.95, { ...on(m, 0.78 + m * 0.08, 0.12, 0, 16), knee: [m * 0.3, 0, 1] }], [1.12, { ...on(m, 1.08 + m * 0.05, -1.05, 0, 14), knee: [m * 0.3, 0, 1] }], [lands, on(m, 1.2 + m * 0.05, down)], [1.75, { ...on(m, 1.2 + m * 0.05, down), knee: [m * 0.45, 0, 1] }], [1.95 + off * 4, on(m, 1.23, down, 0.03)], [2.12 + off * 4, on(m, travel[1] - 0.05, down)]);
  const [leftFoot, rightFoot] = [foot(1, 0), foot(-1, 0.05)];
  const out = (m) => ({ at: [m * 0.5, 1.5, 0.02], fingers: [m, 0.3, 0.2], palm: [0, -1, 0.1], elbow: [m * 0.6, -0.6, -0.6], fist: 5 });
  const back = (m) => ({ at: [m * 0.36, 1.1, -0.28], fingers: [m * 0.2, -0.8, -0.5], palm: [-m, 0, 0], elbow: [m, 0.2, -1], fist: 10 });
  const hand = (m) => track([0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.3, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.55, back(m)], [0.8, out(m)], [1.2, out(m)], [1.45, { ...out(m), at: [m * 0.46, 1.3, 0.16] }], [seconds - 0.1, LOOSE[m > 0 ? "leftHand" : "rightHand"]]);
  const hands = { left: hand(1), right: hand(-1) };
  const touches = keys([lands, [0]], [1.42, [1]], [1.65, [1]], [1.95, [0]]);
  const ground = world({ at: [0.16, down + 0.12, 1.55], fingers: [-0.2, -0.3, 1], palm: [0, -1, 0], elbow: [1, 0.2, 0], fist: 5 });
  make("ledge-jump-down", { part: "whole", seconds, travel, next: "idle", blend: 0.2, gun: gunUntil(seconds) }, travelling(seconds, travel, (time) => {
    const pose = { ...trunk(moves(time)), place: above(place(time)), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    for (const [side] of SIDES) pose[`${side}Hand`] = inWorld(pose, hands[side](time));
    pose.leftHand = handOver(pose.leftHand, ground, touches(time)[0]);
    return pose;
  }));
}
{
  // The end of "falling": all of it hits the ground at once, comes up a little, and stays there.
  const [seconds, hits] = [1.6, 0.16];
  const first = falls(0);
  const place = keys([0, [0, 0.62, 0]], [hits, [0, 0.17, 0.08]], [hits + 0.12, [0, 0.27, 0.1]], [hits + 0.26, [0, 0.16, 0.1]], [hits + 0.34, [0, 0.18, 0.1]], [0.75, [0, 0.15, 0.1]], [seconds, [0, 0.15, 0.1]]);
  const moves = keys([0, [48, -4, -26, 0, 0]], [hits, [87, -4, -16, 0, 0]], [hits + 0.12, [84, 4, 12, 0, 0]], [hits + 0.28, [88, -2, -10, 0, 0]], [0.75, [88, -1, -4, 0, 0]], [seconds, [88, -1, -4, 0, 0]]);
  const settles = keys([hits, [0]], [0.9, [1]]);
  const spread = (m, y) => world({ at: [m * 0.55, y, 0.78], fingers: [m * 0.6, 0, 0.8], palm: [0, -1, 0], elbow: [m, 0.2, -0.2], fist: 5 });
  const lands = keys([0, [0]], [hits, [1]]);
  const bounce = keys([hits, [0.09]], [hits + 0.12, [0.2]], [hits + 0.27, [0.09]]);
  const flat = (m, y) => ({ at: [m * 0.2, 0.16 + y, -0.66], turn: [112, m * 26], knee: [m, -0.3, 0.2], toes: 0 });
  make("fall-flat", { part: "whole", seconds, next: "lying-on-front", blend: 0.06, gun: NO_GUN }, (time) => {
    const [t] = settles(time);
    const [down] = lands(time);
    const pose = { ...trunk(moves(time)), place: above(place(time)) };
    for (const name of ["hips", "spine", "chest", "neck", "head"]) pose[name] = mix(pose[name], ON_FRONT[name], t);
    pose.neck = add(pose.neck, [0, 24 * down * (1 - t), 0]);
    pose.head = add(pose.head, [0, 40 * down * (1 - t), 0]);
    const legs = keys([hits, [0]], [hits + 0.14, [0.26]], [hits + 0.32, [0]], [seconds, [0]])(time)[0];
    for (const [side, m] of SIDES) {
      const hand = handOver(inWorld(pose, first[`${side}Hand`]), spread(m, bounce(time)[0]), down);
      pose[`${side}Hand`] = handOver(hand, ON_FRONT[`${side}Hand`], t);
      const lies = ON_FRONT[`${side}Foot`];
      const goal = flat(m, legs);
      pose[`${side}Foot`] = { ...first[`${side}Foot`], to: [{ ...goal, at: mix(goal.at, lies.at, t), turn: mix(goal.turn, lies.turn, t), knee: mix(goal.knee, lies.knee, t) }, down] };
    }
    return onGround(pose);
  });
}

// -- Cannonball --------------------------------------------------------------

/** Rolled up in the air, with the arms around the shins. */
const BALL = {
  ...trunk([22, 32, 26, 0, 0]), place: above([0, 0.84, 0]),
  ...Object.fromEntries(SIDES.flatMap(([side, m]) => [
    [`${side}Foot`, { in: "hips", at: [m * 0.08, 0.71, 0.17], turn: [30, m * 4], knee: [m * 0.1, 1, 0.75], toes: -10 }],
    [`${side}Hand`, { at: [m * 0.09, 1.08, 0.4], fingers: [-m, -0.35, 0.1], palm: [0, 0, -1], elbow: [m, -0.2, 0.2], fist: 30 }],
  ])),
};
make("cannonball", { part: "whole", seconds: 1.2, repeats: true, blend: 0.15, gun: NO_GUN }, (time) => ({ ...BALL, hips: add(BALL.hips, [wave(time / 1.2) * 5, 0, 0]) }));
{
  // Two quick steps to the edge, off with one foot, and rolled up at the highest point.
  const [seconds, travel] = [1.45, [0, 1.75, 0.45]];
  const place = keys([0, [0, 0.84, 0]], [0.3, [0, 0.79, 0.14]], [0.6, [0, 0.76, 0.46]], [0.72, [0, 0.72, 0.62]], [0.88, [0, 0.95, 0.88]], [1.2, [0, 1.26, 1.4]], [seconds, [0, 0.84 + travel[2], travel[1]]]);
  const moves = keys([0, STANDS], [0.3, [12, 4, -6, 0, 0]], [0.7, [16, 8, -10, 0, 0]], [0.88, [0, -4, -10, 0, 0]], [1.2, [6, 14, 16, 0, 0]], [seconds, [22, 32, 26, 0, 0]]);
  const left = track([0, on(1)], [0.05, on(1)], [0.18, on(1, 0.18, 0, 0.09)], [0.32, on(1, 0.38)], [0.5, on(1, 0.38)], [0.62, on(1, 0.4, 0, 0.12, 40)], [0.8, { ...on(1, 0.95, 0, 0.42, 10), knee: [0.1, 0.3, 1] }], [1, { ...on(1, 1.35, 0, 0.75, 10), knee: [0.1, 0.6, 1] }]);
  const right = track([0, on(-1)], [0.3, on(-1, -0.05, 0, 0.02, 25)], [0.45, on(-1, 0.35, 0, 0.1)], [0.6, on(-1, 0.68)], [0.74, { ...on(-1, 0.68), turn: [8, -6] }], [0.88, on(-1, 0.74, 0, 0.09, 50)], [1.1, { ...on(-1, 1.2, 0, 0.55, 30), knee: [-0.1, 0.4, 1] }]);
  const swing = (m) => ({ at: [m * 0.28, 1.1, m * 0.2], fingers: [0, -0.4, 1], palm: [-m, 0, 0], elbow: [m * 0.6, -0.4, -1], fist: 45 });
  const up = (m) => ({ at: [m * 0.4, 1.76, 0.12], fingers: [m * 0.3, 1, 0.2], palm: [0, 0, 1], elbow: [m, -0.2, 0.3], fist: 5 });
  const hand = (m) => track([0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.3, { ...swing(m), at: [m * 0.28, 1.1, -m * 0.2] }], [0.6, swing(m)], [0.88, up(m)], [1.02, up(m)], [seconds - 0.1, BALL[m > 0 ? "leftHand" : "rightHand"]]);
  const hands = { left: hand(1), right: hand(-1) };
  const tucks = keys([0.92, [0]], [seconds - 0.1, [1]]);
  make("cannonball-jump", { part: "whole", seconds, travel, next: "cannonball", blend: 0.2, gun: NO_GUN }, travelling(seconds, travel, (time) => {
    const [t] = tucks(time);
    return { ...trunk(moves(time)), place: above(place(time)), leftFoot: { ...left(time), to: [BALL.leftFoot, t] }, rightFoot: { ...right(time), to: [BALL.rightFoot, t] }, leftHand: hands.left(time), rightHand: hands.right(time) };
  }));
}
