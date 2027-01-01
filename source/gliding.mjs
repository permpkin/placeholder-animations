// Doors without hinges, and windows as tall as the wall. The page with the animations has the same doors, and they move as PATHS says.
import { GARAGE_HEIGHT, GLIDE_SECONDS, GLIDES_FROM, PANEL, PATHS, SETS_OFF } from "../src/things.ts";
import { hand } from "./moments.mjs";
import { add, keys, make, mirrored, pointOn, step, vec, world } from "./rig.mjs";
import { acting, gunUntil, handOn, LOOSE, treads } from "./together.mjs";

const UP = [0, 0.84, 0];
const STILL = [0, 1, 0, 0, 0];
const FEET = [[0.13, -0.05], [-0.13, -0.05]];
/** From the wrist to the middle of the palm: along the fingers, and out of it. */
const PALM = [0.085, 0.03];
/** Where the arms begin in the pose in which no bone is turned. */
const SHOULDER = (m) => [m * 0.17, 1.38, -0.06];
/** A hand whose palm is at a place, instead of its wrist. */
const on = (place, fingers, palm, elbow, fist = 10) => {
  const [f, p] = [fingers, palm].map((way) => vec(way).normalize());
  return hand(vec(place).addScaledVector(f, -PALM[0]).addScaledVector(p, -PALM[1]).toArray(), fingers, palm, elbow, fist);
};
/** Turns the upper body as well: `turns` says how far to the left, and the head stays ahead. */
const turned = (turns) => (time, pose) => {
  const [turn] = keys(...turns)(time);
  const by = (bone, share) => [bone, add(pose[bone], [0, turn * share, 0])];
  return Object.fromEntries([by("hips", 0.3), by("spine", 0.35), by("chest", 0.35), by("neck", -0.4)]);
};
/** Metres from the shoulder that a wrist gets, and that the body goes along at most so that it does. */
const ARM = 0.475;
const FOLLOWS = 0.24;
/** Metres that it stays away from below what is too high, or above what is too low. */
const UNDER = 0.25;
/** Moves the hips towards what the hands hold on to where that is too far away. What is too high stays out of reach. */
function following(pose) {
  let place = pose.place;
  for (let i = 0; i < 3; i++) for (const [side, m] of [["left", 1], ["right", -1]]) {
    const it = pose[`${side}Hand`];
    if (it.in !== "world" || (m < 0 && pose.gun)) continue;
    const from = pointOn({ ...pose, place }, "chest", SHOULDER(m));
    const [x, y, z] = it.at.map((v, k) => v - from[k]);
    const far = Math.hypot(x, z);
    const by = Math.min(FOLLOWS, Math.max(0, far - Math.sqrt(Math.max(UNDER ** 2, ARM ** 2 - y ** 2)))) / (far || 1);
    place = add(place, [x * by, 0, z * by]);
  }
  const gone = add(place, pose.place.map((v) => -v));
  const share = Math.min(1, FOLLOWS / (Math.hypot(...gone) || 1));
  return { ...pose, place: add(pose.place, gone.map((v) => v * share)) };
}
/** A whole movement, and the same with left and right swapped if `isMirrored`. */
function moving(name, seconds, { turns = [[0, [0]]], isMirrored = false, gun = gunUntil(seconds), more = null, ...rest }) {
  const turn = turned(turns);
  const poseAt = acting({ place: [[0, UP]], moves: [[0, STILL]], leftFoot: treads(1, FEET[0]), rightFoot: treads(-1, FEET[1]), ...rest, more: (time, pose) => ({ ...turn(time, pose), ...more?.(time) }) });
  make(name, { part: "whole", seconds, next: "idle", blend: 0.25, gun }, (time) => (isMirrored ? mirrored(following(poseAt(time))) : following(poseAt(time))));
}

// -- Sliding doors -----------------------------------------------------------

/**
 * From inside there is a bar to pull at, on the left of the panel, and it opens to the right. From outside there is only its edge on the right,
 * in a slot beside the panel that stands still. So all of it is made for the left, and mirrored for outside.
 */
const [INSIDE, OUTSIDE] = [GLIDES_FROM.usual - PANEL.across, GLIDES_FROM.usual + PANEL.across - 0.02];
/** Metres from the middle of the panel to the bar and to its edge, and up to where the hands are. */
const BAR = PANEL.at;
const EDGE = PANEL.width / 2;
const HIGH = 1.09;
for (const side of ["inside", "outside"]) {
  const isInside = side === "inside";
  /** Metres ahead that the feet are. */
  const near = isInside ? 0.1 : 0.17;
  /** The path as it is seen from inside. */
  const seen = (path) => (isInside ? path : path.map(([time, [x, y, z]]) => [time, [-x, y, z]]));
  /** Fingers around the bar with the palm to the right, or flat on the edge. */
  const pulls = (path) => handOn(seen(path), isInside
    ? on([BAR + 0.02, HIGH, -0.05], [-0.25, 0.15, 1], [-1, 0, 0.2], [0.9, -1, -0.2], 40)
    : on([EDGE - 0.03, HIGH + 0.06, 0], [-0.25, 0.8, 0.5], [-0.35, -0.2, 0.95], [0.9, -1, -0.2], 5));
  /** The other hand, on the way back: the palm against the bar, or fingers around the edge that still sticks out of the slot. */
  const pushes = (path) => handOn(seen(path), isInside
    ? on([BAR - 0.03, HIGH, -0.05], [0.25, 0.35, 0.9], [1, 0, 0.25], [-0.9, -1, -0.2], 5)
    : on([EDGE - 0.03, HIGH + 0.06, 0], [0.2, 0.85, 0.45], [0.35, -0.2, 0.95], [-0.9, -1, -0.2], 12));
  {
    // A tug until it gives way, and then the weight goes over to the other foot.
    const [name, seconds] = [`open-sliding-door-${side}`, 2];
    const [from, until] = [SETS_OFF[name], SETS_OFF[name] + GLIDE_SECONDS.slide];
    const { panel } = PATHS[name];
    moving(name, seconds, {
      isMirrored: !isInside,
      place: [[0, UP], [0.5, [0.09, 0.82, 0.08]], [from, [0.11, 0.81, 0.08]], [until - 0.2, [-0.12, 0.81, 0.09]], [until, [-0.12, 0.82, 0.08]], [seconds, UP]],
      moves: [[0, STILL], [0.5, [4, 4, 12, 12, 0]], [from, [5, 5, 10, 10, 3]], [1.1, [4, 4, 0, -4, 0]], [until, [3, 3, -2, 8, -3]], [seconds, STILL]],
      turns: [[0, [0]], [from, [12]], [until - 0.1, [-26]], [seconds, [0]]],
      leftFoot: treads(1, FEET[0], [0.35, 0.2, near], [seconds - 0.05, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [1.15, -0.24, near], [seconds - 0.2, ...FEET[1]]),
      leftHand: [[0, LOOSE.leftHand], [0.5, pulls(panel)], [from, pulls(panel)], [until - 0.12, pulls(panel)], [until, pulls(panel)], [seconds - 0.05, LOOSE.leftHand]],
    });
  }
  {
    // The hand that is nearer to it brings it back, and leans on it until it clicks.
    const [name, seconds] = [`close-sliding-door-${side}`, 2.2];
    const [from, until] = [SETS_OFF[name], SETS_OFF[name] + GLIDE_SECONDS.slide];
    const { panel } = PATHS[name];
    moving(name, seconds, {
      isMirrored: !isInside,
      place: [[0, UP], [0.5, [-0.1, 0.82, 0.07]], [from, [-0.12, 0.81, 0.08]], [until - 0.15, [0.17, 0.81, 0.1]], [until + 0.05, [0.18, 0.81, 0.1]], [seconds, UP]],
      moves: [[0, STILL], [0.5, [4, 4, 10, -14, 0]], [from, [5, 5, 8, -10, -3]], [1.2, [5, 5, 4, 4, 0]], [until, [7, 6, 10, 12, 0]], [until + 0.2, [5, 5, 8, 8, 0]], [seconds, STILL]],
      turns: [[0, [0]], [from, [-10]], [until - 0.1, [38]], [until + 0.05, [38]], [seconds, [0]]],
      leftFoot: treads(1, FEET[0], [1.15, 0.3, near], [seconds - 0.2, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.4, -0.2, near], [seconds - 0.02, ...FEET[1]]),
      rightHand: [[0, LOOSE.rightHand], [0.55, pushes(panel)], [from, pushes(panel)], [until, pushes(panel)], [until + 0.12, pushes(panel)], [seconds - 0.05, LOOSE.rightHand]],
    });
  }
  {
    // In a hurry: one hand throws it open, and the gun stays in the other one.
    const [name, seconds] = [`yank-sliding-door-${side}`, 1.15];
    const [from, until] = [SETS_OFF[name], SETS_OFF[name] + GLIDE_SECONDS.yank];
    const { panel } = PATHS[name];
    const [m, way] = isInside ? [1, pulls(panel)] : [-1, handOn(panel, on([-(EDGE - 0.03), HIGH + 0.06, 0], [-0.3, 0.8, 0.5], [0.3, -0.2, 0.95], [0.7, -1, 0.1], 5))];
    moving(name, seconds, {
      gun: [[0, "right"]],
      place: [[0, UP], [0.3, [m * 0.14, 0.78, 0.13]], [from, [m * 0.15, 0.77, 0.13]], [until - 0.08, [-m * 0.13, 0.78, 0.1]], [seconds, UP]],
      moves: [[0, STILL], [0.3, [8, 6, 0, m * 8, 0]], [from, [9, 7, 0, m * 6, m * 4]], [until - 0.05, [6, 5, -4, 0, -m * 5]], [seconds, STILL]],
      turns: [[0, [0]], [from, [isInside ? 14 : -40]], [until - 0.05, [isInside ? -34 : 16]], [seconds, [0]]],
      leftFoot: treads(1, FEET[0], [0.28, 0.2, m > 0 ? 0.1 : 0.02], [seconds - 0.03, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.7, -0.22, -0.02], [seconds - 0.02, ...FEET[1]]),
      leftHand: [[0, LOOSE.leftHand], [0.3, way], [from, way], [until - 0.06, way], [until, way], [seconds, LOOSE.leftHand]],
      more: () => ({ gun: { at: [-0.23, 1.06, 0.1], along: [0.25, -0.75, 0.6], elbow: [-0.8, -0.8, -0.8] } }),
    });
  }
  {
    // It is locked: two short pulls, a hard one with both hands, and a look along it.
    const [name, seconds] = [`try-sliding-door-${side}`, 3];
    const stuck = [[0, [0, 0, isInside ? INSIDE : GLIDES_FROM.usual + PANEL.across]]];
    const jerk = (by) => (by === 0 ? pulls(stuck) : (time) => { const it = pulls(stuck)(time); return { ...it, at: add(it.at, [-by, 0, 0]) }; });
    const other = pushes(stuck);
    moving(name, seconds, {
      isMirrored: !isInside,
      place: [[0, UP], [0.5, [0.09, 0.82, 0.08]], [0.7, [0.06, 0.81, 0.08]], [0.85, [0.09, 0.82, 0.08]], [1, [0.05, 0.81, 0.08]], [1.4, [0.12, 0.8, 0.1]], [1.65, [0.04, 0.77, 0.13]], [2, [0.05, 0.78, 0.13]], [2.4, [0.04, 0.83, 0.03]], [seconds, UP]],
      moves: [[0, STILL], [0.5, [4, 4, 12, 10, 0]], [1.05, [4, 4, 12, 10, 0]], [1.4, [7, 6, 8, 8, 0]], [1.65, [5, 5, 0, 4, -8]], [2, [5, 5, 2, 4, -8]], [2.3, [4, 4, -24, 6, 0]], [2.6, [2, 2, 10, -6, 0]], [seconds, STILL]],
      turns: [[0, [0]], [0.5, [12]], [1.05, [8]], [1.4, [26]], [2, [14]], [seconds, [0]]],
      leftFoot: treads(1, FEET[0], [0.35, 0.2, 0.1], [seconds - 0.1, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [1.35, -0.24, near - 0.02], [seconds - 0.3, ...FEET[1]]),
      leftHand: [[0, LOOSE.leftHand], [0.1, LOOSE.leftHand], [0.45, jerk(0)], [0.62, jerk(0)], [0.7, jerk(0.012)], [0.82, jerk(0)], [0.95, jerk(0.012)], [1.1, jerk(0)], [2.05, jerk(0)], [2.7, LOOSE.leftHand]],
      rightHand: [[0, LOOSE.rightHand], [1.05, LOOSE.rightHand], [1.35, other], [2, other], [2.55, LOOSE.rightHand]],
    });
  }
}
{
  // The latch is above the bar, on the inside. It goes down, and the hand makes sure of it. Or up, with a click.
  const latch = (y) => world(on([BAR + 0.01, y, INSIDE - 0.05], [0.05, 0.2, 1], [-0.7, -0.7, 0.1], [0.9, -0.9, -0.3], "pinch"));
  const [OPEN, SHUT] = [1.27, 1.22];
  const bar = (by = 0) => world(on([BAR + 0.02 - by, HIGH, INSIDE - 0.05], [-0.25, 0.15, 1], [-1, 0, 0.2], [0.9, -1, -0.2], 40));
  const bends = [6, 6, 16, 18, 0];
  const closer = (back) => ({ leftFoot: treads(1, FEET[0], [0.4, 0.18, 0.12], [back, ...FEET[0]]) });
  const turns = (seconds) => [[0, [0]], [0.6, [10]], [seconds - 0.6, [10]], [seconds, [0]]];
  moving("lock-sliding-door", 2.6, {
    ...closer(2.5), turns: turns(2.6),
    place: [[0, UP], [0.6, [0.08, 0.81, 0.12]], [1.8, [0.08, 0.81, 0.12]], [2.6, UP]],
    moves: [[0, STILL], [0.6, bends], [1.1, bends], [1.6, [5, 5, 8, 8, 0]], [2, [4, 4, 0, -10, 0]], [2.6, STILL]],
    leftHand: [[0, LOOSE.leftHand], [0.1, LOOSE.leftHand], [0.65, latch(OPEN)], [0.9, latch(OPEN)], [1.05, latch(SHUT)], [1.2, latch(SHUT)], [1.45, bar()], [1.6, bar(0.012)], [1.7, bar()], [1.8, bar(0.012)], [1.95, bar()], [2.5, LOOSE.leftHand]],
  });
  moving("unlock-sliding-door", 1.8, {
    ...closer(1.7), turns: turns(1.8),
    place: [[0, UP], [0.6, [0.08, 0.81, 0.12]], [1.15, [0.08, 0.81, 0.12]], [1.8, UP]],
    moves: [[0, STILL], [0.6, bends], [1.1, bends], [1.8, STILL]],
    leftHand: [[0, LOOSE.leftHand], [0.1, LOOSE.leftHand], [0.65, latch(SHUT)], [0.8, latch(SHUT)], [0.95, latch(OPEN)], [1.1, latch(OPEN)], [1.7, LOOSE.leftHand]],
  });
}

// -- Garage doors ------------------------------------------------------------

/** Metres up to the bar at the bottom of a garage door, and from the middle of the door to the face of it. */
const GRIP = { up: 0.275, face: 0.045 };
/** Both hands beside each other. `thing` makes the one on the left (1) or right (-1). */
const both = (list) => Object.fromEntries([["leftHand", 1], ["rightHand", -1]].map(([side, m]) => [side, list.map(([time, thing]) => [time, thing === null ? LOOSE[side] : thing(m)])]));
/** Under the bar with the palms up, and flat below its lower edge or on its face. */
const lifts = (path, up, face, m) => handOn(path, on([m * 0.1, up - 0.01, -face], [-m * 0.1, 0.15, 1], [0, 1, -0.15], [m * 0.8, -0.6, -0.6], 35));
/** Deep down with a straight back, as for something heavy. */
const SQUATS = [[0, 0.42, -0.04], [48, 18, -30, 0, 0]];
/** A foot that is off the ground at `from`, in a hop up to the edge of a door. */
const hops = (m, x, z, yaw, from) => {
  const on = (lift = 0, pitch = 0) => ({ ...step(m * x, z, lift, pitch, m * yaw), knee: [m * 0.2, 0, 1] });
  return [...treads(m, FEET[m > 0 ? 0 : 1], [m > 0 ? 0.25 : 0.4, m * x, z, m * yaw]), [from - 0.16, on()], [from, on(0.23, 38)], [from + 0.2, on()]];
};
/** The hips meanwhile, down first. */
const HOP = (z, from) => [[from - 0.35, [0, 0.72, z - 0.04]], [from - 0.14, [0, 0.88, z]], [from, [0, 1.13, z + 0.02]], [from + 0.2, [0, 0.82, z]]];
{
  // Down to the bar, up with the legs, and the hands turn over to push it up as far as they reach. The rest it does by itself.
  const [name, seconds] = ["open-garage-door", 2.7];
  const from = SETS_OFF[name];
  const { garage } = PATHS[name];
  const pushes = (m) => handOn(garage, on([m * 0.13, GRIP.up - 0.02, -GRIP.face - 0.02], [-m * 0.1, 0.75, 0.65], [0, 0.75, 0.65], [m * 0.8, -0.8, 0.1], 0));
  const above = (m) => world(on([m * 0.14, 1.93, 0.5], [-m * 0.1, 0.9, 0.35], [0, 0.3, 0.95], [m * 0.8, -0.6, 0.2], 0));
  moving(name, seconds, {
    place: [[0, UP], [0.7, SQUATS[0]], [from + 0.05, SQUATS[0]], [from + 0.45, [0, 0.76, 0.06]], [from + 0.8, [0, 0.88, 0.12]], [from + 1, [0, 0.87, 0.1]], [seconds, UP]],
    moves: [[0, STILL], [0.7, SQUATS[1]], [from + 0.05, SQUATS[1]], [from + 0.45, [10, 6, -6, 0, 0]], [from + 0.8, [2, -3, -30, 0, 0]], [from + 1.05, [1, -4, -32, 0, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.4, 0.2, 0.1, 14], [seconds - 0.05, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.6, -0.2, 0, -14], [seconds - 0.3, ...FEET[1]]),
    ...both([[0, null], [0.1, null], [0.65, (m) => lifts(garage, GRIP.up, GRIP.face, m)], [from, (m) => lifts(garage, GRIP.up, GRIP.face, m)], [from + 0.3, (m) => lifts(garage, GRIP.up, GRIP.face, m)], [from + 0.44, pushes], [from + 0.66, pushes], [from + 0.9, above], [seconds - 0.1, null]]),
  });
}
{
  // A hop for its lower edge, down with all of the weight, and the last bit to the ground with both palms.
  const [name, seconds] = ["close-garage-door", 2.9];
  const from = SETS_OFF[name];
  const { garage } = PATHS[name];
  /** It is just out of reach until it sets off. */
  const hooks = (m) => handOn(garage, on([m * 0.13, -0.06, -0.045], [-m * 0.1, 0.75, 0.65], [0, -0.5, 0.85], [m * 0.8, -0.6, 0], 30));
  const presses = (m) => handOn(garage, on([m * 0.13, GRIP.up + 0.04, -GRIP.face - 0.02], [-m * 0.1, -0.15, 1], [0, -1, -0.1], [m, -0.1, -0.6], 5));
  moving(name, seconds, {
    place: [[0, UP], ...HOP(0.16, from), [from + 0.5, [0, 0.7, 0.04]], [from + 0.9, SQUATS[0]], [from + 1.35, SQUATS[0]], [seconds, UP]],
    moves: [[0, STILL], [0.45, [10, 4, -34, 0, 0]], [from, [2, -4, -30, 0, 0]], [from + 0.15, [2, -4, -28, 0, 0]], [from + 0.5, [14, 8, 0, 0, 0]], [from + 0.9, SQUATS[1]], [from + 1.35, SQUATS[1]], [seconds - 0.3, [4, 4, 8, 0, 0]], [seconds, STILL]],
    leftFoot: [...hops(1, 0.18, 0.06, 12, from), ...treads(1, [0.18, 0.06, 12], [seconds - 0.05, ...FEET[0]]).slice(1)], rightFoot: [...hops(-1, 0.18, 0, 12, from), ...treads(-1, [-0.18, 0, -12], [seconds - 0.3, ...FEET[1]]).slice(1)],
    ...both([[0, null], [0.3, null], [from - 0.06, hooks], [from, hooks], [from + 0.58, hooks], [from + 0.76, presses], [from + 1.1, presses], [from + 1.3, presses], [seconds - 0.15, null]]),
  });
}
/** Of a door that tilts, the lower half comes out. So it is walked out from inside, and gets a step back from outside. */
{
  const [name, seconds] = ["open-tilt-door-inside", 2.7];
  const from = SETS_OFF[name];
  const { tilt } = PATHS[name];
  const bar = (m) => lifts(tilt, GRIP.up - GARAGE_HEIGHT, GRIP.face, m);
  const pushes = (m) => handOn(tilt, on([m * 0.14, 0.45 - GARAGE_HEIGHT, -0.03], [-m * 0.1, 0.9, 0.3], [0, 0, 1], [m * 0.8, -0.8, 0.1], 0));
  moving(name, seconds, {
    place: [[0, UP], [0.7, SQUATS[0]], [from + 0.05, SQUATS[0]], [from + 0.35, [0, 0.5, 0.16]], [from + 0.75, [0, 0.79, 0.34]], [from + 0.95, [0, 0.8, 0.34]], [seconds, UP]],
    moves: [[0, STILL], [0.7, SQUATS[1]], [from + 0.05, SQUATS[1]], [from + 0.35, [42, 14, -28, 0, 0]], [from + 0.75, [14, 6, -18, 0, 0]], [from + 1, [6, 2, -24, 0, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.45, 0.18, 0.12, 12], [from + 0.55, 0.16, 0.5, 8], [seconds - 0.05, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.6, -0.2, 0, -14], [from + 0.75, -0.18, 0.12, -10], [seconds - 0.35, ...FEET[1]]),
    ...both([[0, null], [0.1, null], [0.65, bar], [from, bar], [from + 0.3, bar], [from + 0.46, pushes], [from + 0.78, pushes], [seconds - 0.4, null]]),
  });
}
{
  const [name, seconds] = ["open-tilt-door-outside", 2.8];
  const from = SETS_OFF[name];
  const { tilt } = PATHS[name];
  const bar = (m) => lifts(tilt, GRIP.up - GARAGE_HEIGHT, GRIP.face, m);
  const edge = (m) => handOn(tilt, on([m * 0.14, -GARAGE_HEIGHT - 0.01, 0], [-m * 0.1, -0.35, 0.9], [0, 0.9, 0.35], [m * 0.8, -0.6, -0.3], 5));
  moving(name, seconds, {
    place: [[0, UP], [0.7, [0, 0.42, 0.34]], [from + 0.05, [0, 0.42, 0.34]], [from + 0.35, [0, 0.52, 0.2]], [from + 0.8, [0, 0.84, -0.02]], [from + 1.1, [0, 0.87, 0.06]], [seconds, UP]],
    moves: [[0, STILL], [0.7, SQUATS[1]], [from + 0.05, SQUATS[1]], [from + 0.35, [40, 14, -24, 0, 0]], [from + 0.8, [2, -2, -20, 0, 0]], [from + 1.1, [0, -5, -34, 0, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.35, 0.2, 0.42, 14], [from + 0.45, 0.17, 0.02, 10], [seconds - 0.1, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.65, -0.2, 0.3, -14], [from + 0.7, -0.17, -0.14, -10], [seconds - 0.4, ...FEET[1]]),
    ...both([[0, null], [0.1, null], [0.65, bar], [from, bar], [from + 0.5, bar], [from + 0.72, edge], [from + 0.8, edge], [seconds - 0.4, null]]),
  });
}
{
  // It hangs over the head, so it takes a hop, and the hands walk it out from below, and lean on it until it is in its frame.
  const [name, seconds] = ["close-tilt-door-inside", 2.5];
  const from = SETS_OFF[name];
  const { tilt } = PATHS[name];
  const flat = (m) => handOn(tilt, on([m * 0.15, 1.05 - GARAGE_HEIGHT, -0.03], [-m * 0.1, 0.95, 0.2], [0, 0, 1], [m * 0.8, -0.8, 0.1], 0));
  moving(name, seconds, {
    place: [[0, UP], ...HOP(-0.02, from), [from + 0.5, [0, 0.76, -0.12]], [from + 0.8, [0, 0.78, 0.02]], [from + 1.1, [0, 0.8, 0.16]], [seconds, UP]],
    moves: [[0, STILL], [0.45, [8, 4, -34, 0, 0]], [from, [0, -6, -34, 0, 0]], [from + 0.15, [0, -6, -30, 0, 0]], [from + 0.5, [4, 4, -4, 0, 0]], [from + 0.8, [8, 6, 0, 0, 0]], [from + 1.1, [14, 8, -8, 0, 0]], [from + 1.25, [12, 8, -8, 0, 0]], [seconds, STILL]],
    leftFoot: [...hops(1, 0.15, -0.05, 8, from), ...treads(1, [0.15, -0.05, 8], [from + 0.95, 0.16, 0.16], [seconds - 0.05, ...FEET[0]]).slice(1)], rightFoot: [...hops(-1, 0.15, -0.05, 8, from), ...treads(-1, [-0.15, -0.05, -8], [from + 0.55, -0.16, -0.3], [seconds - 0.25, ...FEET[1]]).slice(1)],
    ...both([[0, null], [0.3, null], [from - 0.06, flat], [from, flat], [from + 1.1, flat], [from + 1.22, flat], [seconds - 0.1, null]]),
  });
}
{
  // A hop for its lower edge, too, and brings it down and away to the bar.
  const [name, seconds] = ["close-tilt-door-outside", 2.9];
  const from = SETS_OFF[name];
  const { tilt } = PATHS[name];
  const edge = (m) => handOn(tilt, on([m * 0.14, -GARAGE_HEIGHT - 0.06, -0.02], [-m * 0.1, 0.9, 0.4], [0, -0.35, 0.9], [m * 0.8, -0.6, -0.1], 30));
  const bar = (m) => handOn(tilt, on([m * 0.13, GRIP.up + 0.04 - GARAGE_HEIGHT, -GRIP.face - 0.02], [-m * 0.1, 0.2, 1], [0, -1, 0.2], [m, -0.1, -0.6], 5));
  moving(name, seconds, {
    place: [[0, UP], ...HOP(0.1, from), [from + 0.55, [0, 0.62, 0]], [from + 0.95, [0, 0.42, 0.3]], [from + 1.35, [0, 0.42, 0.32]], [seconds, UP]],
    moves: [[0, STILL], [0.45, [10, 4, -34, 0, 0]], [from, [2, -4, -32, 0, 0]], [from + 0.15, [2, -4, -28, 0, 0]], [from + 0.55, [26, 10, -8, 0, 0]], [from + 0.95, SQUATS[1]], [from + 1.35, SQUATS[1]], [seconds - 0.3, [4, 4, 8, 0, 0]], [seconds, STILL]],
    leftFoot: [...hops(1, 0.17, 0.02, 10, from), ...treads(1, [0.17, 0.02, 10], [from + 0.85, 0.2, 0.4, 14], [seconds - 0.05, ...FEET[0]]).slice(1)], rightFoot: [...hops(-1, 0.17, 0.02, 10, from), ...treads(-1, [-0.17, 0.02, -10], [from + 0.55, -0.18, -0.12, -12], [from + 1.05, -0.2, 0.26, -14], [seconds - 0.35, ...FEET[1]]).slice(1)],
    ...both([[0, null], [0.3, null], [from - 0.06, edge], [from, edge], [from + 0.5, edge], [from + 0.75, bar], [from + 1.1, bar], [from + 1.25, bar], [seconds - 0.15, null]]),
  });
}
{
  // For one with a motor: out with the remote control, a press, and the head goes along with the door.
  const seconds = 3.4;
  const pocket = hand([-0.21, 0.97, 0.06], [0.1, -1, 0.1], [0.9, 0, -0.2], [-0.9, 0.1, -0.9], 40);
  const points = (z = 0) => hand([-0.17, 1.27, 0.36 + z], [0.05, 0.05, 1], [0.25, -1, 0], [-0.7, -1, -0.2], [50, 58, 62, 64, 0.2, 0]);
  const [LOW, HIGH_UP] = [[2, 3, 12, 0, 0], [-2, -5, -26, 0, 0]];
  for (const [name, first, last] of [["remote-open-garage-door", LOW, HIGH_UP], ["remote-close-garage-door", HIGH_UP, LOW]]) {
    const from = SETS_OFF[name];
    moving(name, seconds, {
      place: [[0, UP], [0.5, [0.02, 0.84, 0]], [2, [-0.03, 0.835, -0.01]], [seconds, UP]],
      moves: [[0, STILL], [0.5, [2, 3, 6, 0, 0]], [from + 0.3, first], [from + 2.2, last], [seconds - 0.25, last], [seconds, STILL]],
      rightHand: [[0, LOOSE.rightHand], [0.2, pocket], [0.5, points()], [from, points(0.03)], [from + 0.15, points()], [1.3, points()], [1.8, pocket], [2.2, LOOSE.rightHand]],
    });
  }
}
{
  // It has a motor, and nothing to hold on to: the fingers go under the edge, it doesn't move, and there must be a switch somewhere.
  const seconds = 4;
  const under = (up = 0) => (m) => world(on([m * 0.16, 0.05 + up, GLIDES_FROM.usual - 0.04], [-m * 0.1, -0.2, 1], [0, 0.95, 0.2], [m * 0.8, 0.2, -0.6], 20));
  const LOW = [[0, 0.36, 0.02], [60, 20, -34, 0, 0]];
  const hip = (m) => hand([m * 0.24, 1.07, 0], [-m * 0.6, -0.45, 0.6], [-m * 0.7, 0.2, -0.5], [m, 0.1, -0.7], 20);
  moving("try-garage-door", seconds, {
    place: [[0, UP], [0.7, LOW[0]], [1, [0, 0.375, 0.02]], [1.25, LOW[0]], [1.55, [0, 0.38, 0.01]], [1.95, [0, 0.375, 0.01]], [2.6, UP], [seconds, UP]],
    moves: [[0, STILL], [0.7, LOW[1]], [1, [58, 17, -40, 0, 0]], [1.25, LOW[1]], [1.55, [57, 16, -42, 0, 0]], [1.95, [58, 18, -36, 0, 0]], [2.5, [2, 1, -10, 30, 0]], [2.85, [0, 1, -8, 48, 0]], [3.3, [0, 1, -8, -48, 0]], [3.6, [0, 1, -4, -40, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.4, 0.2, 0.14, 14], [2.6, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.6, -0.2, 0.04, -14], [2.4, ...FEET[1]]),
    ...both([[0, null], [0.1, null], [0.65, under()], [1, under(0.012)], [1.25, under()], [1.55, under(0.012)], [1.95, under()], [2.5, hip], [3.5, hip], [seconds, null]]),
  });
}

// -- Windows -----------------------------------------------------------------

/** Metres to the glass, as in windows.mjs. */
const GLASS = 0.5;
{
  // There is no sill to lean on, and a long way down: a hand on the frame, one foot at the edge, and a look to each side, up and down.
  const seconds = 7;
  const frame = world(on([0.8, 1.32, GLASS - 0.06], [0.1, 1, 0.15], [1, 0, 0.1], [0.4, -1, -0.5], 5));
  const back = hand([-0.26, 1.1, 0.14], [0.2, 0.2, 1], [0, -1, 0.1], [-0.8, -0.6, -0.8], "open");
  moving("look-out-full-window", seconds, {
    place: [[0, UP], [0.9, [0.16, 0.83, 0.1]], [1.6, [0.17, 0.82, 0.17]], [4.6, [0.17, 0.82, 0.17]], [5.4, [0.16, 0.83, 0.08]], [6, [0.12, 0.84, 0.02]], [seconds, UP]],
    moves: [[0, STILL], [0.9, [3, 3, 4, 0, 0]], [1.6, [14, 6, -10, 58, 3]], [2.3, [15, 6, -8, 64, 4]], [2.8, [12, 6, -8, 0, 0]], [3.2, [14, 6, -10, -56, -3]], [3.8, [15, 6, -8, -62, -4]], [4.3, [8, 2, -44, 0, 0]], [4.7, [14, 10, 34, 0, 0]], [5.1, [15, 11, 36, 4, 0]], [5.4, [-4, -4, 8, 0, 0]], [6.2, [0, 2, 0, 10, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.7, 0.28, 0.02], [1.4, 0.28, 0.2], [5.45, 0.26, 0], [seconds - 0.4, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [1, 0.02, 0], [seconds - 0.1, ...FEET[1]]),
    leftHand: [[0, LOOSE.leftHand], [0.2, LOOSE.leftHand], [0.9, frame], [5.7, frame], [6.4, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [4.3, LOOSE.rightHand], [4.7, back], [5.3, back], [6, LOOSE.rightHand]],
  });
}
{
  // In front of the air conditioner: the face goes down to it, the arms go up for the air, and then the collar is fanned.
  const seconds = 7.5;
  const spread = (m) => hand([m * 0.52, 1.5, 0.14], [m * 0.5, 0.75, 0.4], [0, -0.4, 1], [m * 0.8, -0.8, -0.3], "open");
  const collar = (out) => hand([0.07, 1.36, 0.17 + out], [-0.8, 0.4, -0.3], [-0.2, 0, -1], [1, -0.6, 0.2], 60);
  const fans = Array.from({ length: 7 }, (_, i) => [4.4 + i * 0.25, collar(i % 2 === 0 ? 0 : 0.06)]);
  moving("cool-off-at-aircon", seconds, {
    place: [[0, UP], [0.8, [0, 0.81, -0.06]], [2.2, [0.02, 0.8, -0.06]], [3, [-0.02, 0.8, -0.06]], [4.2, [0, 0.83, -0.04]], [6.4, [0.02, 0.83, -0.04]], [seconds, UP]],
    moves: [[0, STILL], [0.8, [20, 12, -14, 0, 0]], [1.4, [22, 13, -16, 22, 6]], [2.2, [22, 13, -16, -22, -6]], [2.8, [18, 8, -26, 0, 0]], [3.4, [4, -4, -34, 0, 0]], [4, [2, -5, -36, 0, 0]], [4.5, [3, 1, -18, 10, 6]], [5.4, [3, 1, -20, -10, -6]], [6.2, [2, 1, -14, 0, 0]], [6.7, [0, 5, 10, 0, 0]], [seconds, STILL]],
    leftFoot: treads(1, FEET[0], [0.6, 0.2, -0.06], [seconds - 0.2, ...FEET[0]]), rightFoot: treads(-1, FEET[1], [0.9, -0.2, -0.06], [seconds - 0.5, ...FEET[1]]),
    leftHand: [[0, LOOSE.leftHand], [2.4, LOOSE.leftHand], [3, spread(1)], [3.9, spread(1)], ...fans, [6.2, collar(0)], [6.8, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [2.5, LOOSE.rightHand], [3.1, spread(-1)], [4, spread(-1)], [4.7, LOOSE.rightHand]],
  });
}
