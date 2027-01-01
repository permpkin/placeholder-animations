// Phones, papers, prisoners and vehicles that don't go on.
import { SITS } from "./items.mjs";
import { CUFFED, cuffed } from "./cuffs.mjs";
import { hand, ON_KNEES, sided, stands, upper, whole } from "./moments.mjs";
import { above, add, animations, keys, make, wave, world } from "./rig.mjs";
import { again, LOOSE, ON_BACK } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];

{
  // Listens, answers with the free hand, and listens again.
  const seconds = 7;
  const ear = hand([-0.16, 1.55, 0.06], [0.2, 0.95, 0.1], [0.9, 0, -0.3], [-1, -0.8, 0.1], 45);
  const talks = hand([0.3, 1.24, 0.3], [0, 0.3, 1], [-0.2, 0.9, 0], [0.7, -1, 0], "open");
  upper("phone-call", seconds, { moves: again(seconds, [[0, [0, 3, 6, 12, -6]], [1.4, [0, 3, 10, -8, -6]], [2.4, [0, 1, 0, 14, -6]], [3.4, [0, 2, 2, -4, -6]], [4.4, [0, 1, 0, 10, -6]], [5.6, [0, 4, 12, 16, -6]]]), right: [[0, ear]], left: again(seconds, [[0, LOOSE.leftHand], [2, LOOSE.leftHand], [2.4, talks], [2.7, { ...talks, at: add(talks.at, [0.05, 0.06, 0.02]) }], [3, talks], [3.4, { ...talks, at: add(talks.at, [0.06, -0.02, 0.02]) }], [3.8, talks], [4.2, { ...talks, at: add(talks.at, [0.02, 0.07, 0]) }], [4.8, LOOSE.leftHand]]) }, { repeats: true, blend: 0.4 });
  const holds = (time) => hand([-0.08 + wave(time / seconds) * 0.03, 1.5 + wave((2 * time) / seconds) * 0.012, 0.42], [0.2, 0.9, 0.2], [0.5, 0.1, -0.8], [-0.8, -1, 0], 45);
  upper("film-with-phone", seconds, { moves: again(seconds, [[0, [0, 0, 0, 10, 0]], [1.8, [0, 1, 2, -10, 0]], [2.8, [0, 1, -6, -10, 6]], [3.6, [0, 1, 2, -8, 0]], [5.4, [0, 0, 0, 12, 0]]]), right: [[0, holds]], left: again(seconds, [[0, LOOSE.leftHand], [3, LOOSE.leftHand], [3.6, hand([0.03, 1.46, 0.4], [-0.6, 0.7, 0.2], [-0.4, -0.1, -0.9], [0.8, -1, 0], 45)], [4.6, hand([0.03, 1.46, 0.4], [-0.6, 0.7, 0.2], [-0.4, -0.1, -0.9], [0.8, -1, 0], 45)], [5.4, LOOSE.leftHand]]) }, { repeats: true, blend: 0.4 });
}
{
  // Kneels there with the head and the shoulders of somebody in the lap, and rocks.
  const seconds = 6;
  const rocks = (time) => wave(time / 3);
  whole("hold-dead-friend", seconds, {
    place: (time) => [0, 0.36, -0.16 + rocks(time) * 0.012], moves: (time) => add(keys(...again(seconds, [[0, [6, 22, 34, 0, 0]], [2.2, [6, 24, 38, -8, 6]], [3.4, [4, 14, -20, 0, 0]], [4.2, [4, 14, -20, 4, 0]]]))(time), [rocks(time) * 2, rocks(time) * 1.5, 0, 0, 0]),
    leftFoot: [[0, { ...ON_KNEES.leftFoot, at: [0.18, 0.12, -0.36] }]], rightFoot: [[0, { ...ON_KNEES.rightFoot, at: [-0.18, 0.12, -0.36] }]],
    left: [[0, world(hand([0.14, 0.44, 0.34], [-0.6, -0.2, 0.7], [0, -1, 0], [1, 0, -0.3], 15))]], right: again(seconds, [[0, world(hand([-0.36, 0.52, 0.16], [0.6, 0.1, 0.7], [0.7, 0, -0.4], [-1, -0.2, -0.3], 10))], [2, world(hand([-0.36, 0.52, 0.16], [0.6, 0.1, 0.7], [0.7, 0, -0.4], [-1, -0.2, -0.3], 10))], [2.6, world(hand([-0.32, 0.55, 0.22], [0.6, 0.1, 0.7], [0.7, 0, -0.4], [-1, -0.2, -0.3], 5))]]),
  }, { repeats: true, blend: 0.6, gun: NO_GUN, partners: [{ animation: "hold-dead-friend-held", at: [0.42, 0.24], turn: 90 }] });
  make("hold-dead-friend-held", { part: "whole", seconds, repeats: true, blend: 0.6, gun: NO_GUN }, (time) => ({ ...ON_BACK, place: above([0, 0.15, 0.1 + rocks(time) * 0.004]), hips: [-74, 0, 0], spine: [8 + rocks(time) * 0.6, 0, 0], chest: [6, 0, 0], neck: [-6, 14, 0], head: [-8, 24, 4], leftFoot: { ...ON_BACK.leftFoot, at: [0.17, 0.08, 0.88] }, rightFoot: { ...ON_BACK.rightFoot, at: [-0.18, 0.09, 0.84] } }));
}
{
  // One takes the papers out and hands them over at 1.1 seconds. The other one reads, compares the face, and gives them back at 5 seconds.
  const [seconds, far] = [6.2, 0.95];
  const pocket = (m) => sided(m, [-0.02, 1.26, 0.17], [-0.7, 0.2, -0.2], [0, 0, -1], [1, -0.7, 0], 35);
  const gives = hand([-0.08, 1.16, 0.42], [0.2, 0.1, 1], [0.6, 0.7, 0], [-0.8, -1, 0], "pinch");
  const takes = hand([0.08, 1.16, 0.44], [-0.2, 0.1, 1], [-0.6, 0.7, 0], [0.8, -1, 0], "pinch");
  const reads = hand([0.06, 1.26, 0.28], [-0.4, 0.6, 0.6], [-0.5, 0.5, -0.6], [0.8, -1, 0], "pinch");
  whole("show-papers", seconds, {
    moves: [[0, STILL], [0.4, [0, 4, 14, 0, 0]], [1.1, [0, 4, 0, 0, 0]], [1.8, [0, 1, 0, 0, 0]], [2.6, [0, 1, 2, 30, 0]], [3.4, [0, 2, 6, -4, 4]], [4.2, [0, 0, -4, 0, 0]], [5, [0, 4, 4, 0, 0]], [5.5, [0, 3, 12, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.4, pocket(-1)], [0.6, pocket(-1)], [1, gives], [1.3, gives], [1.8, LOOSE.rightHand], [4.6, LOOSE.rightHand], [4.95, gives], [5.1, gives], [5.5, pocket(-1)], [5.7, pocket(-1)], [seconds, LOOSE.rightHand]],
    left: [[0, LOOSE.leftHand], [2.3, LOOSE.leftHand], [2.7, hand([0.13, 1.42, 0.02], [-0.6, 0.7, -0.5], [-0.6, 0, -0.7], [1, -0.4, 0.2], 40)], [3.2, hand([0.14, 1.45, 0.0], [-0.6, 0.7, -0.5], [-0.6, 0, -0.7], [1, -0.4, 0.2], 40)], [3.8, LOOSE.leftHand]],
  }, { partners: [{ animation: "check-papers", at: [0, far], turn: 180 }] });
  whole("check-papers", seconds, {
    moves: [[0, STILL], [0.8, [0, 1, 2, 0, 0]], [1.5, [0, 5, 18, 6, 0]], [2.5, [0, 5, 18, 6, 0]], [2.8, [0, 1, -4, 0, 0]], [3.3, [0, 2, -4, 0, 6]], [3.6, [0, 5, 18, 6, 0]], [4.2, [0, 5, 18, 6, 0]], [4.5, [0, 0, -2, 0, 0]], [5.2, [0, 2, 4, 0, 0]], [5.5, [0, 2, 12, 0, 0]], [5.8, [0, 1, 0, 0, 0]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.6, takes], [1.2, takes], [1.6, reads], [2.6, reads], [2.9, { ...reads, at: [0.16, 1.4, 0.38] }], [3.4, { ...reads, at: [0.16, 1.4, 0.38] }], [3.7, reads], [4.4, reads], [4.9, takes], [5.15, { ...takes, fist: 0 }], [5.5, hand([0.32, 1.24, 0.34], [0.7, 0.2, 0.6], [0, 0.6, 0.8], [0.6, -1, 0], -5)], [seconds, LOOSE.leftHand]],
    more: () => ({ gun: { at: [-0.2, 1.08, 0.18], along: [0.25, -0.6, 0.8], up: [0, 1, 0.3], elbow: [-0.8, -0.8, -0.6] } }),
  }, { gun: [[0, "right"]] });
}
{
  // Hands on the wall that is 0.6 m ahead and the feet apart. The one behind goes down both sides, and has a look at what is in the pockets.
  const [seconds, far] = [5.2, 0.42];
  const on = (m, x, y, z = 0.32) => world(hand([m * x, y, z], [-m * 0.2, 0.3, 0.9], [-m * 0.9, -0.2, 0], [m, -0.2, -0.3], 10));
  const pats = (m, late) => [[0.55, 0.24, 1.3], [0.85, 0.2, 1.16], [1.15, 0.2, 1.02], [1.5, 0.19, 0.88], [2, 0.18, 0.62], [2.4, 0.17, 0.4], [2.8, 0.15, 0.22]].flatMap(([t, x, y]) => [[t + late, on(m, x + 0.05, y + 0.03)], [t + late + 0.12, on(m, x, y)]]);
  whole("search-person", seconds, {
    place: [[0, [0, 0.84, 0]], [1.4, [0, 0.8, 0]], [2, [0, 0.62, -0.06]], [2.9, [0, 0.42, -0.1]], [3.4, [0, 0.5, -0.08]], [4, [0, 0.82, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.5, [4, 4, 0, 14, 0]], [1.4, [12, 8, 0, 8, 0]], [2, [24, 12, 0, 10, 0]], [2.9, [24, 12, -4, 0, 0]], [4, [6, 5, 12, 10, 0]], [4.7, [2, 2, -4, 0, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1, 0.18, 0, 10)]], rightFoot: [[0, stands(-1)], [1.4, stands(-1, 0.16, -0.05)], [1.7, stands(-1, 0.16, -0.24, 16)], [3.8, stands(-1, 0.16, -0.24, 16)], [4.1, stands(-1)]],
    left: [[0, LOOSE.leftHand], ...pats(1, 0), [3.3, on(1, 0.16, 0.24)], [3.9, on(1, 0.2, 0.95)], [4.3, on(1, 0.2, 0.95)], [4.8, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], ...pats(-1, 0.06), [3.3, on(-1, 0.16, 0.24)], [3.8, on(-1, 0.19, 0.95)], [4, on(-1, 0.17, 0.92, 0.36)], [4.4, hand([-0.14, 1.24, 0.3], [0.4, 0.6, 0.6], [0.4, 0.5, -0.7], [-0.8, -1, 0], 45)], [4.7, hand([-0.14, 1.24, 0.3], [0.4, 0.6, 0.6], [0.4, 0.5, -0.7], [-0.8, -1, 0], 45)], [seconds, LOOSE.rightHand]],
  }, { partners: [{ animation: "search-person-searched", at: [0, far], turn: 0 }] });
  const wall = (m) => world(hand([m * 0.36, 1.5, 0.5], [m * 0.2, 0.9, 0.3], [0, -0.1, 1], [m, -0.5, 0], "open"));
  const apart = (m) => ({ ...stands(m, 0.32, -0.12, 16) });
  whole("search-person-searched", seconds, {
    place: [[0, [0, 0.84, 0]], [0.4, [0, 0.79, 0]]], moves: [[0, STILL], [0.4, [14, 6, 0, 0, 0]], [1.2, [14, 6, 4, 30, 0]], [2, [14, 6, 14, 0, 0]], [3, [14, 8, 14, -28, 0]], [4.2, [14, 6, 2, 26, 0]], [seconds, [14, 6, 6, 0, 0]]],
    leftFoot: [[0, stands(1)], [0.35, apart(1)]], rightFoot: [[0, stands(-1)], [0.2, stands(-1)], [0.5, apart(-1)]], left: [[0, LOOSE.leftHand], [0.4, wall(1)]], right: [[0, LOOSE.rightHand], [0.45, wall(-1)]],
  }, { next: "hands-on-wall" });
  whole("hands-on-wall", 4, { place: [[0, [0, 0.79, 0]]], moves: again(4, [[0, [14, 6, 6, 0, 0]], [1.2, [14, 6, 4, 26, 0]], [2.6, [14, 7, 14, -10, 0]]]), leftFoot: [[0, apart(1)]], rightFoot: [[0, apart(-1)]], left: [[0, wall(1)]], right: [[0, wall(-1)]] }, { repeats: true, blend: 0.3, gun: NO_GUN });
}
{
  // Over a table: leans on both fists, points, slaps the table at 2.3 seconds, and waits. The other one sits there in handcuffs.
  const [seconds, far] = [6, 0.97];
  const fist = (m, up = 0) => world(hand([m * 0.24, 0.83 + up, 0.5], [-m * 0.1, -0.8, 0.4], [0, -0.4, -0.9], [m, 0.1, -0.3], 70));
  const points = hand([-0.12, 1.32, 0.46], [0.1, 0, 1], [0.4, -0.9, 0], [-0.8, -1, 0], "point");
  const flat = (up) => world(hand([-0.2, 0.8 + up, 0.52], [0.2, 0, 1], [0, -1, 0], [-1, 0.3, -0.3], "flat"));
  const LEANS = [26, 10, -26, 0, 0];
  whole("question-captive", seconds, {
    place: [[0, [0, 0.82, -0.02]]], moves: again(seconds, [[0, LEANS], [0.9, add(LEANS, [2, 2, -2, 0, 6])], [1.5, add(LEANS, [0, 0, 2, 0, 0])], [2.1, [14, 2, -18, 0, 0]], [2.3, [32, 14, -30, 0, 0]], [2.8, add(LEANS, [4, 2, -4, 0, -5])], [4, add(LEANS, [4, 2, -4, 0, -5])], [4.6, add(LEANS, [-6, 0, 4, 30, 0])], [5.3, add(LEANS, [-6, 0, 4, 20, 0])]]),
    leftFoot: [[0, stands(1, 0.17, 0.02, 10)]], rightFoot: [[0, stands(-1, 0.15, -0.22, 14)]], left: [[0, fist(1)]], right: again(seconds, [[0, fist(-1)], [0.5, points], [0.75, { ...points, at: add(points.at, [0, -0.04, 0.02]) }], [1, points], [1.25, { ...points, at: add(points.at, [0, -0.04, 0.02]) }], [1.5, points], [2.05, flat(0.42)], [2.3, flat(0)], [2.9, flat(0)], [3.4, fist(-1)]]),
  }, { repeats: true, blend: 0.4, gun: NO_GUN, partners: [{ animation: "question-captive-questioned", at: [0, far], turn: 180 }] });
  const onTable = (m) => world(hand([m * 0.06, 0.82, 0.02], [-m * 0.3, 0, 0.9], [-m * 0.7, -0.7, 0], [m, 0, -0.5], 45));
  whole("question-captive-questioned", seconds, {
    place: [[0, [0, 0.56, -0.4]]], moves: again(seconds, [[0, [2, 12, 20, 0, 0]], [1.4, [2, 13, 22, 16, 0]], [2.28, [2, 13, 22, 8, 0]], [2.42, [-8, -4, -8, 20, 0]], [2.8, [-4, 6, 6, 26, 0]], [3.6, [0, 11, 16, -14, 0]], [4.2, [0, 11, 12, 14, 0]], [4.5, [0, 11, 14, -12, 0]], [4.9, [2, 12, 18, 0, 0]]]),
    leftFoot: [[0, SITS.leftFoot]], rightFoot: [[0, SITS.rightFoot]], left: [[0, onTable(1)]], right: [[0, onTable(-1)]],
  }, { repeats: true, blend: 0.4, gun: NO_GUN });
}
{
  // Behind the back: twists and pulls while the eyes are on whoever may see it. Then a hand comes out, and it rubs the wrist.
  const idle = animations["handcuffed-idle"];
  const seconds = 4.8;
  make("work-cuffs", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
    const [work, look] = keys(...again(seconds, [[0, [1, 0]], [1.5, [1, 0]], [1.8, [0, 34]], [2.5, [0, 34]], [2.8, [1, 0]], [3.9, [1.4, -8]], [4.3, [0.2, -30]]]))(time);
    const base = idle.poseAt(0);
    const pose = { ...base, chest: add(base.chest, [work * 2, wave(time * 2.5) * work * 3, wave(time * 1.7) * work * 2]), neck: add(base.neck, [0, look * 0.4, 0]), head: add(base.head, [work * 6, look * 0.6, 0]) };
    for (const [side, m] of [["left", 1], ["right", -1]]) { const it = CUFFED.behind(m); pose[`${side}Hand`] = { ...it, at: add(it.at, [m * 0.02 * work * wave(time * 2.5), wave(time * 2.5, m > 0 ? 0 : 0.5) * 0.028 * work, 0]), fist: 35 - work * 25 }; }
    return pose;
  });
  const ends = 2.4;
  const behind = cuffed("behind");
  const wrist = hand([0.06, 1.16, 0.26], [-0.7, 0.2, 0.7], [0, -0.7, -0.6], [0.9, -0.9, 0], 20);
  const rubs = (x) => hand([-0.02 + x, 1.17, 0.26], [0.8, 0.2, 0.5], [0, -0.8, 0.4], [-0.9, -0.8, 0], 50);
  whole("slip-cuffs", ends, {
    moves: [[0, [0, 2, 0, 0, 0]], [0.4, [2, 8, 12, 0, 6]], [0.6, [0, -4, -4, 0, 0]], [1.1, [0, 4, 16, 6, 0]], [1.9, [0, 4, 14, 6, 0]], [ends, STILL]],
    left: [[0, behind.leftHand], [0.45, { ...behind.leftHand, at: add(behind.leftHand.at, [0.03, 0.04, 0]) }], [0.75, hand([0.4, 1.06, 0.02], [0.1, -0.6, 0.8], [-0.8, 0, 0], [0.8, 0, -1], 10)], [1.1, wrist], [2, wrist], [ends, LOOSE.leftHand]],
    right: [[0, behind.rightHand], [0.45, { ...behind.rightHand, at: add(behind.rightHand.at, [-0.03, 0.02, 0]) }], [0.75, hand([-0.4, 1.06, 0.02], [-0.1, -0.6, 0.8], [0.8, 0, 0], [-0.8, 0, -1], 10)], [1.1, rubs(0)], [1.3, rubs(0.05)], [1.5, rubs(-0.01)], [1.7, rubs(0.05)], [1.9, rubs(0)], [ends, LOOSE.rightHand]],
  }, { gun: NO_GUN, blend: 0.25 });
}
{
  // The hub of a wheel is 0.35 m high and 0.6 m ahead. The wrench goes around with both hands, again and again.
  const seconds = 3.6;
  const turn = (time) => { const t = (time % 1.2) / 1.2; const [a] = keys([0, [0]], [0.6, [1]], [1, [0]])(t); return (-40 + a * 110) * (Math.PI / 180); };
  const holds = (m) => (time) => { const a = turn(time); const far = m > 0 ? 0.15 : 0.3; return world(hand([-Math.sin(a) * far * 0.9 - 0.02, 0.37 + Math.cos(a) * far, 0.46], [-m * 0.3, -0.2, 0.9], [0, -0.8, 0.5], [m, 0.2, -0.4], 62)); };
  whole("change-tyre", seconds, { place: (time) => [0, 0.44, -0.04 + Math.sin(turn(time)) * 0.02], moves: (time) => [24 + Math.sin(turn(time)) * 5, 14, -2, 0, Math.sin(turn(time)) * 6], leftFoot: [[0, ON_KNEES.leftFoot]], rightFoot: [[0, ON_KNEES.rightFoot]], left: [[0, holds(1)]], right: [[0, holds(-1)]] }, { repeats: true, blend: 0.4, gun: NO_GUN });
  // A can against the side of a vehicle, 0.95 m high. It gets lighter, and the end needs shaking.
  const can = (m, tip) => (m > 0 ? world(hand([0.14, 0.8 + tip * 0.06, 0.3], [-0.5, 0.2, 0.8], [0, 1, 0.1], [1, -0.4, -0.3], 40)) : world(hand([-0.16, 1.06 + tip * 0.05, 0.24], [0.5, 0, 0.8], [0, -1, 0], [-1, 0, -0.4], 62)));
  const pours = (m) => again(6, [[0, can(m, 0)], [3.6, can(m, 0.8)], [4.2, can(m, 1.6)], [4.4, can(m, 1.1)], [4.6, can(m, 1.7)], [4.8, can(m, 1.1)], [5, can(m, 1.6)]]);
  whole("refuel", 6, { place: [[0, [0, 0.82, 0]]], moves: again(6, [[0, [8, 8, 12, 10, 0]], [1.6, [8, 8, 4, 40, 0]], [2.6, [8, 8, 4, -36, 0]], [3.6, [8, 8, 14, 10, 0]], [4.8, [10, 9, 14, 10, 8]]]), leftFoot: [[0, stands(1, 0.17, 0.02, 10)]], rightFoot: [[0, stands(-1, 0.15, -0.16, 14)]], left: pours(1), right: pours(-1) }, { repeats: true, blend: 0.4, gun: NO_GUN });
}
