// What comes of getting into somebody else's car: the owner yells, bangs on it and fetches help, and whoever comes orders the thief out, drags them out, or pulls out the body.
import { ARM, attending, demand, SHOULDER, underway } from "./arrests.mjs";
import { around, NO_GUN, STAND, walks } from "./cuffs.mjs";
import { held } from "./melee.mjs";
import { above, add, animations, keys, make, mirrored, pointOn, rotated, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { acting, blended, gunUntil, handAt, handOver, inWorld, LOOSE, mixed, moved, ON_BACK, ON_FRONT, onGround, treads, trunk } from "./together.mjs";
import { FITS } from "./vehicles.mjs";

/** Without the hips, which belong to the legs. */
const torso = (moves) => {
  const { hips, ...rest } = trunk(moves);
  return rest;
};

// -- The owner ---------------------------------------------------------------

{
  // Points at whoever sits there at 0.35 seconds, and then throws the whole arm out to the side at 1 and 1.65: out!
  const seconds = 2.7;
  const at = { at: [-0.2, 1.46, 0.46], fingers: [0.05, 0, 1], palm: [0.4, -0.9, 0], elbow: [-0.8, -1, 0], fist: "point" };
  const drawn = { at: [-0.04, 1.42, 0.3], fingers: [0.8, 0.2, 0.5], palm: [0.2, -0.9, 0.2], elbow: [-1, -0.3, 0.2], fist: "flat" };
  const out = { at: [-0.62, 1.42, 0.12], fingers: [-1, 0.1, 0.3], palm: [0, -0.4, 1], elbow: [-0.6, -1, -0.2], fist: "flat" };
  const right = track([0, LOOSE.rightHand], [0.35, at], [0.5, { ...at, at: [-0.2, 1.42, 0.36] }], [0.62, at], [0.82, drawn], [1, out], [1.25, out], [1.47, drawn], [1.65, out], [2.2, out], [seconds, LOOSE.rightHand]);
  const claw = { at: [0.3, 1.2, 0.3], fingers: [-0.1, 0.6, 0.8], palm: [-0.6, 0.6, -0.4], elbow: [0.9, -1, -0.2], fist: "claw" };
  const left = track([0, LOOSE.leftHand], [0.4, claw], [0.85, { ...claw, at: [0.28, 1.12, 0.26] }], [1, claw], [1.47, { ...claw, at: [0.28, 1.12, 0.26] }], [1.65, claw], [2.1, claw], [seconds, LOOSE.leftHand]);
  // Back, nod, look and roll.
  const moves = keys([0, [0, 1, 0, 0, 0]], [0.35, [0, 7, -4, 10, 0]], [0.62, [0, 9, -6, 8, 0]], [0.82, [0, 2, 2, 14, 0]], [1, [0, 6, -8, -12, 3]], [1.25, [0, 6, -8, -6, 3]], [1.47, [0, 1, 3, 14, 0]], [1.65, [0, 8, -9, -14, 4]], [2.2, [0, 6, -6, 0, 2]], [seconds, [0, 1, 0, 0, 0]]);
  make("yell-get-out", { part: "torso", seconds, blend: 0.15, gun: gunUntil(seconds) }, (time) => ({ ...torso(moves(time)), leftHand: left(time), rightHand: right(time) }));
}
{
  // Half a metre from the side of a car: the fist hits the window at 0.45, 0.8 and 1.15 seconds, and the flat hands its roof line at 1.75. It bends down to look inside in between.
  const seconds = 3;
  const hits = [0.45, 0.8, 1.15];
  const ready = { at: [-0.26, 1.6, 0.12], fingers: [0, 0.8, 0.5], palm: [0.6, 0, 0.6], elbow: [-1, -0.4, 0], fist: "fist" };
  const hit = { at: [-0.16, 1.26, 0.43], fingers: [0.2, 0.7, 0.6], palm: [0.4, -0.6, 0.6], elbow: [-1, -0.7, 0], fist: "fist" };
  const slap = (m) => world({ at: [m * 0.24, 1.3, 0.5], fingers: [0, 0.75, 0.65], palm: [0, -0.6, 0.8], elbow: [m, -0.6, 0], fist: "flat" });
  const lifted = (m) => world({ at: [m * 0.26, 1.55, 0.28], fingers: [0, 0.9, 0.4], palm: [0, -0.3, 1], elbow: [m, -0.5, 0], fist: "flat" });
  const poseAt = acting({
    place: [[0, [0, 0.84, 0]], [0.3, [0, 0.82, 0.02]], [0.45, [0, 0.79, 0.06]], [1.2, [0, 0.79, 0.06]], [1.55, [0, 0.83, 0]], [1.75, [0, 0.77, 0.06]], [2.35, [0, 0.74, 0.04]], [seconds, [0, 0.84, 0]]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.3, [0, -2, 0, -10, 0]], ...hits.flatMap((time) => [[time, [8, 8, 0, 8, 0]], [time + 0.18, [3, 1, 0, -6, 0]]]), [1.55, [0, -4, -4, 0, 0]], [1.75, [12, 10, -8, 0, 0]], [2.35, [18, 12, -16, 0, 4]], [seconds, [0, 1, 0, 0, 0]]],
    leftFoot: treads(1, [0.13, -0.05], [0.4, 0.17, 0.12], [2.9, 0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05]),
    rightHand: [[0, LOOSE.rightHand], [0.28, ready], ...hits.flatMap((time) => [[time, hit], [time + 0.05, hit], [time + 0.2, ready]]), [1.55, lifted(-1)], [1.75, slap(-1)], [2.4, slap(-1)], [seconds, LOOSE.rightHand]],
    leftHand: [[0, LOOSE.leftHand], [0.35, slap(1)], [1.3, slap(1)], [1.55, lifted(1)], [1.75, slap(1)], [2.4, slap(1)], [seconds, LOOSE.leftHand]],
  });
  make("bang-on-car", { part: "whole", seconds, next: "idle", blend: 0.2, gun: gunUntil(seconds) }, poseAt);
}
{
  // Out of breath in front of somebody: both hands beg, then the right thumb goes back over the shoulder twice, and the hands beg again.
  const seconds = 3.4;
  const begs = (m) => ({ at: [m * 0.12, 1.24, 0.36], fingers: [-m * 0.15, 0.45, 0.9], palm: [-m * 0.5, 0.85, -0.2], elbow: [m, -1, -0.2], fist: "open" });
  const closer = (m) => ({ ...begs(m), at: [m * 0.1, 1.33, 0.3] });
  const back = { at: [-0.4, 1.5, 0.02], fingers: [-0.4, 0.5, -0.8], palm: [0.9, 0, -0.4], elbow: [-1, -0.7, 0.2], fist: "point" };
  const further = { ...back, at: [-0.48, 1.54, -0.1] };
  const right = track([0, LOOSE.rightHand], [0.3, begs(-1)], [0.5, closer(-1)], [0.7, begs(-1)], [0.9, closer(-1)], [1.25, back], [1.42, further], [1.6, back], [1.77, further], [2.1, further], [2.5, begs(-1)], [2.7, closer(-1)], [2.95, begs(-1)], [seconds, LOOSE.rightHand]);
  const left = track([0, LOOSE.leftHand], [0.3, begs(1)], [0.5, closer(1)], [0.7, begs(1)], [0.9, closer(1)], [1.2, begs(1)], [2.1, begs(1)], [2.5, begs(1)], [2.7, closer(1)], [2.95, begs(1)], [seconds, LOOSE.leftHand]);
  const moves = keys([0, [0, 6, 0, 0, 0]], [0.5, [0, 12, -10, 0, 0]], [0.9, [0, 9, -8, 0, 0]], [1.25, [0, 4, -2, -34, 0]], [1.77, [0, 4, -2, -40, 0]], [2.1, [0, 5, -4, -10, 0]], [2.6, [0, 12, -12, 0, 3]], [seconds, [0, 6, 0, 0, 0]]);
  make("beg-for-help", { part: "torso", seconds, blend: 0.2, gun: gunUntil(seconds) }, (time) => {
    const breath = wave(time / 0.55);
    return { ...torso(add(moves(time), [0, breath * 1.6, -breath * 1.4, 0, 0])), leftShoulder: [0, 0, 3 + breath * 3], rightShoulder: [0, 0, -3 - breath * 3], leftHand: left(time), rightHand: right(time) };
  });
}

// -- Whoever comes to help ---------------------------------------------------

{
  // The gun stays on them, while the open hand beckons them out twice and then points to the ground in front.
  const near = { at: [0.24, 1.3, 0.2], fingers: [-0.5, 0.7, 0.3], palm: [-0.4, 0.2, -0.9], elbow: [1, -0.7, 0], fist: "open" };
  const out = { at: [0.34, 1.36, 0.42], fingers: [0, 0.3, 1], palm: [-0.2, 0.9, 0], elbow: [0.9, -1, 0], fist: "open" };
  const down = { at: [0.34, 1.08, 0.36], fingers: [0.05, -0.8, 0.6], palm: [-0.3, -0.5, -0.7], elbow: [0.9, -0.5, -0.4], fist: "point" };
  const gun = { at: [-0.2, 1.36, 0.3], along: [0.12, 0, 1], up: [0, 1, 0], elbow: [-1, -0.6, -0.2] };
  const jerk = { ...gun, at: [-0.2, 1.4, 0.35], along: [0.12, 0.06, 1] };
  demand("order-out", 2.8, [[0, near], [0.3, out], [0.55, near], [0.8, out], [1.05, near], [1.4, down], [1.6, { ...down, at: [0.34, 1.16, 0.36] }], [1.8, down], [2.3, down], [2.8, near]],
    [[0, gun], [0.3, jerk], [0.55, gun], [0.8, jerk], [1.05, gun], [1.8, jerk], [2.8, gun]], [[0, [4, -12, 0, 0]], [0.3, [8, -14, 4, 0]], [0.55, [3, -10, 0, 0]], [0.8, [9, -14, 5, 3]], [1.4, [10, -12, 8, 0]], [2.3, [8, -12, 2, 4]], [2.8, [4, -12, 0, 0]]]);
}

const HAUL = {
  near: { ...STAND, place: above([0, 0.78, 0.1]), hips: [10, 0, 0], spine: [6, 0, 0], chest: [6, 0, 0], neck: [0, 0, 0], head: [4, 0, 0] },
  /** With the arms in the car. */
  inside: { ...STAND, place: above([0, 0.76, 0.62]), hips: [26, 0, 0], spine: [13, 0, 0], chest: [10, 0, 0], neck: [-6, 0, 0], head: [-2, 0, 0] },
  /** All of its weight goes back. */
  heaves: { ...STAND, place: above([0, 0.74, -0.06]), hips: [-6, 0, 0], spine: [4, 0, 0], chest: [6, 0, 0], neck: [4, 0, 0], head: [8, 0, 0] },
  low: { ...STAND, place: above([0, 0.62, -0.12]), hips: [34, 0, 0], spine: [14, 0, 0], chest: [12, 0, 0], neck: [-4, 0, 0], head: [0, 0, 0] },
};
const ENDS = { left: { ...step(0.19, 0.5, 0, 0, 10), knee: [0.25, 0, 1] }, right: { ...step(-0.19, -0.06, 0, 0, -14), knee: [-0.3, 0, 1] } };
/** One stance after the other, as `[seconds, pose]`. */
const through = (list) => (time) => {
  const i = list.findIndex(([at]) => at > time);
  if (i <= 0) return mixed(list.at(i)[1], list.at(i)[1], 0);
  const [[from, a], [to, b]] = [list[i - 1], list[i]];
  const share = (time - from) / (to - from);
  return mixed(a, b, share * share * (3 - 2 * share));
};
/** One whole pose after the other. */
const poses = (list) => (time) => {
  const i = list.findIndex(([at]) => at > time);
  if (i <= 0) return list.at(i)[1];
  const [[from, a], [to, b]] = [list[i - 1], list[i]];
  const share = (time - from) / (to - from);
  return blended(a, b, share * share * (3 - 2 * share));
};
const feet = (arrives, leaves, seconds) => walks([[0.17, 0.3], [0.19, 0.5]], [[-0.16, 0.05], [-0.19, -0.06]], ENDS)(arrives, leaves, seconds);

// Harder ways to do it. Each is as long as `seconds`, has the driver out at `leaves`, and `hands` says what both hands do. `at` gives places on the near side of the driver.
const [NECK, COLLAR, FACE, BACK] = [["chest", [0.1, 1.44, -0.1]], ["chest", [0.13, 1.36, 0.1]], ["head", [0.09, 1.62, 0.06]], ["chest", [0, 1.25, 0]]];
/** The free hand has the collar from `takes` on, and lets go when the driver falls. */
const collars = (time, pose, at, takes, leaves, m = 1, where = COLLAR) => {
  const name = m > 0 ? "leftHand" : "rightHand";
  const loose = inWorld(pose, LOOSE[name]);
  return { ...handOver(handOver(loose, around(pose, m, at(where)), smooth(takes - 0.3, takes)(time)), loose, smooth(leaves + 0.75, leaves + 1.05)(time)), fist: time > takes - 0.1 && time < leaves + 0.8 ? 55 : 20 };
};
const minus = (a, b) => a.map((v, i) => v - b[i]);
/** A gun in one hand that points at the head until the driver lies there, and then at the back. `jabs` pushes it ahead at some seconds. */
const covers = (grip, elbow, jabs) => (time, pose, at) => {
  const from = pointOn(pose, "chest", grip);
  const to = add(at(FACE), minus(at(BACK), at(FACE)).map((v) => v * smooth(2.4, 3)(time)));
  const push = keys([0, [0]], ...jabs.flatMap((jab) => [[jab - 0.12, [-0.03]], [jab, [0.07]], [jab + 0.2, [0]]]))(time)[0];
  const way = minus(to, from);
  const long = Math.hypot(...way);
  return world({ at: add(from, way.map((v) => (v / long) * push)), along: way, up: [0, 1, 0], elbow });
};
const leansIn = (leaves, seconds, ...before) => through([[0, STAND], ...before, [leaves - 0.1, HAUL.inside], [leaves + 0.4, HAUL.heaves], [leaves + 1, HAUL.near], [leaves + 1.35, HAUL.heaves], [seconds, STAND]]);
const WRESTS = {
  // One wild shake by neck and collar, one heave, and both arms thrown out over whoever lies there.
  fierce: {
    seconds: 3.1, leaves: 0.95, jolts: [[0.3, [0, 0, 30]], [0.5, [-14, -6, -20]], [0.7, [24, 8, 18]], [0.85, [-12, 0, -10]]], gun: gunUntil(3.1),
    body: through([[0, STAND], [0.3, HAUL.inside], [0.5, HAUL.near], [0.68, HAUL.inside], [0.85, HAUL.inside], [1.25, HAUL.heaves], [1.8, HAUL.low], [2.2, HAUL.near], [2.65, HAUL.near], [3.1, STAND]]), feet: feet(0.45, 1.15, 2.8),
    hands: (time, pose, at) => {
      const flings = (m) => ({ at: [m * 0.5, 1.12, 0.3], fingers: [m * 0.8, -0.2, 0.6], palm: [0, 0.5, 0.8], elbow: [m, -0.6, -0.3], fist: "open" });
      const free = (m, name) => handAt(pose, time, [1.85, LOOSE[name]], [2.1, flings(m)], [2.6, flings(m)], [3.05, LOOSE[name]]);
      const goes = smooth(1.75, 2);
      return { leftHand: handOver(collars(time, pose, at, 0.35, 0.95), free(1, "leftHand"), goes(time)), rightHand: handOver(collars(time, pose, at, 0.38, 0.95, -1, NECK), free(-1, "rightHand"), goes(time)) };
    },
  },
  // The left hand has the collar, and the fist comes twice, at 0.62 and 1.05 seconds. Then both hands have it out.
  punch: {
    seconds: 3.6, leaves: 1.5, jolts: [[0.35, [4, 0, 24]], [0.58, [6, 0, 26]], [0.68, [-20, -10, -44]], [0.92, [4, 0, 14]], [1.01, [6, 0, 16]], [1.12, [-24, -12, -50]], [1.4, [6, 0, -20]]], gun: gunUntil(3.6),
    body: leansIn(1.5, 3.6, [0.4, HAUL.near], [0.62, HAUL.inside], [0.84, HAUL.near], [1.05, HAUL.inside]), feet: feet(0.5, 1.7, 3.2),
    hands: (time, pose, at) => {
      const cocked = inWorld(pose, { at: [-0.34, 1.36, -0.06], fingers: [0.1, 0.2, 1], palm: [0.9, 0, 0], elbow: [-0.6, -0.2, -1], fist: "fist" });
      const face = at(FACE);
      const hit = world({ at: add(face, minus(pointOn(pose, "chest", [-0.17, 1.39, 0]), face).map((v) => v * 0.2)), fingers: minus(face, pointOn(pose, "chest", [-0.17, 1.39, 0])), palm: [0, -1, 0], elbow: [-1, -0.2, -0.6], fist: "fist" });
      const grab = collars(time, pose, at, 1.4, 1.5, -1, NECK);
      const fist = handAt(pose, time, [0, LOOSE.rightHand], [0.42, cocked], [0.5, cocked], [0.62, hit], [0.67, hit], [0.86, cocked], [0.93, cocked], [1.05, hit], [1.1, hit], [1.4, grab]);
      return { leftHand: collars(time, pose, at, 0.4, 1.5), rightHand: time < 1.4 ? fist : grab };
    },
  },
  // In the face with it, up go the hands, and out by the collar with the other hand.
  pistol: {
    seconds: 3.7, leaves: 1.6, raises: [0.3, 0.6], jolts: [[0.3, [0, 0, 34]], [0.6, [-14, -4, 26]], [1.2, [-12, -4, 24]], [1.45, [12, 4, 10]]], gun: [[0, "right"]],
    body: leansIn(1.6, 3.7, [0.35, HAUL.near], [0.8, HAUL.near]), feet: feet(1, 1.8, 3.3),
    hands: (time, pose, at) => ({ leftHand: collars(time, pose, at, 1.4, 1.6), gun: covers([-0.2, 1.42, 0.34], [-1, -0.7, -0.2], [0.35, 0.85, 3.05])(time, pose, at) }),
  },
  rifle: {
    seconds: 3.7, leaves: 1.6, raises: [0.3, 0.6], jolts: [[0.3, [0, 0, 34]], [0.6, [-16, -4, 26]], [1.2, [-12, -4, 24]], [1.45, [12, 4, 10]]], gun: [[0, "right"]],
    body: leansIn(1.6, 3.7, [0.35, HAUL.heaves], [0.8, HAUL.near]), feet: feet(1, 1.8, 3.3),
    hands: (time, pose, at) => ({ leftHand: collars(time, pose, at, 1.4, 1.6), gun: covers([-0.27, 1.2, 0.04], [-1, -0.2, -1], [0.35, 0.85, 3.05])(time, pose, at) }),
  },
  // The collar first, and then the blade is at the throat.
  knife: {
    seconds: 3.6, leaves: 1.55, raises: [0.55, 0.85], jolts: [[0.4, [8, 0, 26]], [0.7, [-4, 0, 8]], [1.2, [-4, 0, 6]], [1.42, [10, 4, 4]]], gun: [[0, "right"]],
    body: leansIn(1.55, 3.6, [0.4, HAUL.inside], [1.1, HAUL.inside]), feet: feet(0.5, 1.75, 3.2),
    hands: (time, pose, at) => {
      const carried = { at: pointOn(pose, "chest", [-0.29, 1.02, 0.17]), shaft: [0.2, -0.15, 0.95], edge: [0, -0.95, -0.2], elbow: [-0.6, -0.6, -1], fist: 70 };
      const drawn = { ...carried, at: pointOn(pose, "chest", [-0.32, 1.34, 0.18]), shaft: [0.3, 0.25, 0.9] };
      const throat = { ...drawn, at: add(at(["neck", [0.13, 1.47, 0.06]]), [-0.14, 0, -0.1]), shaft: [0.75, 0.1, 0.65], edge: [0.3, 0, 0.95], elbow: [-1, -0.3, -0.3] };
      const shows = { ...drawn, at: pointOn(pose, "chest", [-0.26, 1.16, 0.4]), shaft: [0.1, -0.4, 0.9] };
      return { leftHand: collars(time, pose, at, 0.4, 1.55), gun: world(held(track([0, carried], [0.42, drawn], [0.7, throat], [1.35, throat], [1.75, drawn], [2.4, shows], [3, shows], [3.6, carried])(time))) };
    },
  },
};
const swapped = ([bone, [x, y, z]]) => [bone.replace(/^left/, "right"), [-x, y, z]];
/** Makes one of `WRESTS` at both sides of the vehicle. The soldier is right-handed at both. */
function wrests(name, how, { seconds, leaves, jolts, raises, gun, body, feet: [leftFoot, rightFoot], hands }, { out, from, captive }) {
  const victim = captive(seconds, leaves, jolts, raises);
  const [aside, along] = [from[1] + 0.08, 0.6 - from[0]];
  for (const m of [1, -1]) {
    const turned = m > 0 ? (pose) => pose : mirrored;
    const full = `${name}${m > 0 ? "" : "-right"}-${how}`;
    const travel = [m * out[0], out[1]];
    make(`${full}-dragged`, { part: "whole", seconds, blend: 0.2, gun: NO_GUN, next: "lying-on-front", travel }, travelling(seconds, travel, (time) => turned(victim(time))));
    make(full, { part: "whole", seconds, next: "idle", blend: 0.2, gun, partners: [{ animation: `${full}-dragged`, at: [m * aside, along], turn: m * 90 }] }, (time) => {
      const it = turned(moved(rotated(victim(time), 90), [aside, 0, along]));
      const pose = turned({ ...body(time), leftFoot: leftFoot(time), rightFoot: rightFoot(time) });
      return { ...pose, ...hands(time, pose, (place) => pointOn(it, ...(m > 0 ? place : swapped(place)))) };
    });
  }
}

for (const [fit, { hips: sitting }] of Object.entries(FITS)) {
  const getsIn = `get-into-${fit}`;
  const [left, ahead] = animations[getsIn].travel;
  const seat = [left, 0, ahead];
  const out = [-left, -ahead];
  const inSeat = (pose) => moved(pose, [out[0], 0, out[1]]);
  const drives = moved(animations[fit === "car" ? "drive-car" : "drive"].poseAt(0), seat);

  {
    const kneels = {
      place: above([0.02, 0.5, 0.05]), hips: [24, 0, 0], spine: [14, 0, 0], chest: [12, 0, 0], neck: [-6, 6, 0], head: [-6, 10, 0],
      leftFoot: { at: [0.16, 0.14, -0.3], turn: [80, 10], knee: [0.2, -0.6, 1], toes: -40 }, rightFoot: { at: [-0.17, 0.14, -0.34], turn: [84, -10], knee: [-0.2, -0.6, 1], toes: -40 },
      leftHand: world({ at: [0.3, 0.42, 0.62], fingers: [0.1, 0, 1], palm: [0, -1, 0.2], elbow: [1, 0.2, -0.4], fist: 0 }), rightHand: world({ at: [-0.3, 0.42, 0.62], fingers: [-0.1, 0, 1], palm: [0, -1, 0.2], elbow: [-1, 0.2, -0.4], fist: 0 }),
    };
    const lands = { ...ON_FRONT, place: above([0, 0.2, 0.1]), hips: [82, 0, 0], neck: [-14, 10, 0], head: [-14, 16, 0] };
    const raised = (m) => ({ at: [m * 0.27, 1.52, 0.2], fingers: [m * 0.1, 1, 0.1], palm: [0, 0, 1], elbow: [m, -0.8, 0.2], fist: "open" });
    /**
     * Whoever is dragged out: on its feet after `leaves`, thrown to the ground 0.85 seconds later, where it lies half a second after that. `pulled` is what happens to it before:
     * how far it is pulled out to its left, twisted, and looks to the left. The hands stay on the wheel until they can't, or go up between the two times of `raises`.
     */
    const thrownOut = (seconds, leaves, jolts, raises = null) => {
      const clock = keys([0, [2]], [leaves, [2]], [leaves + 0.25, [1.35]], [leaves + 0.65, [0.55]], [leaves + 0.9, [0.2]], [seconds, [0.2]]);
      const pulled = keys([0, [0, 0, 0]], ...jolts, [leaves + 0.2, [20, 14, 0]], [leaves + 0.8, [0, 0, 0]], [seconds, [0, 0, 0]]);
      const falls = leaves + 0.85;
      const down = poses([[falls, { ...underway(getsIn, 0.2), leftHand: LOOSE.leftHand, rightHand: LOOSE.rightHand }], [falls + 0.27, kneels], [falls + 0.57, lands], [falls + 0.85, ON_FRONT], [seconds, ON_FRONT]]);
      const [goUp, comeDown] = [raises ? smooth(...raises) : () => 0, smooth(leaves + 0.05, leaves + 0.4)];
      return (time) => {
        if (time >= falls) return onGround(down(time));
        const [side, twist, look] = pulled(time);
        const pose = underway(getsIn, clock(time)[0]);
        const tugged = { ...pose, spine: add(pose.spine, [0, twist * 0.5, -side * 0.5]), chest: add(pose.chest, [0, twist * 0.5, -side * 0.5]), head: add(pose.head, [0, look, 0]) };
        if (!raises) return time < leaves - 0.1 ? { ...tugged, leftHand: drives.leftHand, rightHand: drives.rightHand } : tugged;
        for (const [hand, m] of [["leftHand", 1], ["rightHand", -1]]) {
          const free = tugged[hand].in === "world" ? tugged[hand] : inWorld(tugged, tugged[hand]);
          tugged[hand] = handAt(tugged, time, [raises[0], drives[hand]], [raises[1], raised(m)]);
          tugged[hand] = { ...handOver(tugged[hand], free, comeDown(time)), fist: goUp(time) < 1 ? 20 : 5 };
        }
        return tugged;
      };
    };
    // Three pulls. The last one at 1.5 seconds has it out, and it lies there from 3 on.
    const seconds = 3.7;
    const captive = thrownOut(seconds, 1.5, [[0.55, [0, 0, 20]], [0.8, [16, 0, 10]], [1, [-10, 0, -14]], [1.25, [22, 6, 16]], [1.45, [-6, 0, -8]]]);
    for (const [how, it] of Object.entries(WRESTS)) wrests(`drag-out-of-${fit}`, how, it, { out, from: [left, ahead], captive: (...all) => { const body = thrownOut(...all); return (time) => inSeat(body(time)); } });
    attending(`drag-out-of-${fit}`, {
      seconds, other: "dragged", facts: { next: "lying-on-front", travel: out }, beside: [0.6, -0.08], from: [left, ahead],
      captive: (time) => inSeat(captive(time)),
      left: { on: ARM, takes: [0.2, 0.6], lets: [2.4, 2.65] }, right: { on: SHOULDER, takes: [0.3, 0.7], lets: [2.45, 2.75] },
      body: through([[0, STAND], [0.55, HAUL.inside], [0.85, HAUL.near], [1.05, HAUL.inside], [1.3, HAUL.near], [1.45, HAUL.inside], [1.95, HAUL.heaves], [2.55, HAUL.near], [2.95, HAUL.heaves], [seconds, STAND]]), feet: feet(0.8, 1.7, 3.3),
    });
  }
  {
    // Over the wheel, with the arms down.
    const hangs = (m) => world({ at: [left + m * 0.24, sitting + 0.06, ahead + 0.24], fingers: [m * 0.1, -0.7, 0.7], palm: [-m * 0.4, -0.8, -0.3], elbow: [m, -0.2, -0.6], fist: 28 });
    const slumped = { ...drives, hips: [6, 0, 2], spine: [18, 4, -4], chest: [20, 4, -6], neck: [16, 10, -8], head: [18, 14, -12], leftHand: hangs(1), rightHand: hangs(-1) };
    make(`slumped-in-${fit}`, { part: "whole", seconds: 1, repeats: true, blend: 0.25, gun: NO_GUN }, () => moved(slumped, seat.map((v) => -v)));

    // By the collar and an arm: the head and the shoulders come first at 1.2 seconds, the hips fall out of the door at 1.9, and the legs follow.
    const seconds = 4;
    const drops = (m, at) => world({ at, fingers: [m * 0.2, -0.9, 0.2], palm: [-m, 0, 0], elbow: [m, 0, -0.6], fist: 25 });
    const leansOut = { ...slumped, place: add(slumped.place, [0.16, 0.02, -0.02]), hips: [2, 14, -26], spine: [8, 0, -16], chest: [6, 0, -14], neck: [6, 0, -12], head: [8, 0, -14], leftHand: drops(1, [left + 0.78, sitting - 0.02, ahead + 0.02]), rightHand: drops(-1, [left + 0.2, sitting + 0.22, ahead + 0.2]) };
    const legsIn = { leftFoot: { ...drives.leftFoot, at: add([-0.62, FITS[fit].floor + 0.14, ahead + 0.42], [0, 0, 0]) }, rightFoot: { ...drives.rightFoot, at: [-0.8, FITS[fit].floor + 0.14, ahead + 0.4] } };
    const falls = {
      ...legsIn, place: above([-0.18, 0.3, 0.22]), hips: [-44, 10, -14], spine: [6, 0, -8], chest: [6, 0, -6], neck: [-10, 0, -10], head: [-12, 0, -12],
      leftHand: drops(1, [0.42, 0.24, 0.1]), rightHand: drops(-1, [-0.24, 0.34, 0.02]),
    };
    const dragged = { ...ON_BACK, place: above([0.02, 0.2, 0.12]), hips: [-66, 4, 0], spine: [8, 0, 0], chest: [10, 0, 0], neck: [10, 0, 0], head: [12, 0, 6], leftFoot: { ...ON_BACK.leftFoot, at: [0.02, 0.2, 0.9] }, rightFoot: { ...ON_BACK.rightFoot, at: [-0.3, 0.26, 0.82] } };
    const body = poses([[0, slumped], [0.75, slumped], [1.25, leansOut], [1.55, leansOut], [2, falls], [2.7, dragged], [3.1, ON_BACK], [seconds, ON_BACK]]);
    attending(`pull-body-out-of-${fit}`, {
      seconds, other: "pulled", facts: { next: "lying-on-back", travel: out }, beside: [0.6, -0.2], from: [left, ahead],
      captive: (time) => inSeat(time < 1.9 ? body(time) : onGround(body(time))),
      left: { on: ARM, takes: [0.25, 0.7], lets: [2.7, 3.05] }, right: { on: SHOULDER, takes: [0.3, 0.75], lets: [2.8, 3.15] },
      body: through([[0, STAND], [0.6, HAUL.inside], [0.9, HAUL.inside], [1.4, HAUL.near], [2, HAUL.low], [2.8, HAUL.low], [3.3, HAUL.low], [seconds, STAND]]), feet: feet(0.7, 1.7, 3.6),
    });
  }
  // The same at the other side.
  for (const [name, other] of [[`drag-out-of-${fit}`, "dragged"], [`pull-body-out-of-${fit}`, "pulled"]]) {
    const lead = animations[name];
    const captive = animations[`${name}-${other}`];
    const [{ at: [aside, along], turn }] = lead.partners;
    make(`${name}-right-${other}`, { part: "whole", seconds: captive.seconds, blend: captive.blend, gun: captive.gun, next: captive.next, travel: [-captive.travel[0], captive.travel[1]] }, (time) => mirrored(captive.poseAt(time)));
    make(`${name}-right`, { part: "whole", seconds: lead.seconds, blend: lead.blend, gun: lead.gun, next: lead.next, partners: [{ animation: `${name}-right-${other}`, at: [-aside, along], turn: -turn }] }, (time) => mirrored(lead.poseAt(time)));
  }
}
