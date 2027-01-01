// What soldiers tell each other without words, and with a radio. The left hand does it, because the right one has the gun.
import { above, add, keys, make, step, track, vec, wave } from "./rig.mjs";

/** The gun in one hand, with the barrel down. */
export const GUN = { at: [-0.19, 1.1, 0.14], along: [0.35, -0.6, 0.7], elbow: [-0.7, -1, -0.5] };
const HANGS = { at: [0.27, 0.95, 0.1], fingers: [0, -1, 0.2], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 25 };
const still = [0, 0, 0, 0];
/** Something that the left hand does. `hand` and `body` are what happens at some moments. The body leans, turns, and turns the head as well. */
export function gesture(name, seconds, hand, body) {
  const left = track([0, HANGS], ...hand, [seconds, HANGS]);
  const moves = keys([0, still], ...body, [seconds, still]);
  make(name, { part: "torso", seconds, blend: 0.25 }, (time) => {
    const [lean, turn, nod, look] = moves(time);
    return { spine: [lean, turn * 0.4, 0], chest: [lean, turn * 0.6, 0], neck: [nod * 0.4, look * 0.4, 0], head: [nod * 0.6, look * 0.6, 0], gun: GUN, leftHand: left(time) };
  });
}

/** Where the left arm begins, and nearly its length. */
const SHOULDER = [0.168, 1.392, -0.057];
const ARM = 0.475;
/** Points twice. `way` is where the straight arm goes, as seen from the chest, and `drawn` where the hand comes back to in between. */
function point(name, way, drawn, palm, elbow, turn, look) {
  const fingers = vec(way).normalize();
  const out = { at: fingers.clone().multiplyScalar(ARM).add(vec(SHOULDER)).toArray(), fingers: fingers.toArray(), palm, elbow, fist: "point" };
  const back = { ...out, at: drawn };
  gesture(name, 1.6, [[0.25, back], [0.45, out], [0.65, out], [0.8, back], [0.95, out], [1.25, out]], [[0.35, [2, turn, 0, look]], [1.25, [2, turn, 0, look]]]);
}
point("signal-point-forward", [0.15, 0.16, 1], [0.2, 1.42, 0.22], [-0.6, -0.8, 0], [0.8, -1, 0], -14, 8);
point("signal-point-left", [1, 0.1, 0.15], [0.42, 1.42, 0.12], [0, -1, 0.3], [0, -0.6, -1], 10, 45);
point("signal-point-right", [-0.75, 0.1, 0.8], [0.05, 1.42, 0.28], [0, -0.7, -0.7], [0.8, -0.6, 0.6], -34, -30);
point("signal-point-back", [0.8, 0.12, -0.55], [0.42, 1.44, -0.08], [0, -1, 0], [0, -0.6, -1], 40, 40);

{
  const flat = { fingers: [-0.1, -0.3, 1], palm: [0, -1, -0.3], elbow: [0.8, -0.8, 0], fist: "flat" };
  // Somebody stands 0.6 m ahead, with the back turned.
  const [over, on] = [{ ...flat, at: [0.12, 1.55, 0.36] }, { ...flat, at: [0.12, 1.48, 0.38] }];
  gesture("tap-shoulder", 1.5, [[0.35, over], [0.47, on], [0.6, over], [0.72, on], [0.85, over], [0.97, on], [1.1, over]], [[0.35, [5, -14, 0, 8]], [1.1, [5, -14, 0, 8]]]);
}
{
  // The palm looks down, and the arm goes from side to side at chest height.
  const flat = { fingers: [0, 0, 1], palm: [0, -1, 0], elbow: [0.9, -0.8, 0], fist: "flat" };
  const [mid, out, across] = [{ ...flat, at: [0.18, 1.42, 0.4] }, { ...flat, at: [0.42, 1.42, 0.32], fingers: [0.45, 0, 0.9] }, { ...flat, at: [-0.08, 1.42, 0.38], fingers: [-0.45, 0, 0.9] }];
  gesture("signal-engage", 2, [[0.35, mid], [0.55, out], [0.8, across], [1.05, out], [1.3, across], [1.5, mid]], [[0.35, [5, -4, 0, 2]], [0.55, [5, 6, 0, -4]], [0.8, [5, -8, 0, 5]], [1.05, [5, 6, 0, -4]], [1.3, [5, -8, 0, 5]], [1.5, [4, -4, 0, 2]]]);
}
{
  const up = { at: [0.37, 1.75, 0.12], fingers: [0, 1, 0.05], palm: [0, 0, 1], elbow: [1, -0.6, 0], fist: "open" };
  gesture("signal-stop", 1.9, [[0.25, up], [0.32, { ...up, at: add(up.at, [0, 0.03, 0.05]) }], [0.45, up], [1.5, up]], [[0.25, [-2, 4, 0, 0]], [0.7, [-2, 4, 0, 26]], [1.3, [-2, 4, 0, 26]]]);
}
{
  // Swings over from behind, twice.
  const back = { at: [0.34, 1.68, -0.12], fingers: [0.1, 1, -0.4], palm: [0, 0.3, 1], elbow: [1, 0, 0], fist: "flat" };
  const top = { at: [0.28, 1.78, 0.14], fingers: [0, 0.9, 0.6], palm: [0, -0.5, 0.9], elbow: [1, -0.2, 0.2], fist: "flat" };
  const ahead = { at: [0.2, 1.42, 0.4], fingers: [0, -0.1, 1], palm: [0, -1, 0], elbow: [0.9, -0.8, 0], fist: "flat" };
  gesture("signal-move-forward", 2, [[0.3, back], [0.45, top], [0.6, ahead], [0.75, ahead], [0.92, top], [1.02, back], [1.17, top], [1.32, ahead], [1.6, ahead]], [[0.3, [-4, 14, 0, 14]], [0.6, [6, -10, 0, 4]], [0.75, [6, -10, 0, 4]], [1.02, [-3, 12, 0, 8]], [1.32, [7, -12, 0, 6]], [1.6, [6, -10, 0, 4]]]);
}
{
  // Reaches out to somebody and waves them over, with the palm to itself.
  const out = { at: [0.26, 1.5, 0.42], fingers: [0.1, 0.35, 1], palm: [-0.2, 1, -0.3], elbow: [0.8, -1, 0], fist: "flat" };
  const inwards = { at: [0.24, 1.56, 0.22], fingers: [-0.3, 1, -0.35], palm: [0, 0.2, -1], elbow: [0.9, -1, 0], fist: 30 };
  const times = [0.35, 0.6, 0.85, 1.1, 1.35, 1.6];
  gesture("signal-come", 2.1, times.map((time, i) => [time, i % 2 ? inwards : out]), times.map((time, i) => [time + 0.03, [i % 2 ? -3 : 4, -4, 0, i % 2 ? 0 : -6]]));
}
{
  // Pats the helmet with the palm down, looks who has seen it, and points to where it goes.
  const over = { at: [0.2, 1.84, 0.03], fingers: [-1, 0.25, 0], palm: [-0.2, -1, 0], elbow: [1, -0.2, 0.1], fist: "flat" };
  const on = { ...over, at: [0.19, 1.78, 0.03], fingers: [-1, 0.05, 0] };
  const ahead = { at: [0.22, 1.44, 0.4], fingers: [0.1, 0.05, 1], palm: [-0.6, -0.8, 0], elbow: [0.8, -1, 0], fist: "point" };
  gesture("signal-cover-me", 2.6, [[0.35, over], [0.47, on], [0.62, over], [0.74, on], [0.89, over], [1.01, on], [1.3, on], [1.65, ahead], [2.05, ahead]], [[0.35, [1, 4, 0, 34]], [1.25, [1, 4, 0, 34]], [1.65, [5, -10, 0, 4]], [2.05, [5, -10, 0, 4]]]);
}
{
  // The flat hand goes one way while the head goes the other.
  const out = { at: [0.38, 1.5, 0.26], fingers: [0.35, 0.95, 0.15], palm: [0, -0.1, 1], elbow: [0.9, -1, 0], fist: "open" };
  const across = { ...out, at: [0.16, 1.5, 0.31], fingers: [-0.35, 0.95, 0.15] };
  const times = [0.35, 0.6, 0.85, 1.1, 1.35, 1.6];
  gesture("signal-no", 2.1, times.map((time, i) => [time, i % 2 ? across : out]), times.map((time, i) => [time + 0.03, [2, 0, 3, i % 2 ? 30 : -30]]));
}
{
  // Two jabs at somebody ahead, the edge of the hand along the throat, and a nod.
  const drawn = { at: [0.2, 1.42, 0.24], fingers: [0.1, 0.1, 1], palm: [-0.6, -0.8, 0], elbow: [0.8, -1, 0], fist: "point" };
  const out = { ...drawn, at: [0.21, 1.46, 0.4] };
  const throat = { at: [0.07, 1.475, 0.16], fingers: [-1, 0.05, 0], palm: [0, -1, 0.1], elbow: [1, 0.05, 0.3], fist: "flat" };
  const cut = { ...throat, at: [0.33, 1.46, 0.15], fingers: [-0.9, 0, 0.45] };
  gesture("signal-kill", 3, [[0.25, drawn], [0.42, out], [0.58, drawn], [0.75, out], [1.05, out], [1.4, throat], [1.6, throat], [1.95, cut], [2.25, cut]], [[0.42, [4, -10, 0, 8]], [1.05, [4, -10, 0, 8]], [1.4, [0, 0, -8, 14]], [1.6, [0, -2, -8, 14]], [1.95, [0, 4, -10, 6]], [2.2, [2, 0, 12, 10]], [2.45, [1, 0, -2, 10]]]);
}
{
  // From the belt to the mouth, a few words, and back again.
  const belt = { at: [0.2, 0.98, 0.14], fingers: [-0.4, -0.9, 0], palm: [-0.7, 0.2, -0.5], elbow: [0.9, -0.2, -0.8], fist: 45 };
  const out = { at: [0.24, 1.16, 0.3], fingers: [-0.5, 0.5, 0.4], palm: [-0.7, 0, -0.6], elbow: [0.8, -1, -0.2], fist: 50 };
  const mouth = { at: [0.12, 1.45, 0.17], fingers: [-0.55, 0.75, 0.1], palm: [-0.6, -0.1, -0.7], elbow: [0.8, -1, 0], fist: 50 };
  const word = [[1.7, 1], [2.1, 0], [2.5, 1], [2.9, 0]].map(([time, t]) => [time, [2, 0, 4 + t * 5, 16]]);
  gesture("radio", 4.6, [[0.35, belt], [0.6, belt], [0.95, out], [1.35, mouth], [3.4, mouth], [3.8, out], [4.1, belt], [4.3, belt]], [[0.45, [6, 6, 20, 8]], [0.95, [4, 4, 12, 8]], [1.35, [2, 0, 4, 16]], ...word, [3.4, [2, 0, 4, 16]], [4.1, [5, 5, 16, 8]]]);
}
{
  const seconds = 2.8;
  const t = keys([0, [0]], [0.4, [1]], [2.4, [1]], [seconds, [0]]);
  const brow = { at: [-0.2, 1.57, 0.12], fingers: [0.75, 0.6, 0.15], palm: [0.35, -0.6, -0.5], elbow: [-1, -0.15, 0.1], fist: "flat" };
  const side = { ...HANGS, at: [-0.27, 0.95, 0.05], palm: [1, 0, 0], elbow: [-0.6, 0, -1] };
  const right = track([0, side], [0.4, side], [0.75, brow], [1.9, brow], [2.2, side]);
  const feet = (m, to) => track([0, step(m * 0.13, -0.05, 0, 0, m * 6)], [0.15, step(m * (0.13 - to / 2), -0.05, to ? 0.04 : 0, 0, m * 14)], [0.3, step(m * (0.13 - to), -0.05, 0, 0, m * 20)], [2.45, step(m * (0.13 - to), -0.05, 0, 0, m * 20)], [2.6, step(m * (0.13 - to / 2), -0.05, to ? 0.04 : 0, 0, m * 14)], [seconds, step(m * 0.13, -0.05, 0, 0, m * 6)]);
  const [leftFoot, rightFoot] = [feet(1, 0.05), feet(-1, 0.05)];
  make("salute", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [2.45, "right"]] }, (time) => {
    const [up] = t(time);
    return { place: above([0, 0.84 + up * 0.012, -0.03]), spine: [1 - 4 * up, 0, 0], chest: [1 - 6 * up, 0, 0], neck: [3 * up, 0, 0], head: [2 * up + wave(time) * 0.2, 0, 0], leftFoot: leftFoot(time), rightFoot: rightFoot(time), leftUpperArm: [2, 0, -76 - 4 * up], leftLowerArm: [0, -16 + 8 * up, 0], rightHand: right(time) };
  });
}
{
  // A little lower than usual, with a long look to each side and a short one back to the first. Then all of the tension goes, and the thumb comes up.
  const seconds = 4;
  const low = { at: [-0.2, 1.08, 0.16], along: [0.5, -0.45, 0.75], elbow: [-0.7, -1, -0.5] };
  const up = { at: [0.27, 1.36, 0.3], fingers: [-0.3, 0.5, 1], palm: [-1, 0, -0.3], elbow: [0.8, -1, -0.3], fist: "thumb-up" };
  const pushed = { ...up, at: [0.27, 1.45, 0.38] };
  // The other hand keeps ready until then.
  const ready = { at: [0.3, 1.1, 0.2], fingers: [-0.2, -0.2, 1], palm: [-0.4, -0.9, 0], elbow: [0.9, -0.5, -0.6], fist: 15 };
  const left = track([0, HANGS], [0.4, ready], [2.45, ready], [2.75, up], [2.9, pushed], [3.05, up], [3.55, up], [seconds, HANGS]);
  // Hips, back, nod and look.
  const moves = keys([0, [0, 1, 0, 0]], [0.4, [6, 6, -8, 0]], [0.7, [7, 6, -9, 58]], [1.2, [7, 6, -7, 64]], [1.5, [8, 7, -9, -52]], [1.95, [8, 7, -7, -62]], [2.12, [7, 6, -8, 24]], [2.35, [7, 6, -8, 24]], [2.75, [0, -1, -4, 0]], [2.95, [1, 1, 12, 0]], [3.2, [0, 0, -2, 0]], [seconds, [0, 1, 0, 0]]);
  const hips = keys([0, [0, 0.84, 0]], [0.5, [0, 0.76, 0]], [0.8, [0.03, 0.755, 0]], [1.6, [-0.03, 0.755, 0]], [2.35, [0, 0.76, 0]], [2.75, [0, 0.845, 0]], [seconds, [0, 0.84, 0]]);
  const foot = (m, z, begins) => track([0, step(m * 0.13, -0.05, 0, 0, m * 6)], [begins, step(m * 0.13, -0.05, 0, 0, m * 6)], [begins + 0.12, step(m * 0.15, -0.05 + z / 2, 0.05, 4, m * 9)], [begins + 0.24, step(m * 0.17, -0.05 + z, 0, 0, m * 12)], [2.4 + begins, step(m * 0.17, -0.05 + z, 0, 0, m * 12)], [2.52 + begins, step(m * 0.15, -0.05 + z / 2, 0.05, 4, m * 9)], [2.64 + begins, step(m * 0.13, -0.05, 0, 0, m * 6)]);
  const [leftFoot, rightFoot] = [foot(1, 0.14, 0.12), foot(-1, -0.1, 0.4)];
  make("look-thumbs-up", { part: "whole", seconds, next: "idle", blend: 0.3 }, (time) => {
    const [pitch, back, nod, look] = moves(time);
    return { place: above(hips(time)), hips: [pitch, look * 0.08, 0], spine: [back, look * 0.12, 0], chest: [back, look * 0.18, 0], neck: [nod * 0.4, look * 0.27, 0], head: [nod * 0.6, look * 0.35, 0], leftFoot: leftFoot(time), rightFoot: rightFoot(time), gun: low, leftHand: left(time) };
  });
}
