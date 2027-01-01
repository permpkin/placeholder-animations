// On a toilet, and at a table. Both seats are where "sit-down" of items.mjs leads, and as high as the chair there, so that one and "stand-up" go with these too.
import { SITS } from "./items.mjs";
import { above, add, keys, make, step, wave, world } from "./rig.mjs";
import { handAt, handOver, inWorld } from "./together.mjs";

const SIDES = [["left", 1], ["right", -1]];
const NO_GUN = [[0, "side"]];
/** Leans at the hips, bends the back, nods and turns the head. */
const trunk = ([pitch, up, head, look = 0, tilt = 0]) => ({ hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head * 0.4, look * 0.4, tilt * 0.4], head: [head * 0.6, look * 0.6, tilt * 0.6] });
const hands = (handOf) => Object.fromEntries(SIDES.map(([side, m]) => [`${side}Hand`, handOf(m)]));

// -- Toilet ------------------------------------------------------------------

const SEAT = [0, 0.56, -0.42];
const FEET = { leftFoot: { ...step(0.2, -0.02, 0, 0, 16), knee: [0.35, 0.6, 1] }, rightFoot: { ...step(-0.2, -0.04, 0, 0, -16), knee: [-0.35, 0.6, 1] } };
/** The arms lie on the knees, with one hand in the other. */
const onKnees = (m) => world({ at: [m * 0.09, 0.62, 0.06 + m * 0.02], fingers: [-m * 0.75, -0.45, 0.4], palm: [-m * 0.4, 0, -0.8], elbow: [m, 0.1, -0.4], fist: 35 });
const RESTS = [16, 13, -12];
make("toilet-sit", { part: "whole", seconds: 8, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
  const breath = wave(time / 4);
  const look = keys([0, [0, 0]], [2.6, [0, 0]], [3.2, [-6, 30]], [4.4, [-6, 30]], [5, [0, -8]], [6.4, [4, -8]], [8, [0, 0]])(time);
  return { ...trunk(add([...RESTS, 0], [0, breath * 0.8, look[0], look[1]])), place: above(SEAT), ...FEET, ...hands(onKnees) };
});
{
  // Cramps, and three blasts that lift the soldier off the seat. The last one goes on for longest, and then all is well.
  const [seconds, blasts] = [6.6, [[1.1, 0.35, 0.07], [2, 0.3, 0.05], [3, 1.3, 0.1]]];
  const lifts = keys([0, [0]], ...blasts.flatMap(([time, long, high]) => [[time, [0]], [time + 0.09, [high]], [time + long, [high * 0.7]], [time + long + 0.14, [0]]]));
  const force = keys([0, [0]], ...blasts.flatMap(([time, long]) => [[time, [0]], [time + 0.07, [1]], [time + long, [0.8]], [time + long + 0.15, [0]]]));
  const moves = keys([0, RESTS], [0.5, [28, 20, 14]], [1.05, [30, 21, 18]], [1.2, [4, 4, -26]], [1.5, [8, 6, -20]], [1.75, [28, 20, 12]], [1.98, [29, 20, 16]], [2.1, [6, 5, -24]], [2.4, [12, 8, -10]], [2.7, [31, 22, 18]], [2.98, [32, 22, 20]], [3.12, [0, 0, -34]], [4.2, [4, 2, -30]], [4.7, [18, 14, 10]], [5.4, [-4, 2, -14]], [5.9, [-3, 3, -10]], [seconds, RESTS]);
  const clutches = (m) => ({ at: [m * 0.06, 1.08, 0.16], fingers: [-m, -0.1, 0.1], palm: [0, 0, -1], elbow: [m, -0.4, 0], fist: 25 });
  const grips = (m) => ({ at: [m * 0.24, 0.52, -0.4], fingers: [m * 0.1, -0.9, 0.4], palm: [-m, 0, 0], elbow: [m, 0.2, -0.8], fist: 45 });
  const grabs = keys([0, [0]], [0.98, [0]], [1.12, [1]], [1.5, [1]], [1.72, [0]], [1.95, [0]], [2.07, [1]], [2.4, [1]], [2.65, [0]], [2.92, [0]], [3.06, [1]], [4.5, [1]], [5.2, [0]]);
  const holds = keys([0, [0]], [0.4, [1]], [4.6, [1]], [5.3, [0]]);
  const kick = keys([0, [0, 0, 0]], ...blasts.flatMap(([time, long]) => [[time, [0, 0, 0]], [time + 0.12, [0.1, 0.13, -12]], [time + long * 0.9, [0.07, 0.1, -12]], [time + long + 0.12, [0, 0, 0]]]), [seconds, [0, 0, 0]]);
  const foot = (m) => {
    const side = m > 0 ? FEET.leftFoot : FEET.rightFoot;
    return (time) => {
      const [up, ahead, pitch] = kick(time);
      const shakes = force(time)[0] * wave(time * 6 + m * 0.2) * 0.012;
      return { ...side, at: add(side.at, [0, up + shakes * (up > 0 ? 1 : 0), ahead]), turn: [pitch, side.turn[1]] };
    };
  };
  const [leftFoot, rightFoot] = [foot(1), foot(-1)];
  make("toilet-explosive", { part: "whole", seconds, next: "toilet-sit", gun: NO_GUN }, (time) => {
    const shakes = force(time)[0] * (wave(time * 7) * 0.7 + wave(time * 4.3) * 0.3);
    const [pitch, up, head] = moves(time);
    const pose = { ...trunk([pitch + shakes * 1.5, up, head + shakes * 3, 0, shakes * 5]), place: above(add(SEAT, [0, lifts(time)[0] + shakes * 0.006, 0])), leftFoot: leftFoot(time), rightFoot: rightFoot(time) };
    const [g] = grabs(time);
    const [h] = holds(time);
    return { ...pose, ...hands((m) => {
      const belly = inWorld(pose, clutches(m));
      return handOver(handOver(onKnees(m), belly, h), world(grips(m)), g);
    }) };
  });
}

// -- Table -------------------------------------------------------------------

/** The top is 0.75 m high and begins 0.14 m behind where "sit-down" begins. */
const TOP = 0.75;
const AT_TABLE = { place: above([0, 0.56, -0.4]), leftFoot: SITS.leftFoot, rightFoot: SITS.rightFoot };
/** The chin on the left hand, and the other arm along the edge. */
const BORED = [22, 12, -14, -6, 12];
const underChin = (by) => world({ at: add([0.1, 0.96, 0.05], by), fingers: [-0.35, 0.85, -0.3], palm: [-0.4, 0.3, -0.8], elbow: [0.45, -1, 0.1], fist: 50 });
const onTable = (m, x, z, turn = 0.75) => world({ at: [m * x, TOP + 0.05, z], fingers: [-m * turn, 0.04, 1 - turn], palm: [0, -1, -0.45], elbow: [m, 0, -0.4], fist: -25 });
make("table-bored", { part: "whole", seconds: 7, repeats: true, blend: 0.6, gun: NO_GUN }, (time) => {
  const breath = wave(time / 3.5);
  const drums = keys([0, [0]], [1, [0]], [1.2, [1]], [3.4, [1]], [3.6, [0]], [7, [0]])(time)[0];
  const [look] = keys([0, [0]], [3.8, [0]], [4.4, [1]], [5.8, [1]], [6.4, [0]], [7, [0]])(time);
  const taps = onTable(-1, 0.1, 0.1);
  return { ...trunk(add(BORED, [breath * 0.3, breath * 0.4, look * -4, look * 14, 0])), ...AT_TABLE, leftHand: underChin([0, breath * 0.004, 0]), rightHand: { ...taps, at: add(taps.at, [0, 0.012 * drums * (1 + wave(time * 3)), 0]) } };
});
/** The head on its side on the table, with the arms around it. */
const ASLEEP = [44, 13, 10, 30, 12];
const asleep = (breath) => ({ ...trunk(add(ASLEEP, [0, breath * 0.7, -breath * 0.7, 0, 0])), ...AT_TABLE, leftHand: onTable(1, 0.2, 0.36, 0.6), rightHand: onTable(-1, 0.16, 0.3, 0.8) });
make("table-asleep", { part: "whole", seconds: 5, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => asleep(wave(time / 5)));
{
  // The head sinks and jerks up twice. The third time it slips off the hand and hits the table at 5.55 seconds.
  const [seconds, hit] = [7, 5.55];
  const moves = keys([0, BORED], [1.5, [25, 14, 8, -4, 10]], [1.68, [18, 10, -10, -4, 2]], [2.1, [21, 12, -5, -4, 10]], [3.6, [27, 16, 14, 0, 8]], [3.78, [15, 8, -14, 8, 0]], [4.05, [17, 9, -8, -10, 0]], [4.4, [22, 13, -2, -4, 10]], [5.2, [28, 16, 14, 0, 10]], [hit, [46, 14, 16, 4, 2]], [hit + 0.12, [41, 13, 8, 6, 3]], [hit + 0.26, [45, 14, 14, 8, 4]], [6.5, ASLEEP], [seconds, ASLEEP]);
  const chin = keys([0, [0, 0, 0]], [1.5, [0, -0.05, 0.02]], [1.68, [0, 0.02, 0]], [2.1, [0, 0, 0]], [3.6, [0, -0.07, 0.03]], [3.78, [0, 0.02, 0]], [4.4, [0, 0, 0]], [5.2, [0, -0.07, 0.03]]);
  const slips = keys([5.2, [0]], [hit - 0.02, [1]]);
  const settles = keys([hit + 0.3, [0]], [6.5, [1]]);
  const [left, right] = [onTable(1, 0.3, 0.3, 0.5), onTable(-1, 0.1, 0.1)];
  const last = asleep(0);
  make("table-fall-asleep", { part: "whole", seconds, next: "table-asleep", blend: 0.4, gun: NO_GUN }, (time) => ({
    ...trunk(moves(time)), ...AT_TABLE,
    leftHand: handOver(handOver(underChin(chin(time)), left, slips(time)[0]), last.leftHand, settles(time)[0]),
    rightHand: handOver(right, last.rightHand, settles(time)[0]),
  }));
}
{
  // Has had enough: both fists come down on the table at 0.8 seconds, and it glares at it for a while.
  const [seconds, hit] = [3.4, 0.8];
  const moves = keys([0, BORED], [0.55, [4, -2, -14, 0, 0]], [hit, [30, 15, -8, 0, 0]], [hit + 0.12, [25, 12, -14, 0, 0]], [1.4, [28, 14, -16, 0, 0]], [2.2, [27, 14, -12, 24, 0]], [2.7, [20, 12, 6, 0, 0]], [seconds, BORED]);
  const high = (m) => ({ at: [m * 0.24, 1.68, 0.2], fingers: [-m * 0.1, 0.9, 0.3], palm: [-m, 0, 0.1], elbow: [m, -0.5, 0.5], fist: 75 });
  const down = (m, lift = 0) => world({ at: [m * 0.2, TOP + 0.06 + lift, 0.08], fingers: [-m * 0.25, -0.05, 1], palm: [-m, 0, 0], elbow: [m, 0.1, -0.5], fist: 75 });
  const [raises, falls] = [keys([0.05, [0]], [0.5, [1]]), keys([0.58, [0]], [hit, [1]])];
  const bounce = keys([hit, [0]], [hit + 0.08, [0.05]], [hit + 0.2, [0]]);
  const rests = keys([2.5, [0]], [3.2, [1]]);
  const grip = keys([0.1, [0]], [0.4, [75]], [2.5, [75]], [3.1, [0]]);
  make("table-slam", { part: "whole", seconds, next: "table-bored", blend: 0.3, gun: NO_GUN }, (time) => {
    const pose = { ...trunk(moves(time)), ...AT_TABLE };
    const begins = { left: underChin([0, 0, 0]), right: onTable(-1, 0.1, 0.1) };
    for (const [side, m] of SIDES) {
      const up = handOver(begins[side], inWorld(pose, high(m)), raises(time)[0]);
      const slams = handOver(up, down(m, bounce(time)[0]), falls(time)[0]);
      pose[`${side}Hand`] = { ...handOver(slams, begins[side], rests(time)[0]), fist: grip(time)[0] };
    }
    return pose;
  });
}
{
  // Has slid down on the chair with the legs far under the table, one arm hanging. Sighs at the ceiling, and a foot taps.
  const seconds = 8;
  const SLID = [-32, 9, 16, 0, 6];
  const moves = keys([0, SLID], [1.6, SLID], [2.4, [-34, 5, -12, 0, 0]], [3.3, [-34, 5, -15, 0, -4]], [3.8, [-30, 11, 18, 0, 4]], [4.8, [-30, 11, 18, 0, 6]], [5.5, [-32, 9, 10, 38, 4]], [6.8, [-32, 9, 10, 38, 4]], [seconds, SLID]);
  const taps = keys([0, [0]], [0.2, [1]], [1.5, [1]], [1.7, [0]], [4.4, [0]], [4.6, [1]], [seconds - 0.4, [1]], [seconds, [0]]);
  const swings = (time) => wave(time / 4) * 0.02;
  make("table-bored-slumped", { part: "whole", seconds, repeats: true, blend: 0.6, gun: NO_GUN }, (time) => {
    const breath = wave(time / 4);
    const tap = taps(time)[0] * Math.max(0, wave(time * 2.5)) * 14;
    const pose = { ...trunk(add(moves(time), [0, breath * 0.6, 0, 0, 0])), place: above([0, 0.55, -0.27]), leftFoot: { ...step(0.17, 0.24, 0, 0, 12), knee: [0.25, 0.8, 1] }, rightFoot: { ...step(-0.16, 0.34, 0.012, -8 - tap, -12), knee: [-0.25, 0.8, 1] } };
    const belly = { at: [0.02, 1.06, 0.13], fingers: [-0.9, -0.25, 0.2], palm: [0, -0.3, -1], elbow: [1, -0.4, -0.2], fist: 18 };
    const hangs = world({ at: [-0.36, 0.58, -0.56 + swings(time)], fingers: [0, -1, 0.1], palm: [1, 0, 0], elbow: [-0.4, 0, -1], fist: 24 });
    return { ...pose, leftHand: inWorld(pose, belly), rightHand: hangs };
  });
}

// What a body does by itself there. All of it begins and ends with the chin on the hand.
const CHIN = underChin([0, 0, 0]);
const FLAT = [onTable(1, 0.16, 0.06), onTable(-1, 0.1, 0.1)];
/** `moves` has a sixth number, which turns the back to the left. */
function atTable(name, seconds, moves, left, right = []) {
  const bend = keys([0, [...BORED, 0]], ...moves, [seconds, [...BORED, 0]]);
  make(name, { part: "whole", seconds, next: "table-bored", blend: 0.3, gun: NO_GUN }, (time) => {
    const all = bend(time);
    const pose = { ...trunk(all), ...AT_TABLE };
    pose.spine = [all[1], all[5] * 0.45, 0];
    pose.chest = [all[1], all[5] * 0.55, 0];
    return { ...pose, leftHand: handAt(pose, time, [0, CHIN], ...left, [seconds, CHIN]), rightHand: handAt(pose, time, [0, FLAT[1]], ...right, [seconds, FLAT[1]]) };
  });
}
// Sits up, looks to one side for a while, over the other shoulder, back once more because of something, and gives up.
atTable("table-look-around", 6, [[0.5, [8, 5, -4, 0, 0, 0]], [1, [6, 4, -2, 48, 0, 18]], [1.9, [6, 4, -4, 52, 0, 20]], [2.5, [7, 4, -2, -56, 0, -26]], [3.4, [7, 4, -5, -60, 0, -30]], [3.75, [10, 6, 0, 0, 0, 0]], [4.05, [13, 7, -6, -38, 0, -14]], [4.7, [13, 7, -6, -38, 0, -14]], [5.2, [14, 9, 2, 0, 4, 0]]], [[0.5, FLAT[0]], [5.1, FLAT[0]]]);
{
  // Draws breath twice, and sneezes into the elbow at 1.35 seconds, down over the table. Then wipes the nose.
  const ready = { at: [0.06, 1.38, 0.26], fingers: [-0.8, 0.6, 0.1], palm: [-0.2, -0.3, -1], elbow: [1, -0.3, 0.2], fist: 25 };
  const elbow = { at: [-0.2, 1.43, 0.19], fingers: [-0.9, 0.3, -0.2], palm: [0, -0.2, -1], elbow: [0.5, 0.5, 1], fist: 45 };
  const nose = { at: [0.13, 1.45, 0.17], fingers: [-0.9, 0.35, 0.1], palm: [0, -0.9, 0.3], elbow: [1, -0.3, 0], fist: "point" };
  const wiped = { ...nose, at: [0.24, 1.46, 0.15] };
  atTable("table-sneeze", 3.7, [[0.45, [12, 6, -20, 0, 0, 0]], [0.65, [13, 7, -13, 0, 0, 0]], [1.12, [2, 0, -34, 0, 0, 0]], [1.35, [25, 17, 22, 0, 0, -6]], [1.6, [22, 14, 16, 0, 0, -5]], [2, [13, 7, 2, 0, 0, 0]], [2.35, [13, 7, 0, -12, 0, 0]], [2.8, [15, 8, 4, 0, 0, 0]]], [[0.55, ready], [1.1, ready], [1.32, elbow], [1.7, elbow], [2.05, nose], [2.35, wiped], [2.6, wiped]]);
}
{
  // Leans back with the hand before the mouth, and shakes the head awake.
  const mouth = { at: [0.13, 1.43, 0.19], fingers: [-0.75, 0.65, 0.05], palm: [-0.1, -0.1, -1], elbow: [0.9, -0.6, 0.1], fist: 8 };
  const wide = { ...mouth, at: [0.13, 1.45, 0.22] };
  const back = world({ at: [-0.2, TOP + 0.05, -0.06], fingers: [0.3, 0.04, 0.9], palm: [0, -1, -0.1], elbow: [-1, 0, -0.4], fist: -10 });
  atTable("table-yawn", 4.6, [[0.6, [10, 5, -8, 0, 0, 0]], [1.5, [-5, -4, -24, 0, 0, 5]], [2.5, [-6, -5, -27, 0, 0, 7]], [2.95, [10, 7, 12, 0, 0, 0]], [3.2, [11, 7, 5, 16, 0, 0]], [3.35, [11, 7, 5, -16, 0, 0]], [3.5, [11, 7, 5, 13, 0, 0]], [3.7, [13, 8, 2, -4, 0, 0]]], [[0.7, mouth], [1.5, wide], [2.5, wide], [2.9, mouth], [3.2, FLAT[0]], [3.8, FLAT[0]]], [[1.4, back], [2.6, back], [3.1, FLAT[1]]]);
}
{
  // Leans back with both hands together above the head, to one side and to the other. Then the arms fall wide, and the hands land on the table at 3.95 seconds.
  const front = (m) => world({ at: [m * 0.09, 1.02, 0.12], fingers: [-m, 0.1, 0.2], palm: [0, 0, 1], elbow: [m, -0.4, 0], fist: 30 });
  const top = (m, x = 0) => ({ at: [m * 0.09 + x, 1.83, 0.02], fingers: [-m, 0.15, 0], palm: [0, 1, 0], elbow: [m, 0, 0.2], fist: 30 });
  const out = (m) => ({ at: [m * 0.48, 1.5, 0.02], fingers: [m, 0.2, 0.1], palm: [0, -1, 0], elbow: [m, -0.2, -0.6], fist: 12 });
  const lands = (m) => world({ at: [m * 0.2, TOP + 0.055, 0.02], fingers: [-m * 0.3, 0.04, 0.9], palm: [0, -1, -0.3], elbow: [m, 0, -0.4], fist: -20 });
  const hand = (m) => [[0.6, front(m)], [1.3, top(m)], [2, top(m, 0.05)], [2.7, top(m, -0.05)], [3.15, top(m)], [3.5, out(m)], [3.95, lands(m)], [4.3, lands(m)]];
  atTable("table-stretch", 5.2, [[0.6, [14, 8, 4, 0, 0, 0]], [1.3, [-7, -5, -14, 0, 0, 0]], [2, [-7, -4, -10, 0, 0, 14]], [2.7, [-7, -4, -10, 0, 0, -14]], [3.15, [-9, -7, -20, 0, 0, 0]], [3.5, [-3, 0, -8, 0, 0, 0]], [3.95, [16, 10, 8, 0, 0, 0]], [4.4, [16, 10, 4, 0, 0, 0]]], hand(1), hand(-1));
}
