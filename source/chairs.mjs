// Pulling a chair out from under a table and sitting down on it, from behind and from both sides, sober and drunk. And pushing it back in.
// Everything here is as seen from the seat, like "sit" and all that is done at a table: the chair looks ahead, and its middle is at -0.45.
// The page with the animations has the same chair and moves it by `pulled`, so change both together.
import "./drinks.mjs";
import { SITS } from "./items.mjs";
import "./seats.mjs";
import { above, add, animations, keys, make, mix, mixHands, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { gunUntil, handAt, handOver, LOOSE, mixed, moved, trunk } from "./together.mjs";

/** The backrest is this high, and this far behind the seat, as long as nobody pulls the chair. */
const REST = { high: 0.95, z: -0.7 };
/** How far the chair is pulled out. The gap to the table is then half a metre. */
const OUT = 0.4;
/** Where the feet stand between table and chair, which is where they stay while it sits down. */
const GAP = { x: 0.16, z: -OUT };
/** Beside that gap, on the side `m`: where both ways come together. */
const ASIDE = 0.56;

/** A foot that stands somewhere from each `[time, x, z, yaw]` on, and takes the last part of the time before to get there. */
function walks(m, [x, z, yaw = 0], ...all) {
  const on = ([x, z, yaw = 0]) => {
    const way = ((yaw + m * 8) * Math.PI) / 180;
    return { ...step(x, z, 0, 0, yaw + m * 8), knee: [Math.sin(way), 0.1, Math.cos(way)] };
  };
  let last = on([x, z, yaw]);
  return track([0, last], ...all.flatMap(([time, ...there]) => {
    const from = last;
    last = on(there);
    return [[time - 0.3, from], [time - 0.15, { ...last, at: add(mix(from.at, last.at, 0.5), [0, 0.06, 0]), turn: add(mix(from.turn, last.turn, 0.5), [8, 0]), knee: mix(from.knee, last.knee, 0.5) }], [time, last]];
  }));
}

/** Both hands on the edges of the seat, to pull it along. */
const onSeat = (m, back) => world({ at: [m * 0.25, 0.53, -0.36 - back], fingers: [m * 0.1, -0.9, 0.45], palm: [-m, 0, 0], elbow: [m, 0.3, -0.7], fist: 50 });
/** A hand on top of the backrest. */
const onRest = (x, back, m) => world({ at: [x, REST.high + 0.045, REST.z - 0.09 - back], fingers: [-m * 0.15, -0.25, 1], palm: [0, -1, -0.2], elbow: [m, -0.2, -0.6], fist: 55 });

/**
 * `m` is the side of the chair on which it gets in, 1 for the left. The first part ends beside the gap at `aside` seconds, and says where the feet, the
 * hips (left, up, ahead) and the trunk (with `facing` last) are, and which hands hold on to the backrest. Then it sits down and pulls the chair to the table.
 */
function pullChair(name, m, start, isDrunk, { aside, pulled, inner, outer, hips, moves, hands }) {
  const [x, z] = start;
  const next = isDrunk ? "table-drunk" : "table-bored";
  const end = animations[next].poseAt(0);
  /** Seconds since it got beside the gap. A drunk takes longer for all of it. */
  const slow = isDrunk ? 1.25 : 1;
  const at = (time) => aside + time * slow;
  const seconds = Math.round(at(isDrunk ? 4.4 : 3.9) * 10) / 10;
  const [down, hop, again] = [at(isDrunk ? 1.75 : 1.95), at(2.35), at(2.9)];
  const chair = keys(...pulled.map(([time, back]) => [time, [back]]), [hop, [OUT]], [hop + 0.2, [OUT / 2]], [again, [OUT / 2]], [again + 0.2, [0]]);

  // The inner foot goes in first. Both follow the chair to the table after each pull.
  const [near, far] = [[-m * GAP.x, 0.02], [m * GAP.x, -0.02]];
  const shuffles = (foot, late) => [[hop + 0.5 + late, foot[0], foot[1] - OUT / 2], [again + 0.55 + late, foot[0], foot[1]]];
  const innerFoot = walks(-m, ...inner, [at(0.35), m * 0.22, GAP.z - 0.04], [at(0.9), near[0], near[1] - OUT], ...shuffles(near, 0));
  const outerFoot = walks(m, ...outer, [at(0.65), m * 0.46, GAP.z - 0.06], [at(1.15), far[0], far[1] - OUT], ...shuffles(far, 0.12));

  const seat = (back, up = 0) => [0, 0.56 + up, -0.41 - back];
  const place = keys(...hips, [aside, [m * ASIDE, 0.82, -0.52]], [at(0.6), [m * 0.32, 0.8, GAP.z - 0.05]], [at(1.1), [0, 0.8, GAP.z - 0.06]],
    ...(isDrunk
      // Misses the middle, falls the last bit, and slides over to it.
      ? [[at(1.35), [m * 0.05, 0.75, -0.55]], [down, [m * 0.08, 0.55, -0.78]], [down + 0.13, [m * 0.08, 0.585, -0.79]], [down + 0.3, [m * 0.07, 0.56, -0.8]], [hop - 0.1, [0, 0.56, -0.8]]]
      : [[at(1.4), [0, 0.72, -0.6]], [down, seat(OUT)]]),
    [hop, seat(OUT)], [hop + 0.1, seat(OUT * 0.75, 0.025)], [hop + 0.2, seat(OUT / 2)], [again, seat(OUT / 2)], [again + 0.1, seat(OUT * 0.25, 0.025)], [again + 0.2, seat(0)], [seconds, seat(0)]);
  const bends = keys(...moves, [aside, isDrunk ? [8, 8, 12, 0, m * 5, 0] : [2, 2, 8, -m * 15, 0, 0]],
    [at(0.6), isDrunk ? [14, 9, 14, -m * 10, -m * 7, 0] : [5, 4, 12, -m * 25, 0, 0]],
    // A glance over the shoulder for the seat.
    [at(1.05), isDrunk ? [12, 10, 8, -m * 34, m * 7, 0] : [8, 5, 10, -m * 42, 0, 0]],
    [at(1.45), isDrunk ? [30, 14, 4, 0, 0, 0] : [28, 10, -4, -m * 8, 0, 0]],
    [down, isDrunk ? [-8, 14, 24, 0, m * 8, 0] : [14, 7, -2, 0, 0, 0]], [down + 0.2, isDrunk ? [2, 8, 4, 0, m * 5, 0] : [12, 7, 0, 0, 0, 0]],
    [hop - 0.05, [24, 9, 0, 0, 0, 0]], [hop + 0.2, [15, 7, isDrunk ? 18 : 2, 0, 0, 0]], [again - 0.05, [25, 9, 0, 0, 0, 0]], [again + 0.2, [15, 7, isDrunk ? 20 : 2, 0, isDrunk ? -m * 6 : 0, 0]], [seconds, [15, 8, 2, 0, 0, 0]]);
  const settles = smooth(again + 0.3, seconds - 0.05);
  const travel = [-x, -z];
  make(name, { part: "whole", seconds, travel, next, blend: 0.3, gun: [[0, "side"]] }, travelling(seconds, travel, (time) => {
    const [pitch, up, nod, look, side, facing] = bends(time);
    const sway = isDrunk ? wave(time / 1.9) * (1 - smooth(at(0.9), down)(time)) : 0;
    const pose = { ...trunk([pitch, up, nod, look, side + sway * 4]), facing, place: above(add(place(time), [sway * 0.03, 0, 0])) };
    const [t] = [settles(time)];
    const last = mixed(pose, end, t);
    const all = { ...pose, ...last };
    const [back] = chair(time);
    all[m > 0 ? "rightFoot" : "leftFoot"] = innerFoot(time);
    all[m > 0 ? "leftFoot" : "rightFoot"] = outerFoot(time);
    for (const [side, sign] of [["left", 1], ["right", -1]]) {
      const which = `${side}Hand`;
      const loose = isDrunk ? { ...LOOSE[which], at: [sign * 0.36, 1, 0.08], fingers: [sign * 0.3, -1, 0.2] } : LOOSE[which];
      const grabs = hands[sign === m ? "outer" : "inner"];
      const flung = { at: [sign * 0.5, 1.25, 0.1], fingers: [sign, 0.1, 0.4], palm: [0, -1, 0.1], elbow: [sign * 0.6, -0.7, -0.6], fist: 5 };
      const places = { loose, flung, rest: () => onRest(grabs.x, back, sign), misses: () => world({ ...onRest(grabs.x + m * 0.12, back, sign), at: [grabs.x + m * 0.12, 0.84, REST.z - 0.04], fist: 15 }) };
      const there = (what) => (typeof places[what] === "function" ? places[what]() : places[what]);
      const hand = handAt(all, time, [0, loose], ...grabs.when.map(([when, what]) => [when, there(what)]), ...(isDrunk ? [[at(0.5), loose], [at(1.45), loose], [down, flung], [down + 0.2, flung]] : [[at(1.1), loose]]),
        [Math.max(down, hop - 0.2), onSeat(sign, back)], [again + 0.25, onSeat(sign, back)], [again + 0.3, onSeat(sign, 0)]);
      // Over the edge of the table, and not through it.
      const lifted = world({ ...LOOSE[which], at: [sign * 0.27, 0.97, -0.24], fingers: [-sign * 0.3, 0.35, 1], palm: [0, -1, 0.2], elbow: [sign, -0.3, -0.5] });
      const lands = smooth(again + 0.6, seconds - 0.05)(time);
      const rises = smooth(again + 0.3, again + 0.65)(time);
      const to = end[which];
      const fist = mixHands(hand.fist, to.fist, lands);
      all[which] = { ...handOver(handOver(hand, lifted, rises), to, lands), fist };
    }
    // Both feet end where those of somebody who sits are.
    for (const foot of ["leftFoot", "rightFoot"]) all[foot] = { ...all[foot], at: mix(all[foot].at, SITS[foot].at, t), turn: mix(all[foot].turn, SITS[foot].turn, t), knee: mix(all[foot].knee, SITS[foot].knee, t) };
    return moved(all, [-x, 0, -z]);
  }));
  // For PATHS in src/things.ts.
  if (process.env.CHAIRS) console.log(name, JSON.stringify([...pulled, [hop, OUT], [hop + 0.2, OUT / 2], [again, OUT / 2], [again + 0.2, 0]].map((pair) => pair.map((v) => Math.round(v * 100) / 100))));
}

// Behind the chair, with both hands on the backrest. Pulls while it steps back, and walks around the left side.
pullChair("pull-chair-behind", 1, [0, -1.1], false, {
  aside: 2.6, pulled: [[0, 0], [0.6, 0], [1.15, OUT]],
  inner: [[-0.13, -1.15], [1.1, -0.13, -1.55], [1.75, 0.3, -1.42, 40], [2.35, 0.44, -0.72]],
  outer: [[0.13, -1.15], [0.85, 0.13, -1.5], [1.5, 0.42, -1.55, 45], [2.05, 0.68, -1.05, 10], [2.65, 0.68, -0.5]],
  hips: [[0, [0, 0.84, -1.1]], [0.5, [0, 0.81, -1.12]], [0.7, [0, 0.79, -1.2]], [1.15, [0, 0.81, -1.5]], [1.6, [0.24, 0.82, -1.5]], [2.05, [0.5, 0.82, -1.18]]],
  moves: [[0, [0, 1, 0, 0, 0, 0]], [0.5, [18, 8, 6, 0, 0, 0]], [0.7, [16, 8, 8, 0, 0, 0]], [1.15, [15, 7, 8, 0, 0, 0]], [1.55, [3, 2, 4, 0, 0, 42]], [2.1, [2, 2, 6, -20, 0, 8]]],
  hands: { inner: { x: -0.15, when: [[0.12, "loose"], [0.5, "rest"], [1.18, "rest"], [1.5, "loose"]] }, outer: { x: 0.15, when: [[0.08, "loose"], [0.45, "rest"], [1.2, "rest"], [1.5, "loose"]] } },
});
// Swipes past the backrest, holds on to it with both hands, pulls too hard, and staggers back with it. Then finds the way around.
pullChair("drunk-pull-chair-behind", 1, [0, -1.1], true, {
  aside: 4.4, pulled: [[0, 0], [1.6, 0], [1.75, 0.03], [2, 0.03], [2.3, OUT + 0.06], [2.6, OUT]],
  inner: [[-0.14, -1.15], [1, -0.2, -1.2], [2.2, -0.16, -1.6], [2.65, -0.18, -1.85], [3.4, 0.3, -1.55, 40], [4.1, 0.44, -0.85]],
  outer: [[0.14, -1.15], [2.05, 0.15, -1.5], [2.45, 0.16, -1.8], [3.1, 0.42, -1.75, 45], [3.75, 0.72, -1.15, 10], [4.45, 0.7, -0.52]],
  hips: [[0, [0, 0.82, -1.1]], [0.6, [0.04, 0.8, -1.08]], [1.1, [-0.04, 0.78, -1.08]], [1.6, [0, 0.77, -1.14]], [2, [0, 0.77, -1.22]], [2.3, [0, 0.76, -1.6]], [2.65, [0, 0.8, -1.8]], [3.2, [0.24, 0.81, -1.62]], [3.75, [0.54, 0.8, -1.2]]],
  moves: [[0, [3, 5, 12, 0, 0, 0]], [0.6, [22, 12, 4, 0, 4, 0]], [0.8, [26, 14, 10, 0, 5, 0]], [1.2, [14, 9, 14, 0, -5, 0]], [1.6, [20, 12, 14, 0, 0, 0]], [2, [22, 13, 4, 0, 0, 0]], [2.3, [8, 12, 18, 0, 0, 0]], [2.65, [-3, 6, 12, 0, 3, 0]], [3.2, [8, 8, 14, 0, -6, 42]], [3.75, [10, 8, 16, 0, 5, 8]]],
  hands: { inner: { x: -0.15, when: [[0.2, "loose"], [0.6, "misses"], [0.8, "loose"], [1.1, "loose"], [1.5, "rest"], [2.35, "rest"], [2.65, "flung"], [3.2, "loose"]] }, outer: { x: 0.15, when: [[0.7, "loose"], [1.05, "rest"], [2.6, "rest"], [3, "loose"]] } },
});

for (const [side, m] of [["left", 1], ["right", -1]]) {
  // Beside the chair, on its left or right. Turns to it, pulls it back by the nearer end of the backrest with one hand, and steps in ahead of it.
  pullChair(`pull-chair-${side}`, m, [m * 0.65, -0.55], false, {
    aside: 1.9, pulled: [[0, 0], [0.6, 0], [1.1, OUT]],
    inner: [[m * 0.52, -0.6], [0.55, m * 0.46, -0.72, -m * 35], [1.1, m * 0.48, -1, -m * 35], [1.7, m * 0.44, -0.58]],
    outer: [[m * 0.78, -0.6], [0.35, m * 0.8, -0.85, -m * 35], [0.85, m * 0.8, -1.15, -m * 35], [1.45, m * 0.72, -0.75], [1.95, m * 0.68, -0.48]],
    hips: [[0, [m * 0.65, 0.84, -0.55]], [0.5, [m * 0.6, 0.8, -0.76]], [0.65, [m * 0.6, 0.79, -0.8]], [1.1, [m * 0.63, 0.8, -1.08]], [1.5, [m * 0.6, 0.82, -0.78]]],
    moves: [[0, [0, 1, 0, 0, 0, 0]], [0.5, [18, 9, 8, -m * 10, 0, -m * 40]], [0.65, [16, 9, 8, -m * 10, 0, -m * 42]], [1.1, [14, 8, 8, -m * 10, 0, -m * 38]], [1.5, [4, 3, 8, -m * 20, 0, -m * 8]]],
    hands: { inner: { x: m * 0.16, when: [[0.1, "loose"], [0.5, "rest"], [1.15, "rest"], [1.5, "loose"]] }, outer: { x: m * 0.2, when: [[1.5, "loose"]] } },
  });
  {
    // Pushes it back to the table: how it was pulled out, backwards, from where it has let go of it.
    const [seconds, from, to] = [1.5, [m * 0.62, -0.8], [m * 0.65, -0.55]];
    const { poseAt, seconds: whole, travel: [left, , ahead] } = { ...animations[`pull-chair-${side}`], travel: [-m * 0.65, 0, 0.55] };
    const travel = [to[0] - from[0], to[1] - from[1]];
    make(`push-chair-${side}`, { part: "whole", seconds, travel, next: "idle", blend: 0.3, gun: gunUntil(seconds) }, travelling(seconds, travel, (time) => {
      const then = seconds - time;
      return moved(poseAt(then), [to[0] + (left * then) / whole - from[0], 0, to[1] + (ahead * then) / whole - from[1]]);
    }));
  }
  // Reaches past it, holds on with one hand while it sways, and yanks it back in two goes. The other arm keeps the balance.
  pullChair(`drunk-pull-chair-${side}`, m, [m * 0.65, -0.55], true, {
    aside: 3.6, pulled: [[0, 0], [1.6, 0], [1.8, 0.14], [2.2, 0.14], [2.45, OUT + 0.05], [2.7, OUT]],
    inner: [[m * 0.51, -0.6], [0.6, m * 0.48, -0.72, -m * 35], [1.95, m * 0.5, -0.9, -m * 35], [2.75, m * 0.52, -1.15, -m * 30], [3.35, m * 0.46, -0.65]],
    outer: [[m * 0.79, -0.6], [0.4, m * 0.84, -0.85, -m * 35], [1.75, m * 0.86, -1.05, -m * 35], [2.45, m * 0.9, -1.3, -m * 30], [3.05, m * 0.76, -0.85], [3.65, m * 0.7, -0.5]],
    hips: [[0, [m * 0.65, 0.82, -0.55]], [0.6, [m * 0.61, 0.78, -0.76]], [1.1, [m * 0.68, 0.8, -0.8]], [1.6, [m * 0.6, 0.77, -0.82]], [1.85, [m * 0.63, 0.77, -0.98]], [2.2, [m * 0.62, 0.77, -0.98]], [2.5, [m * 0.68, 0.77, -1.2]], [2.8, [m * 0.7, 0.8, -1.16]], [3.2, [m * 0.62, 0.8, -0.82]]],
    moves: [[0, [3, 5, 12, 0, 0, 0]], [0.6, [26, 13, 6, 0, 0, -m * 42]], [0.8, [28, 14, 12, 0, 0, -m * 44]], [1.15, [10, 8, 14, 0, m * 6, -m * 36]], [1.6, [22, 12, 12, 0, 0, -m * 42]], [1.85, [14, 10, 16, 0, 0, -m * 40]], [2.2, [20, 12, 4, 0, 0, -m * 42]], [2.5, [8, 10, 18, 0, 0, -m * 34]], [2.8, [2, 6, 12, 0, m * 5, -m * 25]], [3.2, [9, 8, 14, 0, -m * 5, 0]]],
    hands: { inner: { x: m * 0.16, when: [[0.2, "loose"], [0.65, "misses"], [0.85, "loose"], [1.05, "loose"], [1.45, "rest"], [2.75, "rest"], [3.2, "loose"]] }, outer: { x: m * 0.2, when: [[0.5, "loose"], [0.8, "flung"], [1.2, "flung"], [1.6, "loose"], [2.2, "loose"], [2.5, "flung"], [2.9, "flung"], [3.3, "loose"]] } },
  });
}
