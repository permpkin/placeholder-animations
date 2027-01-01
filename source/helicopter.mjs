// In the transport helicopter: its pilots, the crew at its doors and guns, and those who leave it on a rope or on foot.
// The places are in src/helicopter.ts. Everybody is as high as the floor of the cabin until they leave it.
import { CHIEFS, FLOOR, GUNNERS, GUNS, ON_ROPE, ROPES, SEAT, TROOPS } from "../src/helicopter.ts";
import { CROUCHED, gripped, READY, under } from "./basics.mjs";
import { KNEE, KNEELS, stands } from "./moments.mjs";
import { above, add, ANKLE, keys, make, mirrored, step, travelling, wave, world } from "./rig.mjs";
import { acting, gunUntil, LOOSE, treads, trunk } from "./together.mjs";

const NO_GUN = [[0, "side"]];
const SIDES = [["left", 1], ["right", -1]];
const hand = (at, fingers, palm, elbow, fist) => world({ at, fingers, palm, elbow, fist });
const foot = (m, [x, y, z], [pitch, yaw], [kx, ky, kz]) => ({ at: [m * x, y, z], turn: [pitch, m * yaw], knee: [m * kx, ky, kz], toes: 0 });

// -- In a seat ---------------------------------------------------------------

/** Metres from the floor to the hips of somebody in a seat. */
const HIPS = SEAT + 0.11;
/** Upright with the feet ahead. `looks` is where the head is turned to the left, how far it nods, and how far the body leans over to the right. */
const inSeat = (time, [look, nod, side = 0]) => ({
  ...trunk([-6, 6, nod, look, side]), place: above([-side * 0.005, HIPS + wave(time / 4) * 0.003, -0.02]),
  leftFoot: foot(1, [0.13, ANKLE + 0.03, 0.5], [-14, 6], [0.15, 1, 0.5]), rightFoot: foot(-1, [0.13, ANKLE + 0.03, 0.5], [-14, 6], [0.15, 1, 0.5]),
});
/** The lever at the left of the seat and the stick between the knees. */
const flies = (time) => {
  const works = wave(time / 2.3) * 0.012;
  return {
    leftHand: hand([0.27, HIPS + 0.04 + works, 0.2], [0, -0.3, 1], [-0.4, -0.9, 0], [1, -0.2, -0.6], 55),
    rightHand: hand([-0.05 + works, HIPS + 0.2, 0.3 + wave(time / 3.1) * 0.01], [0.5, 0.1, 0.8], [0.8, -0.1, -0.4], [-1, -0.7, -0.2], 60),
  };
};
const onThighs = {
  leftHand: hand([0.15, HIPS + 0.13, 0.2], [0, -0.15, 1], [0, -1, 0], [1, -0.6, -0.5], 8), rightHand: hand([-0.15, HIPS + 0.13, 0.2], [0, -0.15, 1], [0, -1, 0], [-1, -0.6, -0.5], 8),
};
const WATCHES = keys([0, [0, 2]], [2, [0, 2]], [2.6, [-12, 8]], [3.8, [-12, 8]], [4.4, [8, 0]], [5.6, [8, 0]], [6.4, [0, 2]], [8, [0, 2]]);
/** Over both shoulders, and up through the roof windows on the way. */
const AROUND = keys([0, [0, 2]], [0.5, [0, 2]], [1.1, [48, -6]], [1.9, [52, -4]], [2.6, [-10, -12]], [3.2, [-55, -4]], [4, [-50, -2]], [4.6, [0, 2]], [5, [0, 2]]);
/** Leans to the window at the right and looks down. */
const OUT = keys([0, [0, 2, 0]], [0.4, [0, 2, 0]], [1, [-68, 22, 14]], [2.2, [-74, 30, 16]], [3.4, [-70, 24, 14]], [4.1, [0, 2, 0]], [4.6, [0, 2, 0]]);
const pilot = (looks) => (time) => ({ ...inSeat(time, looks(time)), ...flies(time) });
/** The other seat is at the left, so its window is too. */
const copilot = (looks) => (time) => mirrored({ ...inSeat(time, looks(time)), ...onThighs });
for (const [name, seated] of [["helicopter-pilot", pilot], ["helicopter-copilot", copilot]]) {
  make(name, { part: "whole", seconds: 8, repeats: true, blend: 0.35, gun: NO_GUN }, seated(WATCHES));
  make(`${name}-look-around`, { part: "whole", seconds: 5, next: name, blend: 0.3, gun: NO_GUN }, seated(AROUND));
  make(`${name}-look-out`, { part: "whole", seconds: 4.6, next: name, blend: 0.3, gun: NO_GUN }, seated(OUT));
}

{
  // Behind a gun in a window: both hands on its grips, which are this far ahead of the seat and above the floor.
  const GRIPS = [0, GUNS.left[1] - FLOOR + 0.02, GUNS.left[0] - GUNNERS.left.at[0] - 0.34];
  const grip = (m, back = 0) => hand([m * 0.09, GRIPS[1], GRIPS[2] - back], [-m * 0.2, 0.9, 0.3], [0, -0.3, 1], [m, -0.9, -0.3], 62);
  const behind = (time, lean, back = 0) => {
    const [look, nod] = keys([0, [0, 6]], [1.5, [0, 6]], [2.1, [22, 10]], [3.2, [22, 10]], [3.9, [-20, 8]], [5, [-20, 8]], [6, [0, 6]])(time);
    return { ...inSeat(time, [look * (1 - lean), nod + lean * 6]), ...trunk([6 + lean * 8, 8 + lean * 4, nod + lean * 6, look * (1 - lean), 0]), place: above([0, HIPS, 0.02 + lean * 0.03 - back]), leftHand: grip(1, back), rightHand: grip(-1, back) };
  };
  make("man-door-gun", { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => behind(time, 0));
  // Two bursts, and a look over the gun after each, as `fire-turret`.
  const seconds = 3.2;
  const aims = keys([0, [0.2]], [0.2, [1]], [1.15, [1]], [1.4, [0]], [1.6, [0.1]], [1.8, [1]], [2.6, [1]], [2.85, [0]], [seconds, [0.2]]);
  const isFiring = (time) => (time > 0.22 && time < 1.12) || (time > 1.82 && time < 2.58);
  make("fire-door-gun", { part: "whole", seconds, repeats: true, blend: 0.15, gun: NO_GUN }, (time) => behind(0, aims(time)[0], isFiring(time) ? ((wave(time * 9) + 1) / 2) * 0.014 : 0));
}

// -- On the floor of the cabin -------------------------------------------------

/** Metres from the floor to the hips of somebody who sits on it. */
const SITS = 0.13;
const KNEES_UP = { leftFoot: foot(1, [0.14, ANKLE, 0.44], [0, 6], [0.12, 1, 0.3]), rightFoot: foot(-1, [0.14, ANKLE, 0.44], [0, 6], [0.12, 1, 0.3]) };
const aroundKnee = (m) => hand([m * 0.17, 0.46, 0.34], [-m * 0.5, -0.5, 0.6], [-m * 0.8, -0.2, -0.4], [m, -0.6, -0.2], 35);
/** With the knees up and the hands around them, looking out. */
const RIDES = (time) => {
  const [look, nod] = keys([0, [0, -8]], [1.6, [0, -8]], [2.3, [26, -4]], [3.6, [26, -4]], [4.3, [-18, 6]], [5.4, [-18, 6]], [6.2, [0, -8]], [7, [0, -8]])(time);
  return { ...trunk([14, 12, nod, look, 0]), place: above([0, SITS + wave(time / 3.5) * 0.004, 0]), ...KNEES_UP, leftHand: aroundKnee(1), rightHand: aroundKnee(-1) };
};
make("helicopter-ride", { part: "whole", seconds: 7, repeats: true, blend: 0.35, gun: NO_GUN }, RIDES);

/** On one knee, bent a little under the roof. */
const KNEELING = [14, 10, -14, 0, 0];
make("helicopter-crew", { part: "whole", seconds: 7, repeats: true, blend: 0.35, gun: NO_GUN }, (time) => {
  const [look, nod] = keys([0, [0, 0]], [1.4, [0, 0]], [2, [-34, 8]], [3.3, [-34, 8]], [4, [30, 4]], [5.2, [30, 4]], [6, [0, 0]], [7, [0, 0]])(time);
  return { ...trunk([KNEELING[0], KNEELING[1], KNEELING[2] + nod, look, 0]), place: above(add(KNEELS, [0, wave(time / 3.5) * 0.004, 0])), ...KNEE, ...LOOSE };
});

// -- The rope ------------------------------------------------------------------

/** From the floor up to where a rope hangs from, and where it is for whoever kneels at the door on the left: ahead and to the left. */
const TOP = ROPES.left[1] - FLOOR;
const NEAR = [CHIEFS.left.at[2] - ROPES.left[2], ROPES.left[0] - CHIEFS.left.at[0]];
for (const [side, m] of SIDES) {
  const rope = (y, off = 0) => [m * (NEAR[0] - off), y, NEAR[1] - off];
  /** The hand on the side of the rope holds it, the other one is on the thigh. */
  const holds = (y, fist = 60) => hand(rope(y, 0.02), [-m * 0.3, 0.8, 0.5], [-m * 0.8, 0, 0.5], [m * 0.6, -0.8, -0.2], fist);
  const rests = hand([-m * 0.2, 0.56, 0.16], [m * 0.2, -0.3, 1], [0, -1, 0], [-m, -0.6, -0.4], 12);
  const [near, far] = m > 0 ? ["leftHand", "rightHand"] : ["rightHand", "leftHand"];
  const LEANS = [m * 0.1, 0.46, 0.12];
  /** Leans out with the rope in one hand, looks down along it, and back into the cabin now and then. */
  const holding = (time) => {
    const [look, nod, sway] = keys([0, [m * 22, 34, 0]], [1.6, [m * 24, 38, 1]], [2.2, [-m * 40, 4, 0]], [2.9, [-m * 40, 4, 0]], [3.5, [m * 22, 34, -1]], [4, [m * 22, 34, 0]])(time);
    return { ...trunk([28, 12, nod, look, 0]), place: above(LEANS), ...KNEE, [near]: holds(1.02 + sway * 0.01), [far]: rests };
  };
  make(`helicopter-hold-rope-${side}`, { part: "whole", seconds: 4, repeats: true, blend: 0.3, gun: NO_GUN }, holding);
  {
    // Takes the coil from the floor beside the door with both hands, throws it out at 1.75 seconds, and has the rope in one hand at 2.3.
    const seconds = 2.8;
    const coil = (y, z, off, fist) => (n) => hand([m * 0.3 + n * 0.1, y, z], [0, -0.4, 0.9], [-n * 0.9, -0.3, 0], [n, -0.5, -0.5], fist);
    const [down, up, out] = [coil(0.2, 0.42, 0, 50), coil(0.74, 0.3, 0, 50), coil(0.96, 0.62, 0, 0)];
    const end = holding(0);
    const poseAt = acting({
      place: [[0, KNEELS], [0.55, [m * 0.06, 0.45, 0.06]], [1.35, [m * 0.04, 0.479, 0]], [1.75, LEANS], [seconds, LEANS]],
      moves: [[0, KNEELING], [0.55, [34, 16, 14, m * 22, 0]], [1, [34, 16, 14, m * 22, 0]], [1.4, [10, 8, -8, m * 14, 0]], [1.75, [26, 10, 4, m * 18, 0]], [2.3, [28, 12, 30, m * 22, 0]], [seconds, [28, 12, 34, m * 22, 0]]],
      leftFoot: [[0, KNEE.leftFoot]], rightFoot: [[0, KNEE.rightFoot]],
      leftHand: [[0, LOOSE.leftHand], [0.55, down(1)], [1, down(1)], [1.4, up(1)], [1.75, out(1)], [2.3, end.leftHand], [seconds, end.leftHand]],
      rightHand: [[0, LOOSE.rightHand], [0.55, down(-1)], [1, down(-1)], [1.4, up(-1)], [1.75, out(-1)], [2.3, end.rightHand], [seconds, end.rightHand]],
    });
    make(`helicopter-drop-rope-${side}`, { part: "whole", seconds, next: `helicopter-hold-rope-${side}`, blend: 0.25, gun: NO_GUN }, poseAt);
  }
  {
    // Hand over hand, six times, and the last of it is laid down beside the door.
    const [seconds, pulls, from] = [4.8, 6, 0.3];
    const each = (seconds - 1.1) / pulls;
    const high = (n) => hand(rope(1.08, 0.04), [-n * 0.3, 0.8, 0.5], [-n * 0.8, 0, 0.5], [n * 0.6, -0.8, -0.2], 60);
    const low = (n) => hand([m * 0.2 + n * 0.05, 0.66, 0.22], [-n * 0.3, 0.6, 0.7], [-n * 0.8, 0, 0.5], [n, -0.6, -0.4], 60);
    const turns = (n, shift) => [[0, n === m ? holds(1.02) : rests], ...Array.from({ length: pulls }, (_, i) => [[from + (i + shift) * each, high(n)], [from + (i + shift + 0.5) * each, low(n)]]).flat(), [seconds - 0.35, low(n)], [seconds, n > 0 ? LOOSE.leftHand : LOOSE.rightHand]];
    const poseAt = acting({
      place: [[0, LEANS], [seconds - 0.8, [m * 0.08, 0.47, 0.08]], [seconds, KNEELS]],
      moves: (time) => {
        const [pull] = keys([0, [0]], [from, [0]], [seconds - 0.8, [1]], [seconds, [0]])(time);
        const heave = pull > 0 && pull < 1 ? wave((time - from) / each) : 0;
        return time > seconds - 0.8 ? keys([seconds - 0.8, [24, 12, 22, m * 20, 0]], [seconds, KNEELING])(time) : [24 + heave * 4, 12, 24 - heave * 4, m * (20 + heave * 4), 0];
      },
      leftFoot: [[0, KNEE.leftFoot]], rightFoot: [[0, KNEE.rightFoot]], leftHand: turns(1, m > 0 ? 0 : 0.5), rightHand: turns(-1, m > 0 ? 0.5 : 0),
    });
    make(`helicopter-pull-rope-${side}`, { part: "whole", seconds, next: "helicopter-crew", blend: 0.25, gun: NO_GUN }, poseAt);
  }
}

/** On a rope, as `slide-rope` in crossing.mjs begins. */
const SLIDES = {
  place: [0, 0.88, -0.02], moves: [4, 4, 22, 12, 0],
  leftFoot: { at: [0.045, 0.2, 0.2], turn: [30, -8], knee: [0.8, 0, 0.8], toes: 0 }, rightFoot: { at: [-0.045, 0.16, 0.2], turn: [34, 8], knee: [-0.8, 0, 0.8], toes: 0 },
  leftHand: hand([0.035, ON_ROPE.hands, 0.23], [-0.4, 0.3, 0.8], [-0.9, 0, -0.2], [0.8, -0.8, 0.2], 60), rightHand: hand([-0.035, 1.52, 0.23], [0.4, 0.3, 0.8], [0.9, 0, -0.2], [-0.8, -0.8, 0.2], 60),
};
const shifted = (thing, by) => ({ ...thing, at: add(thing.at, by) });
{
  // From the floor behind the door: the legs go out over the edge, both hands take the rope at 1.1 seconds, and the body swings out to it.
  // The hands end up just below where the rope hangs from.
  const seconds = 2.4;
  const out = ROPES.left[0] - TROOPS.left[0].at[0];
  const travel = [0, out - ON_ROPE.ahead, TOP - 0.1 - ON_ROPE.hands];
  const by = [0, travel[2], travel[1]];
  const hangs = (m, y, z) => ({ at: [m * 0.12, y, z], turn: [34, m * 4], knee: [m * 0.15, 0.3, 1], toes: 0 });
  const takes = (m, y) => hand([m * 0.035, y, out + 0.03], [-m * 0.4, 0.3, 0.8], [-m * 0.9, 0, -0.2], [m * 0.8, -0.8, 0.2], 60);
  const poseAt = acting({
    place: [[0, [0, SITS, 0]], [0.6, [0, SITS + 0.02, 0.24]], [1.1, [0, SITS + 0.04, 0.4]], [1.6, [0, 0.3, 0.56]], [2, add(SLIDES.place, by)], [seconds, add(SLIDES.place, by)]],
    moves: [[0, [14, 12, -8, 0, 0]], [0.6, [24, 14, 6, 0, 0]], [1.1, [34, 14, 2, 0, 0]], [1.6, [20, 8, 16, 6, 0]], [2, SLIDES.moves], [seconds, SLIDES.moves]],
    leftFoot: [[0, KNEES_UP.leftFoot], [0.25, KNEES_UP.leftFoot], [0.7, hangs(1, -0.2, 0.74)], [1.5, hangs(1, -0.26, 0.8)], [2, shifted(SLIDES.leftFoot, by)], [seconds, shifted(SLIDES.leftFoot, by)]],
    rightFoot: [[0, KNEES_UP.rightFoot], [0.4, KNEES_UP.rightFoot], [0.85, hangs(-1, -0.22, 0.72)], [1.5, hangs(-1, -0.28, 0.8)], [2, shifted(SLIDES.rightFoot, by)], [seconds, shifted(SLIDES.rightFoot, by)]],
    leftHand: [[0, aroundKnee(1)], [0.5, aroundKnee(1)], [1.05, takes(1, 1.2)], [1.6, takes(1, 1.24)], [2, shifted(SLIDES.leftHand, by)], [seconds, shifted(SLIDES.leftHand, by)]],
    rightHand: [[0, aroundKnee(-1)], [0.6, aroundKnee(-1)], [1.15, takes(-1, 0.98)], [1.6, takes(-1, 1.0)], [2, shifted(SLIDES.rightHand, by)], [seconds, shifted(SLIDES.rightHand, by)]],
  });
  make("helicopter-onto-rope", { part: "whole", seconds, next: "slide-rope", travel, blend: 0.25, gun: NO_GUN }, travelling(seconds, travel, poseAt));
}
{
  // The feet meet the ground at 0.2 seconds and the knees give, the hands let go at 0.5, and it is out of the way of the next one in four low steps, with the gun in its hands.
  const seconds = 1.9;
  const far = 2.2;
  const HIPS_LOW = 0.84 + CROUCHED.place[1];
  for (const [name, [x, z]] of [["forward", [0, 1]], ["back", [0, -1]], ["left", [1, 0]], ["right", [-1, 0]]]) {
    const travel = [x * far, z * far];
    const at = (share, [px, py, pz]) => [px + x * far * share, py, pz + z * far * share];
    // The foot on the side that it goes to leads.
    const first = x !== 0 ? x : 1;
    const goes = (m, ...shares) => treads(m, [m * 0.14, 0.12, m * 8], ...shares.map(([time, share], i) => [time, m * 0.14 + x * far * share, (i === shares.length - 1 ? (m > 0 ? CROUCHED.leftFoot.at[2] : -0.2) : 0) + z * far * share, m * 8, 0.07]));
    const [leads, follows] = [[[0.75, 0.3], [1.2, 0.68], [1.6, 1]], [[0.98, 0.4], [1.42, 0.86], [1.8, 1]]];
    const feet = { left: goes(1, ...(first > 0 ? leads : follows)), right: goes(-1, ...(first > 0 ? follows : leads)) };
    const lands = (list, m) => [[0, m > 0 ? SLIDES.leftFoot : SLIDES.rightFoot], [0.2, list[0][1]], ...list.slice(1).map(([time, it]) => [Math.max(time, 0.22), it])];
    const kneels = { ...CROUCHED.rightFoot, at: at(1, CROUCHED.rightFoot.at) };
    const poseAt = acting({
      place: [[0, SLIDES.place], [0.2, [0, 0.74, 0]], [0.42, [0, 0.5, 0.02]], [0.7, at(0.12, [0, 0.6, 0])], [1.5, at(0.9, [0, 0.58, 0])], [seconds, at(1, [0, HIPS_LOW, CROUCHED.place[2]])]],
      moves: [[0, SLIDES.moves], [0.2, [14, 6, 10, 0, 0]], [0.42, [30, 12, -10, 0, 0]], [0.7, [22, 10, -12, x * 30, 0]], [1.5, [20, 10, -14, x * 20, 0]], [seconds, [8, 8, -16, 0, 0]]],
      leftFoot: lands(feet.left, 1), rightFoot: [...lands(feet.right, -1), [seconds, kneels]],
      leftHand: [[0, SLIDES.leftHand], [0.2, hand([0.035, 1.5, 0.23], [-0.4, 0.3, 0.8], [-0.9, 0, -0.2], [0.8, -0.8, 0.2], 60)], [0.5, hand([0.04, 1.14, 0.24], [-0.4, 0.3, 0.8], [-0.9, 0, -0.2], [0.8, -0.8, 0.2], 40)], [0.95, under(READY)], [seconds, under(READY)]],
      rightHand: [[0, SLIDES.rightHand], [0.2, hand([-0.035, 1.3, 0.23], [0.4, 0.3, 0.8], [0.9, 0, -0.2], [-0.8, -0.8, 0.2], 60)], [0.5, hand([-0.04, 0.98, 0.24], [0.4, 0.3, 0.8], [0.9, 0, -0.2], [-0.8, -0.8, 0.2], 40)], [0.95, gripped(-1, READY)], [seconds, gripped(-1, READY)]],
    });
    make(`rope-land-${name}`, { part: "whole", seconds, next: "crouch-idle", travel, blend: 0.15, gun: [[0, "side"], [0.8, "right"]] }, travelling(seconds, travel, poseAt));
  }
}
{
  // Once it stands on the ground: over the edge of the floor onto the feet at 0.9 seconds, up, and three steps away.
  const seconds = 2.6;
  const travel = [0, 2.3, -FLOOR];
  const down = -FLOOR;
  const walks = (m, ...all) => treads(m, [m * 0.13, 0.86, m * 6], ...all).map(([time, it]) => [time + 0.9, shifted(it, [0, down, 0])]);
  const out = (m) => ({ at: [m * 0.13, down + 0.2, 0.8], turn: [20, m * 4], knee: [m * 0.1, 0.4, 1], toes: 0 });
  const poseAt = acting({
    place: [[0, [0, SITS, 0]], [0.5, [0, SITS + 0.02, 0.3]], [0.9, [0, 0.1, 0.62]], [1.3, [0, down + 0.8, 1]], [seconds, [0, down + 0.84, travel[1]]]],
    moves: [[0, [14, 12, -8, 0, 0]], [0.5, [22, 12, 4, 0, 0]], [0.9, [30, 12, -6, 0, 0]], [1.3, [14, 6, -4, 0, 0]], [seconds, [0, 1, 0, 0, 0]]],
    leftFoot: [[0, KNEES_UP.leftFoot], [0.2, KNEES_UP.leftFoot], [0.6, out(1)], ...walks(1, [0.85, 0.13, 1.75, 6], [1.7, 0.13, 2.3 - 0.05, 6])],
    rightFoot: [[0, KNEES_UP.rightFoot], [0.3, KNEES_UP.rightFoot], [0.7, out(-1)], ...walks(-1, [0.45, -0.13, 1.4, -6], [1.3, -0.13, 2.3 - 0.05, -6])],
    leftHand: [[0, aroundKnee(1)], [0.4, hand([0.24, 0.04, 0.3], [0.2, 0, 1], [0, -1, 0], [1, 0.3, -0.5], 0)], [0.95, hand([0.24, 0.04, 0.36], [0.2, 0, 1], [0, -1, 0], [1, 0.3, -0.5], 0)], [1.5, LOOSE.leftHand], [2.1, under(READY)], [seconds, under(READY)]],
    rightHand: [[0, aroundKnee(-1)], [0.4, hand([-0.24, 0.04, 0.3], [-0.2, 0, 1], [0, -1, 0], [-1, 0.3, -0.5], 0)], [0.95, hand([-0.24, 0.04, 0.36], [-0.2, 0, 1], [0, -1, 0], [-1, 0.3, -0.5], 0)], [1.5, LOOSE.rightHand], [2.1, gripped(-1, READY)], [seconds, gripped(-1, READY)]],
  });
  make("helicopter-step-out", { part: "whole", seconds, next: "idle", travel, blend: 0.25, gun: gunUntil(seconds - 0.4) }, travelling(seconds, travel, poseAt));
}
