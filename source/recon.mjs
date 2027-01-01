// Looking and listening without being seen, and getting through what is shut.
import { PANEL } from "../src/things.ts";
import { PROPPED } from "./basics.mjs";
import { hand, kneeling, KNEELS, sided, stands, upper, whole } from "./moments.mjs";
import { add, animations, keys, make, wave, world } from "./rig.mjs";
import { again, LOOSE } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const STILL = [0, 1, 0, 0, 0];

{
  // Slowly from one side to the other, with a stop where something is.
  const seconds = 7;
  const glass = (m) => sided(m, [0.09, 1.51, 0.25], [-0.5, 0.7, 0.2], [-0.8, -0.2, -0.3], [1, -0.8, 0.1], 48);
  upper("use-binoculars", seconds, { moves: again(seconds, [[0, [0, 0, -1, 0, 0]], [1.6, [0, 0, -1, 24, 0]], [2.6, [0, 2, 0, 26, 0]], [4.6, [0, 0, -2, -22, 0]], [5.4, [0, 0, 1, -22, 0]]]), left: [[0, glass(1)]], right: [[0, glass(-1)]] }, { repeats: true, blend: 0.4 });
  make("binoculars-prone", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, (time) => {
    const [look] = keys(...again(seconds, [[0, [0]], [1.6, [16]], [2.6, [17]], [4.6, [-15]], [5.4, [-15]]]))(time);
    const hold = (m) => ({ ...glass(m), elbow: [m * 0.7, -0.6, 0.7] });
    return { ...PROPPED, spine: [-14, 0, 0], chest: [-24, 0, 0], neck: [-18, 0, look * 0.4], head: [-22, 0, look * 0.6], leftHand: hold(1), rightHand: hold(-1) };
  });
}
{
  // Out of the pocket, a short look where it should go, and away. It is let go at 0.95 seconds.
  const pocket = hand([-0.21, 0.98, 0.08], [0.1, -0.9, 0.2], [0.9, 0, 0], [-0.7, -0.3, -1], 45);
  upper("toss-coin", 1.8, { moves: [[0, STILL], [0.3, [0, 4, 12, 0, 0]], [0.6, [0, 1, -4, -8, 0]], [0.82, [0, -2, -6, -6, 0]], [0.95, [0, 5, -6, 0, 0]], [1.3, [0, 6, -6, 0, 8]], [1.8, STILL]], right: [[0, LOOSE.rightHand], [0.28, pocket], [0.42, pocket], [0.78, hand([-0.3, 1.42, 0.06], [0, 0.8, -0.3], [0.2, 0.5, 0.8], [-0.9, -0.6, -0.2], 60)], [0.95, hand([-0.2, 1.46, 0.42], [0, 0.4, 0.9], [0, -0.7, 0.5], [-0.9, -0.8, 0], 0)], [1.2, hand([-0.2, 1.36, 0.4], [0, 0, 1], [0, -1, 0], [-0.9, -0.8, 0], 10)], [1.8, LOOSE.rightHand]] }, { blend: 0.15 });
}
{
  // The wall is where it is for those in cover, and the back is to it.
  const seconds = 3;
  const flat = (y, x = -0.44, z = -0.1) => hand([x, y, z], [-0.3, 0.8, -0.5], [0, 0.1, -1], [-1, -0.5, 0.1], 70);
  const knocks = [0.7, 0.95, 1.2].flatMap((t) => [[t, flat(1.3)], [t + 0.07, flat(1.3, -0.44, -0.15)], [t + 0.15, flat(1.3)]]);
  whole("knock-wall", seconds, {
    facing: [[0, [180]]], place: [[0, [0, 0.82, 0.1]]], moves: [[0, [-3, 0, 0, 20, 0]], [0.55, [-3, 0, 2, -30, 0]], [1.3, [-3, 0, 2, -30, 0]], [1.7, [-3, 0, 0, 40, 6]], [2.6, [-3, 0, 0, 46, 6]], [seconds, [-3, 0, 0, 20, 0]]],
    leftFoot: [[0, { ...stands(1, -0.15, -0.1), turn: [0, 172], knee: [-0.1, 0, -1] }]], rightFoot: [[0, { ...stands(1, 0.15, -0.08), turn: [0, 188], knee: [0.1, 0, -1] }]],
    right: [[0, LOOSE.rightHand], [0.6, flat(1.3)], ...knocks, [1.5, flat(1.3)], [2, hand([-0.3, 1.02, 0.0], [0, -0.9, 0.2], [0.4, 0, -0.9], [-1, -0.4, 0], 10)]], left: [[0, hand([0.3, 1.02, 0.0], [0, -0.9, 0.2], [-0.4, 0, -0.9], [1, -0.4, 0], 0)]],
  }, { next: "press-flat", gun: NO_GUN });
  // As thin as it goes: arms and palms on the wall, the chin up, and hardly a breath.
  whole("press-flat", 4, {
    facing: [[0, [180]]], place: (time) => [0, 0.845, 0.12 + wave(time / 4) * 0.002], moves: again(4, [[0, [-3, -3, -4, 34, 0]], [1.6, [-3, -4, -5, 38, 0]], [2, [-3, -4, -3, -34, 0]], [3.6, [-3, -3, -4, -36, 0]]]),
    leftFoot: [[0, { ...stands(1, -0.12, 0.02), turn: [0, 150], knee: [-0.4, 0, -1] }]], rightFoot: [[0, { ...stands(1, 0.12, 0.02), turn: [0, 210], knee: [0.4, 0, -1] }]],
    left: [[0, hand([0.42, 1.0, -0.13], [0.3, -0.9, 0], [0, 0, -1], [1, 0, 0.1], "open")]], right: [[0, hand([-0.42, 1.0, -0.13], [-0.3, -0.9, 0], [0, 0, -1], [-1, 0, 0.1], "open")]],
  }, { repeats: true, blend: 0.3, gun: NO_GUN });
}
{
  // The lock is under the handle of a door that is 0.77 m ahead.
  const seconds = 4.6;
  const frame = (m, y, x) => world(hand([x, y, 0.68], [0, 0.9, 0.3], [0, -0.1, 1], [m, -0.6, -0.3], "open"));
  whole("look-through-keyhole", seconds, {
    place: [[0, [0, 0.84, 0]], [0.7, [0.02, 0.6, 0.02]], [3.8, [0.02, 0.6, 0.02]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.7, [34, 20, -44, 0, -4]], [1.6, [35, 21, -46, 5, -5]], [2.1, [35, 21, -46, -6, 5]], [3, [35, 21, -44, 4, -4]], [3.4, [28, 14, -30, 34, 0]], [3.8, [28, 14, -30, 30, 0]], [seconds, STILL]],
    leftFoot: [[0, stands(1)], [0.2, stands(1)], [0.5, stands(1, 0.17, 0.12, 10)], [4, stands(1, 0.17, 0.12, 10)], [4.4, stands(1)]], rightFoot: [[0, stands(-1)], [0.5, stands(-1, 0.15, -0.18, 16)], [4.2, stands(-1, 0.15, -0.18, 16)], [seconds, stands(-1)]],
    left: [[0, LOOSE.leftHand], [0.7, frame(1, 1.12, 0.34)], [3.8, frame(1, 1.12, 0.34)], [seconds, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.8, world(hand([-0.17, 0.64, 0.2], [0.2, -0.3, 0.9], [0, -1, 0], [-1, 0, -0.4], 20))], [3.8, world(hand([-0.17, 0.64, 0.2], [0.2, -0.3, 0.9], [0, -1, 0], [-1, 0, -0.4], 20))], [seconds, LOOSE.rightHand]],
  });
  const works = (time, by) => [Math.sin(time * 9) * by, Math.sin(time * 13 + 1) * by, 0];
  /** That of a sliding door is on the other side, where people get in from outside. */
  for (const [name, lock, aside] of [["pick-lock", [0.26, 0.94, 0.7], 0.06], ["pick-sliding-lock", [-PANEL.at + 0.03, 0.94, 0.72], -0.24]]) {
    const picks = (m, dy) => (time) => world(hand(add([lock[0] + m * 0.07, lock[1] + dy, lock[2] - 0.1], works(time + (m > 0 ? 0.4 : 0), 0.008)), [-m * 0.5, 0.2, 0.8], [-m * 0.7, -0.5, -0.3], [m, -0.7, -0.3], "pinch"));
    whole(name, 7, {
      place: [[0, [0, 0.84, 0]], [0.6, [aside, 0.479, -0.03]], [6.2, [aside, 0.479, -0.03]], [7, [0, 0.84, 0]]],
      moves: [[0, STILL], [0.6, [8, 6, 0, 6, 0]], [1.8, [10, 8, 2, 8, -10]], [2.6, [10, 6, -4, -60, 0]], [3.1, [10, 6, -4, -60, 0]], [3.5, [10, 8, 2, 8, -8]], [4.8, [10, 9, -2, 10, 12]], [5.7, [8, 6, 0, 6, 0]], [6.2, [8, 4, -8, 0, 0]], [7, STILL]],
      ...kneeling(6.2), left: [[0, LOOSE.leftHand], [0.8, picks(1, -0.03)], [5.6, picks(1, -0.03)], [6, picks(1, 0.02)], [7, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.6, hand([-0.2, 1.02, 0.1], [0.2, -0.9, 0.2], [0.9, 0, 0], [-0.7, -0.4, -1], 45)], [1.1, picks(-1, 0.02)], [5.6, picks(-1, 0.02)], [6.1, picks(-1, 0.02)], [7, LOOSE.rightHand]],
    });
  }
}
{
  // On one knee at a fence that is 0.6 m ahead: four wires from the ground up, and it bends the rest away.
  const seconds = 5.4;
  const cutter = (m, y, open) => world(hand([m * (0.05 + open * 0.07), y, 0.45], [-m * 0.2, 0.1, 1], [-m, 0, 0], [m, -0.4, -0.3], 55));
  const cuts = (m) => [0.3, 0.5, 0.7, 0.9].flatMap((y, i) => [[0.9 + i * 0.75, cutter(m, y, 1)], [1.15 + i * 0.75, cutter(m, y, 1)], [1.3 + i * 0.75, cutter(m, y, 0)], [1.4 + i * 0.75, cutter(m, y, 0.6)]]);
  whole("cut-wire", seconds, {
    place: [[0, [0, 0.84, 0]], [0.6, KNEELS], [4.6, KNEELS], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.6, [22, 14, 4, 0, 0]], [1.6, [20, 13, 0, 0, 0]], [2, [20, 10, -14, 46, 0]], [2.25, [14, 10, 2, 0, 0]], [3.4, [10, 8, -2, 0, 0]], [4.2, [14, 9, 0, 0, 0]], [4.6, [8, 6, -8, -30, 0]], [seconds, STILL]],
    ...kneeling(4.6), left: [[0, LOOSE.leftHand], ...cuts(1), [4, world(hand([0.06, 0.6, 0.52], [0, 0.2, 1], [0.6, 0, 0.6], [1, -0.4, 0], 40))], [4.5, world(hand([0.32, 0.6, 0.44], [0.3, 0.2, 0.9], [0.8, 0, 0.4], [1, -0.4, 0], 40))], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], ...cuts(-1), [4.5, hand([-0.2, 1.0, 0.1], [0.2, -0.9, 0.2], [0.9, 0, 0], [-0.7, -0.4, -1], 45)], [seconds, LOOSE.rightHand]],
  });
  // Flat on the belly below a wire that one hand holds up. The fence is 1.1 m ahead of where the head begins.
  const crawl = animations.crawl;
  const [loops, travel] = [4, [0, 2.2]];
  const holds = keys([0, [0]], [0.6, [0]], [1.1, [1]], [3.4, [1]], [4.2, [0]], [5.6, [0]]);
  const length = loops * crawl.seconds;
  make("crawl-under-fence", { part: "whole", seconds: length, travel, next: "crawl-idle", blend: 0.25, gun: [[0, "right"]] }, (time) => {
    const pose = crawl.poseAt(time % crawl.seconds);
    const [t] = holds(time);
    const ahead = 1.0 - (travel[1] * time) / length;
    const wire = hand([0.34, 0.42, Math.max(-0.1, Math.min(0.75, ahead + 0.4))], [-0.2, 0.8, 0.5], [0, 0.3, 0.9], [1, -0.4, -0.2], 45);
    const own = pose.leftHand;
    return { ...pose, neck: add(pose.neck, [10 * t, 0, 0]), head: add(pose.head, [18 * t, 0, 0]), leftHand: { ...world({ at: own.at.map((v, i) => v + (wire.at[i] - v) * t), fingers: own.fingers.map((v, i) => v + (wire.fingers[i] - v) * t), palm: own.palm.map((v, i) => v + (wire.palm[i] - v) * t), elbow: own.elbow.map((v, i) => v + (wire.elbow[i] - v) * t) }), fist: 12 + 33 * t } };
  });
}
{
  const view = (m, z = 0.3) => sided(m, [0.09, 1.5, z], [-0.3, 0.8, 0.1], [-0.6, 0, -0.8], [1, -0.8, 0.1], 40);
  const pocket = hand([-0.2, 1.2, 0.18], [0.6, -0.5, -0.2], [0.4, 0, -0.9], [-0.9, -0.8, 0], 45);
  upper("take-photo", 3.2, { moves: [[0, STILL], [0.5, [0, 3, 8, 0, 0]], [0.9, [0, 2, 0, 0, 0]], [1.3, [0, 2, 0, 0, 6]], [1.6, [0, 2, 0, 0, 0]], [2.1, [0, 4, 14, 0, 0]], [2.5, [0, 4, 14, 0, 0]], [3.2, STILL]], left: [[0, LOOSE.leftHand], [0.8, view(1)], [1.7, view(1)], [2.1, { ...view(1), at: [0.09, 1.34, 0.28] }], [2.5, { ...view(1), at: [0.09, 1.34, 0.28] }], [3.2, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.35, pocket], [0.85, view(-1)], [1.7, view(-1)], [2.1, { ...view(-1), at: [-0.09, 1.34, 0.28] }], [2.5, { ...view(-1), at: [-0.09, 1.34, 0.28] }], [2.85, pocket], [3.2, LOOSE.rightHand]] });
}
