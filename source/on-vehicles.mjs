// What people do on vehicles besides driving them, in a hurry, angry or in a good mood, and with bikes that lie on the ground. They go on from
// the poses of vehicles.mjs, bikes.mjs, cycling.mjs and turrets.mjs.
import { HURRIES, PATHS, PICKED_UP } from "../src/things.ts";
import { AIMED, under } from "./basics.mjs";
import { underway } from "./arrests.mjs";
import { above, add, animations, keys, make, pointOn, smooth, step, track, travelling, wave, world } from "./rig.mjs";
import { acting, blended, handAt, handOn, LOOSE, moved, treads } from "./together.mjs";
import { FITS } from "./vehicles.mjs";

const NO_GUN = [[0, "side"]];
const MOTORBIKES = ["motorbike", "dirt-bike", "cruiser", "scooter"];
const BIKES = [...MOTORBIKES, "bicycle"];
const value = (...all) => { const at = keys(...all.map(([time, v]) => [time, [v]])); return (time) => at(time)[0]; };
/** Adds degrees to the bones of the back: `ahead`, `turn` and `over` for the trunk, and the same for the head. */
const bent = (pose, [ahead, turn, over], [nod = 0, look = 0, tip = 0] = []) => ({
  ...pose, spine: add(pose.spine, [ahead * 0.5, turn * 0.4, over * 0.5]), chest: add(pose.chest, [ahead * 0.5, turn * 0.6, over * 0.5]),
  neck: add(pose.neck, [nod * 0.4, look * 0.4, tip * 0.4]), head: add(pose.head, [nod * 0.6, look * 0.6, tip * 0.6]),
});
/** Something done on a seat, over what somebody does there anyway. */
const over = (name, rides, seconds, poseAt, more = {}) => {
  const own = animations[rides];
  make(name, { part: "whole", seconds, next: more.repeats ? null : rides, blend: 0.2, gun: NO_GUN, ...more }, (time) => poseAt(time, own.poseAt(time % own.seconds)));
};

// -- In a hurry --------------------------------------------------------------------

/** The same way in or out, with the head between the shoulders and a look over one of them. */
function hurried(name, rate) {
  const { part, seconds, next, travel, turn, gun, poseAt } = animations[name];
  const quick = seconds / rate;
  const ducks = value([0, 0], [quick * 0.2, 1], [quick * 0.75, 1], [quick, 0]);
  const looks = value([0, 0], [quick * 0.12, 1], [quick * 0.3, 1], [quick * 0.45, 0], [quick, 0]);
  const side = name.endsWith("-right") ? 1 : -1;
  make(`${name}-fast`, { part, seconds: quick, next, travel, turn, blend: 0.12, gun: gun.map(([at, holder]) => [at / rate, holder]) }, (time) => {
    const shiver = wave(time * 5) * ducks(time);
    return bent(poseAt(time * rate), [9 * ducks(time) + shiver, 0, 0], [-4 * ducks(time), side * 48 * looks(time) + shiver * 2, 0]);
  });
}
for (const fit of ["car", "vehicle"]) for (const side of ["", "-right"]) for (const name of [`open-${fit}-door`, `close-${fit}-door`, `get-into-${fit}`, `get-out-of-${fit}`]) hurried(`${name}${side}`, HURRIES.car);
for (const bike of BIKES) for (const way of ["on", "off"]) hurried(`get-${way}-${bike}`, HURRIES.bike);
for (const name of ["tank-get-in", "tank-get-out"]) hurried(name, HURRIES.tank);

// -- Out into a fight ------------------------------------------------------------------

/** Out as fast as it goes, and from the last foot on the ground on it is behind the sights: low beside the door, a look along both sides, and up. It ends on its feet with the gun up. */
const FIGHTS = { rate: 1.8, seconds: 2.3 };
for (const fit of ["car", "vehicle"]) for (const [side, m] of [["", 1], ["-right", -1]]) {
  const name = `get-out-of-${fit}${side}`;
  const { seconds: slow, travel } = animations[name];
  const out = slow / FIGHTS.rate;
  const { seconds } = FIGHTS;
  const [turns, takesUp] = [smooth(out - 0.32, out + 0.12), smooth(out - 0.45, out)];
  // Hips, how far it looks outwards, and how it leans.
  const place = keys([0, [0, 0.66, 0.02]], [out + 0.1, [0, 0.62, 0.04]], [out + 0.6, [m * 0.02, 0.62, 0.05]], [seconds, [0, 0.8, 0]]);
  const looks = keys([out, [0]], [out + 0.3, [m * 26]], [out + 0.55, [m * 26]], [out + 0.85, [-m * 6]], [seconds, [0]]);
  const feet = {
    leftFoot: track([0, { ...step(0.13, -0.05, 0, 0, 6), knee: [0.2, 0, 1] }], [out - 0.12, { ...step(0.13, -0.05, 0, 0, 6), knee: [0.2, 0, 1] }], [out + 0.05, { ...step(0.16, 0.12, 0.07, 0, 8), knee: [0.2, 0, 1] }], [out + 0.2, { ...step(0.17, 0.24, 0, 0, 10), knee: [0.2, 0, 1] }], [seconds - 0.35, { ...step(0.17, 0.24, 0, 0, 10), knee: [0.2, 0, 1] }], [seconds - 0.2, { ...step(0.15, 0.09, 0.05, 0, 8), knee: [0.2, 0, 1] }], [seconds - 0.05, { ...step(0.13, -0.05, 0, 0, 6), knee: [0.2, 0, 1] }]),
    rightFoot: () => ({ ...step(-0.13, -0.05, 0, 0, -10), knee: [-0.25, 0, 1] }),
  };
  make(`${name}-fighting`, { part: "whole", seconds, next: "idle", travel, blend: 0.1, gun: [[0, "side"], [out - 0.45, "right"]] }, travelling(seconds, travel, (time) => {
    const ends = [travel[0], 0, travel[1]];
    const [look] = looks(time);
    const aims = { place: above(place(time)), hips: [12, look * 0.2, 0], spine: [9, look * 0.3, 0], chest: [7, look * 0.5, 0], neck: [-8, 0, 0], head: [-12, 0, m * 3], leftFoot: feet.leftFoot(time), rightFoot: feet.rightFoot(time) };
    /** Level, wherever the chest leans. */
    const sights = { ...AIMED, ...world({ at: pointOn(aims, "chest", AIMED.at), along: [Math.sin((look * Math.PI) / 180), wave(time * 2.5) * 0.004, Math.cos((look * Math.PI) / 180)] }) };
    const left = world(under(sights));
    if (time > out + 0.12) return moved({ ...aims, gun: sights, leftHand: left }, ends);
    const leaves = bent(underway(name, Math.min(slow, time * FIGHTS.rate)), [10 * smooth(0, 0.25)(time), 0, 0], [-6, -m * 20 * smooth(0, 0.2)(time), 0]);
    const pose = blended(leaves, moved({ ...aims, leftHand: left, rightHand: LOOSE.rightHand }, ends), turns(time));
    if (time < out - 0.45) return pose;
    // Up from the side of the leg.
    const low = { at: pointOn(pose, "chest", [-0.24, 1.1, 0.14]), along: [0.1, -0.8, 0.6], up: [0, 1, 0], elbow: [-0.8, -0.8, -0.6] };
    const { rightHand, ...rest } = pose;
    return { ...rest, gun: world(track([0, low], [1, { ...moved({ place: ends, gun: sights }, ends).gun, up: [0, 1, 0] }])(takesUp(time))) };
  }));
}

// -- The key -----------------------------------------------------------------------

for (const [seat, rides] of [["car", "drive-car"], ["vehicle", "drive"]]) {
  const { wheel, hips } = FITS[seat];
  /** The lock is right of the wheel, and the dashboard above it. Places are around the seat. */
  const key = (turned) => world({ at: [-0.17, wheel.height - 0.13, wheel.z - 0.04], fingers: [0.15, 0.1, 1], palm: [0.9 - turned * 0.7, -0.4 - turned * 0.5, 0], elbow: [-1, -0.8 + turned * 0.5, -0.2], fist: "pinch" });
  const gear = world({ at: [-0.3, hips + 0.13, 0.3], fingers: [0.1, -0.3, 1], palm: [0.2, -1, 0], elbow: [-1, -0.2, -0.6], fist: 50 });
  const onDash = (up) => world({ at: [-0.27, wheel.height + 0.04 + up, wheel.z - 0.02 - up * 0.35], fingers: [0.2, 0.15 + up, 1], palm: [0.4, -1, 0.1], elbow: [-1, 0.3 + up, -0.5], fist: "fist" });
  const lap = (m) => ({ at: [m * 0.38, 1.18, 0.3], fingers: [m * 0.3, 0.4, 0.8], palm: [-m * 0.2, 1, 0], elbow: [m, -0.8, -0.3], fist: "open" });
  /** The engine turns over between two times: the car shakes, and the foot pumps. */
  const cranks = (time, all) => Math.max(0, ...all.map(([from, to]) => smooth(from, from + 0.08)(time) * (1 - smooth(to - 0.08, to)(time))));
  const does = (name, seconds, turns, moves, hands, left = null) => {
    const goes = keys(...moves);
    over(`${name}-${seat}`, rides, seconds, (time, pose) => {
      const [ahead, turn, tip, nod, look] = goes(time);
      const t = cranks(time, turns);
      const shakes = bent({ ...pose, place: add(pose.place, [wave(time * 11) * 0.003 * t, wave(time * 9) * 0.005 * t, 0]) }, [ahead + wave(time * 9) * 0.8 * t, turn, tip], [nod, look, 0]);
      shakes.rightFoot = { ...pose.rightFoot, turn: [pose.rightFoot.turn[0] + (0.5 + 0.5 * wave(time * 2.2)) * 16 * t, pose.rightFoot.turn[1]] };
      shakes.rightHand = handAt(shakes, time, ...hands(pose.rightHand, t));
      if (left) shakes.leftHand = handAt(shakes, time, ...left(pose.leftHand));
      return shakes;
    });
  };
  // A look down at the lock, one turn at 0.75 seconds, and it runs at 1.3. The hand goes on to the gears, and the eyes to the road.
  does("start-engine", 2.6, [[0.75, 1.3]], [[0, [0, 0, 0, 0, 0]], [0.4, [9, -6, 3, 20, -20]], [1.25, [9, -6, 3, 18, -18]], [1.45, [2, -4, 0, -4, 0]], [1.7, [3, -6, 2, 8, -16]], [2.1, [0, 0, 0, 0, 14]], [2.6, [0, 0, 0, 0, 0]]],
    (rest, t) => [[0, rest], [0.5, key(0)], [0.7, key(0)], [0.8, key(1)], [1.25, key(1)], [1.4, key(0)], [1.7, gear], [2, { ...gear, at: add(gear.at, [0, -0.02, -0.07]) }], [2.5, rest]]);
  // Three turns, each longer and with more weight on the pedal. Then it falls back into the seat, throws the hands up, and shakes its head.
  does("start-engine-fail", 5, [[0.65, 1.15], [1.5, 2.1], [2.45, 3.25]],
    [[0, [0, 0, 0, 0, 0]], [0.4, [9, -6, 3, 20, -20]], [1.15, [9, -6, 3, 18, -18]], [1.35, [3, -2, 0, 0, 4]], [1.55, [13, -7, 4, 16, -16]], [2.1, [14, -7, 4, 14, -14]], [2.3, [4, 0, 0, -4, 0]], [2.5, [18, -8, 4, 8, -10]], [3.25, [20, -8, 4, 4, -8]], [3.55, [-8, 0, 0, -20, 0]], [3.85, [-7, 0, 0, -18, 16]], [4.1, [-6, 0, 0, -6, -16]], [4.35, [-3, 0, 0, 6, 12]], [5, [0, 0, 0, 0, 0]]],
    (rest) => [[0, rest], [0.5, key(0)], [0.6, key(0)], [0.7, key(1)], [1.1, key(1)], [1.25, key(0)], [1.45, key(0)], [1.55, key(1)], [2.05, key(1)], [2.2, key(0)], [2.4, key(0)], [2.5, key(1)], [3.2, key(1)], [3.4, key(0)], [3.65, lap(-1)], [4.2, lap(-1)], [4.8, rest]],
    (rest) => [[0, rest], [3.4, rest], [3.65, lap(1)], [4.2, lap(1)], [4.8, rest]]);
  // Two turns, and the fist comes down on the dashboard at 2.45, 2.8 and 3.15 seconds. The forehead goes to the wheel for a moment.
  const hits = [2.45, 2.8, 3.15];
  does("start-engine-hit-dash", 5.4, [[0.65, 1.2], [1.5, 2.1]],
    [[0, [0, 0, 0, 0, 0]], [0.4, [9, -6, 3, 20, -20]], [1.2, [9, -6, 3, 18, -18]], [1.35, [3, -2, 0, 0, 4]], [1.55, [14, -7, 4, 14, -14]], [2.1, [15, -7, 4, 12, -12]], ...hits.flatMap((hit) => [[hit - 0.14, [-2, -10, 3, -8, -8]], [hit, [15, 8, -2, 14, -8]]]), [3.4, [4, 0, 0, 0, 0]], [3.8, [26, 0, 0, 34, 0]], [4.5, [26, 0, 0, 36, 0]], [5.4, [0, 0, 0, 0, 0]]],
    (rest) => [[0, rest], [0.5, key(0)], [0.6, key(0)], [0.7, key(1)], [1.15, key(1)], [1.3, key(0)], [1.45, key(0)], [1.55, key(1)], [2.05, key(1)], [2.15, key(0)], ...hits.flatMap((hit) => [[hit - 0.13, onDash(0.24)], [hit, onDash(0)], [hit + 0.05, onDash(0)]]), [3.6, rest], [5.4, rest]]);
}

// -- Angry, or in a good mood --------------------------------------------------------

/** How far up the left arm gets, and to the side. A car has a roof and a window. */
const ARMS = { car: { fist: [0.5, 1.5, 0.22], pumps: [0.3, 1.5, 0.3] }, bike: { fist: [0.42, 1.76, 0.12], pumps: [0.36, 1.78, 0.14] } };
for (const [seat, rides, { fist, pumps }] of [["car", "drive-car", ARMS.car], ["vehicle", "drive", ARMS.car], ...BIKES.map((bike) => [bike, `ride-${bike}`, ARMS.bike])]) {
  {
    // A look over there, the fist goes up, shakes, and points once more before the hand goes back.
    const seconds = 2.5;
    const up = value([0, 0], [0.12, 0], [0.42, 1], [2.05, 1], [2.4, 0], [seconds, 0]);
    const turns = value([0, 0], [0.3, 1], [1.95, 1], [2.35, 0], [seconds, 0]);
    const shakes = value([0.4, 0], [0.55, 1], [1.5, 1], [1.65, 0]);
    const jab = value([1.6, 0], [1.75, 1], [1.95, 0.6], [2.2, 0]);
    over(`shake-fist-${seat}`, rides, seconds, (time, pose) => {
      const beat = wave(time * 3.4) * shakes(time);
      const t = turns(time);
      const angry = bent(pose, [2 * t + beat * 1.5, 14 * t, -3 * t], [4 * t + beat * 3, 34 * t, 0]);
      const hand = { at: add(fist, [beat * 0.02, beat * 0.075 - jab(time) * 0.06, jab(time) * 0.14]), fingers: [-0.1, 0.9 - jab(time) * 0.5, 0.25 + jab(time)], palm: [-0.7, 0.1, 0.5], elbow: [0.9, -0.8, -0.2], fist: 75 };
      return { ...angry, leftHand: up(time) === 0 ? pose.leftHand : handAt(angry, up(time), [0, pose.leftHand], [1, hand]) };
    });
  }
  {
    // Two beats a second: the head on each, the shoulders on every other one. The left hand pumps, and later both are back.
    const seconds = 6;
    const on = value([0, 0], [0.5, 1], [5.5, 1], [seconds, 0]);
    const arm = value([0, 0], [0.9, 0], [1.3, 1], [4.4, 1], [4.8, 0], [seconds, 0]);
    over(`dance-${seat}`, rides, seconds, (time, pose) => {
      const t = on(time);
      const [beat, sway] = [Math.abs(wave(time)) * t, wave(time / 2) * t];
      const dances = bent({ ...pose, place: add(pose.place, [sway * 0.015, -beat * 0.012, 0]) }, [3 * beat, sway * 9, sway * 8], [13 * beat - 5 * t, sway * 8, -sway * 9]);
      const hand = { at: add(pumps, [sway * 0.05, beat * 0.09 - 0.04, 0]), fingers: [-0.15, 1, 0.1], palm: [-0.4, 0, 1], elbow: [1, -0.7, -0.1], fist: 40 };
      return { ...dances, leftHand: arm(time) === 0 ? pose.leftHand : handAt(dances, arm(time), [0, pose.leftHand], [1, hand]) };
    });
  }
}

// -- On bikes ----------------------------------------------------------------------

for (const bike of BIKES) {
  for (const [side, m] of [["left", 1], ["right", -1]]) {
    // The knee comes up, the sole goes out to the side, and the body leans the other way.
    const seconds = 1.15;
    const name = `${side}Foot`;
    const leans = value([0, 0], [0.3, 0.5], [0.45, 1], [0.6, 1], [0.95, 0], [seconds, 0]);
    const looks = value([0, 0], [0.18, 1], [0.7, 1], [1, 0], [seconds, 0]);
    over(`kick-${side}-${bike}`, `ride-${bike}`, seconds, (time, pose) => {
      const rest = { toes: 0, ...pose[name] };
      const cocked = { at: [m * 0.3, 0.78, 0.02], turn: [-4, m * 40], knee: [m * 0.9, 0.7, 0.8], toes: 0 };
      const out = { at: [m * 0.94, 0.72, 0.02], turn: [-10, m * 62], knee: [m * 0.5, 0.9, 0.5], toes: 0 };
      const { toes: [toes], ...foot } = track(...[[0, rest], [0.08, rest], [0.3, cocked], [0.42, out], [0.52, out], [0.75, cocked], [1.02, rest], [seconds, rest]].map(([at, it]) => [at, { ...it, knee: it.knee ?? [0, 0, 1], turn: [it.turn[0], it.turn[1] ?? 0], toes: [it.toes ?? 0] }]))(time);
      const t = leans(time);
      return { ...bent({ ...pose, place: add(pose.place, [-m * 0.05 * t, 0.02 * t, 0]), hips: add(pose.hips, [0, m * 8 * t, m * 8 * t]) }, [0, m * 6 * t, m * 10 * t], [2, m * 42 * looks(time), -m * 6 * t]), [name]: { ...foot, toes } };
    });
  }
  // Up from the seat with bent knees and elbows, looking for the ground.
  const seconds = 1.6;
  over(`in-air-${bike}`, `ride-${bike}`, seconds, (time, pose) => {
    const [floats, shakes] = [wave(time / seconds), wave((2 * time) / seconds)];
    const still = animations[`ride-${bike}`].poseAt(0);
    return bent({ ...pose, ...still, place: add(still.place, [floats * 0.012, 0.13 + shakes * 0.015, -0.08]) }, [12 + shakes * 1.5, 0, floats * 2], [10 + shakes * 2, floats * 5, 0]);
  }, { repeats: true, blend: 0.22 });
}

// -- Beside a bike -------------------------------------------------------------------

const STANDS = [0, 0.84, 0];
const hand = (m, x, y, z, more = {}) => ({ at: [m * x, y, z], fingers: [m * 0.3, 0.2, 1], palm: [-m * 0.3, -1, 0.2], elbow: [m, -0.3, -0.5], fist: 35, ...more });
{
  // Looks it over, winds up with a step back, and puts the sole against the seat. It stands ahead, seen from its side.
  const seconds = 2.1;
  const sole = (z, y, pitch) => ({ at: [-0.08, y, z], turn: [pitch, -10], knee: [-0.3, 0.6, 1], toes: 0 });
  make("kick-over-bike", { part: "whole", seconds, next: "idle", gun: [[0, "side"], [seconds - 0.25, "right"]] }, acting({
    place: [[0, STANDS], [0.4, [0.02, 0.81, -0.1]], [0.72, [0.05, 0.85, -0.02]], [0.95, [0.05, 0.86, 0.06]], [1.2, [0.04, 0.83, 0.08]], [1.55, [0.01, 0.82, 0.04]], [seconds, STANDS]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.4, [8, 6, 8, 0, 0]], [0.72, [-10, 8, 14, 0, 4]], [0.95, [-20, 10, 18, 0, 6]], [1.2, [-4, 6, 12, 0, 2]], [1.5, [6, 4, 18, 0, 0]], [seconds, [0, 1, 0, 0, 0]]],
    leftFoot: treads(1, [0.13, -0.05]),
    rightFoot: [[0, step(-0.13, -0.05, 0, 0, -6)], [0.12, step(-0.13, -0.05, 0, 0, -6)], [0.32, step(-0.15, -0.32, 0, 12, -12)], [0.42, step(-0.15, -0.32, 0, 12, -12)], [0.72, sole(0.22, 0.72, -10)], [0.9, sole(0.66, 0.78, -14)], [1.02, sole(0.72, 0.76, -14)], [1.25, sole(0.3, 0.5, 0)], [1.5, step(-0.14, 0.12, 0, 0, -8)], [1.7, step(-0.14, 0.12, 0, 0, -8)], [1.95, step(-0.13, -0.05, 0, 0, -6)]],
    leftHand: [[0, LOOSE.leftHand], [0.45, hand(1, 0.42, 1.15, 0.12)], [0.95, hand(1, 0.52, 1.25, 0.1)], [1.5, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, hand(-1, 0.4, 1.1, 0.1)], [0.95, hand(-1, 0.55, 1.2, -0.15)], [1.5, LOOSE.rightHand]],
  }));
}
for (const [side, m] of [["left", 1], ["right", -1]]) {
  // Whoever picks it up stands where its seat is, and looks at its wheels. So its front is to their left when it lies on its left side.
  const name = `pick-up-bike-${side}`;
  const path = PATHS[name].motorbike;
  const seconds = 2.9;
  const travel = [0, PICKED_UP.from - 0.55];
  // On the middle of the bar, and under the seat. Both as seen from the bike.
  const bar = { at: [m * 0.07, 1.08, 0.3], fingers: [-m * 0.9, 0.1, 0.3], palm: [-m * 0.1, -1, 0], elbow: [m, -0.6, -0.4], fist: 60 };
  const rear = { at: [m * 0.12, 0.8, -0.3], fingers: [-m, -0.1, 0.1], palm: [0, 1, 0], elbow: [m, -0.6, -0.4], fist: 45 };
  const [barHand, rearHand] = m > 0 ? ["leftHand", "rightHand"] : ["rightHand", "leftHand"];
  const holds = (own, there) => [[0, LOOSE[own]], [0.35, LOOSE[own]], [0.75, handOn(path, there)], [2.35, handOn(path, there)], [seconds, LOOSE[own]]];
  make(name, { part: "whole", seconds, travel, next: "idle", gun: [[0, "side"], [seconds - 0.2, "right"]] }, travelling(seconds, travel, acting({
    place: [[0, STANDS], [0.35, [0, 0.72, 0.02]], [0.75, [0, 0.47, 0.02]], [1, [0, 0.46, 0]], [1.4, [0, 0.6, 0.12]], [1.8, [0, 0.76, 0.48]], [2.2, [0, 0.82, 0.72]], [seconds, [0, 0.84, travel[1]]]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.35, [22, 9, 4, 0, 0]], [0.75, [38, 13, -8, 0, 0]], [1, [36, 11, -12, 0, 0]], [1.4, [30, 8, -10, 0, 0]], [1.8, [20, 6, -4, 0, 0]], [2.2, [8, 4, 6, 0, 0]], [seconds, [0, 1, 0, 0, 0]]],
    leftFoot: treads(1, [0.15, -0.02], [1.7, 0.14, 0.55], [2.45, 0.13, travel[1] - 0.05]), rightFoot: treads(-1, [-0.15, -0.1], [1.42, -0.15, 0.26], [2, -0.13, travel[1] - 0.05]),
    [barHand]: holds(barHand, bar), [rearHand]: holds(rearHand, rear),
  })));
}

// -- On the hatch --------------------------------------------------------------------

{
  // Lets go of the gun, ducks with both hands over the ears, and comes up again after the shot at 0.95 seconds.
  const seconds = 2.3;
  const ears = value([0, 0], [0.4, 1], [1.5, 1], [2.1, 0], [seconds, 0]);
  const jolt = value([0.93, 0], [1.02, 1], [1.35, 0]);
  over("brace-for-cannon", "man-turret", seconds, (time, pose) => {
    const [t, hit] = [ears(time), jolt(time)];
    const ducks = bent({ ...pose, place: add(pose.place, [0, -0.17 * t - 0.03 * hit, -0.03 * t]) }, [16 * t + 10 * hit, 0, 0], [22 * t + 10 * hit, 0, 0]);
    const ear = (m) => ({ at: [m * 0.125, 1.6, -0.0], fingers: [-m * 0.1, 0.75, -0.6], palm: [-m, 0, 0], elbow: [m * 1, -0.1, 0.5], fist: 12 });
    if (t === 0) return ducks;
    return { ...ducks, leftHand: handAt(ducks, t, [0, pose.leftHand], [1, ear(1)]), rightHand: handAt(ducks, t, [0, pose.rightHand], [1, ear(-1)]) };
  }, { next: "man-turret" });
}
