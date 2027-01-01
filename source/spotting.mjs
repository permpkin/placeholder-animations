// The moment in which somebody is sure of an enemy, by how they feel. Only the upper body, so that they also fit whoever walks, crouches or stands on stairs.
import { HANGS, LOW, TIGHT, tremble, UP, WARDS } from "./fear.mjs";
import { keys, make, track } from "./rig.mjs";
import { trunk } from "./together.mjs";

/** `moves` are those of `trunk`: hips, back, nod, look and tilt. The hips belong to the legs. */
function spotting(name, seconds, { gun, hand, moves, shakes = 0 }) {
  const [gunAt, handAt, moved] = [track([0, LOW], ...gun, [seconds, UP]), track([0, HANGS], ...hand, [seconds, HANGS]), keys([0, [0, 1, 0, 0, 0]], ...moves, [seconds, [0, 3, 0, 0, 0]])];
  make(name, { part: "torso", seconds, blend: 0.16 }, (time) => {
    const { hips, ...rest } = trunk(moved(time));
    const by = shakes * tremble(time) * Math.min(1, (seconds - time) * 4);
    return { ...rest, chest: [rest.chest[0] + by, rest.chest[1], rest.chest[2]], gun: gunAt(time), leftHand: handAt(time) };
  });
}

/** The gun at somebody ahead, in one hand, although the back leans ahead by some degrees. */
const level = (lean) => ({ ...UP, at: [-0.2, 1.32, 0.26], along: [0.12, Math.tan((lean * Math.PI) / 180), 1] });
const SPREAD = { at: [0.4, 1.2, 0.2], fingers: [0.4, 0.1, 0.9], palm: [0, -1, 0.1], elbow: [1, -0.5, -0.4], fist: "open" };

// The head snaps up, and then all of it goes forward to the enemy.
spotting("spot-alert", 1, {
  gun: [[0.14, UP], [0.4, level(16)], [0.8, level(14)]],
  hand: [[0.16, SPREAD], [0.65, { ...SPREAD, at: [0.38, 1.14, 0.24] }]],
  moves: [[0.13, [0, -7, -12, 0, 0]], [0.28, [0, -5, -8, 0, 0]], [0.45, [0, 8, -4, 0, 3]], [0.8, [0, 7, -3, 0, 3]]],
});

// It expected that: the head goes between the shoulders, the gun is level at once, and the flat hand keeps the others down.
{
  const down = { at: [0.42, 1.12, 0.16], fingers: [0.7, 0, 0.7], palm: [0, -1, 0], elbow: [1, 0.1, -0.5], fist: "open" };
  spotting("spot-wary", 0.8, {
    gun: [[0.18, level(26)], [0.65, level(24)]],
    hand: [[0.18, { ...down, at: [0.42, 1.22, 0.16] }], [0.32, down], [0.42, { ...down, at: [0.42, 1.18, 0.16] }], [0.55, down]],
    moves: [[0.16, [0, 13, -14, 0, 0]], [0.32, [0, 14, -15, 14, 0]], [0.5, [0, 13, -14, 0, 4]], [0.65, [0, 12, -13, 0, 4]]],
  });
}

// Draws itself up, and shakes a fist at them twice with the chin out.
{
  const fist = { at: [0.33, 1.62, 0.12], fingers: [0, 1, 0.1], palm: [-0.4, 0, -0.9], elbow: [1, -0.6, 0.2], fist: 75 };
  const shaken = { ...fist, at: [0.26, 1.52, 0.33], fingers: [-0.1, 0.9, 0.5] };
  spotting("spot-angry", 1.3, {
    gun: [[0.2, UP], [0.45, level(22)], [0.6, UP], [0.75, level(26)], [1.1, level(20)]],
    hand: [[0.22, fist], [0.4, shaken], [0.56, fist], [0.74, shaken], [0.95, shaken]],
    moves: [[0.2, [0, -8, -6, -6, 0]], [0.4, [0, 11, -14, 4, 0]], [0.56, [0, 2, -10, -4, 0]], [0.74, [0, 13, -16, 4, 0]], [1, [0, 11, -14, 0, 0]]],
  });
}

// Recoils with a hand before the face, looks away, and dares a second look past the hand.
{
  const tight = { ...TIGHT, at: [-0.2, 1.18, 0.17] };
  const close = { ...WARDS, at: [0.16, 1.56, 0.26] };
  spotting("spot-scared", 1.4, {
    shakes: 2.5,
    gun: [[0.14, tight], [0.95, tight]],
    hand: [[0.16, close], [0.6, { ...close, at: [0.13, 1.58, 0.23] }], [0.85, { ...close, at: [0.28, 1.46, 0.28] }], [1.1, WARDS]],
    moves: [[0.14, [0, -11, 4, -20, -4]], [0.35, [0, -6, 14, -42, -8]], [0.6, [0, -5, 12, -40, -8]], [0.85, [0, 4, -4, 6, -4]], [1.1, [0, 5, -5, 2, 0]]],
  });
}

// Not again. The head sinks, shakes once to each side, and the gun comes up late and slowly.
{
  const limp = { ...HANGS, at: [0.3, 0.94, 0.1] };
  spotting("spot-weary", 1.7, {
    gun: [[0.4, { ...LOW, at: [-0.22, 1.04, 0.1] }], [1, { ...LOW, at: [-0.22, 1.05, 0.1] }], [1.5, UP]],
    hand: [[0.25, { ...SPREAD, at: [0.38, 1.05, 0.16], palm: [0, 1, 0.2], fingers: [0.5, -0.2, 0.8] }], [0.55, { ...SPREAD, at: [0.38, 1.02, 0.16], palm: [0, 1, 0.2], fingers: [0.5, -0.3, 0.8] }], [0.85, limp]],
    moves: [[0.15, [0, -3, -6, 0, 0]], [0.5, [0, 12, 20, 0, 4]], [0.72, [0, 13, 20, -20, 4]], [0.96, [0, 13, 18, 20, -2]], [1.25, [0, 7, 0, 0, 0]], [1.5, [0, 4, -4, 0, 0]]],
  });
}

// Looks past them, sways back to them with narrowed eyes and a hand above these, and points a finger that doesn't quite find them.
{
  const brow = { at: [0.2, 1.7, 0.16], fingers: [-0.85, 0.35, 0.25], palm: [0, -0.9, -0.2], elbow: [1, -0.3, 0.1], fist: "flat" };
  const finger = (x, y) => ({ at: [x, y, 0.4], fingers: [x - 0.17, 0.05, 1], palm: [-0.5, -0.8, 0], elbow: [0.9, -0.9, 0], fist: "point" });
  spotting("spot-drunk", 2.1, {
    gun: [[0.6, { ...LOW, at: [-0.26, 1.06, 0.06] }], [1.3, { ...LOW, at: [-0.3, 1.1, 0.12] }], [1.85, UP]],
    hand: [[0.2, HANGS], [0.55, brow], [1.05, brow], [1.35, finger(0.3, 1.5)], [1.52, finger(0.1, 1.42)], [1.7, finger(0.24, 1.48)]],
    moves: [[0.25, [0, -3, -4, 24, 9]], [0.55, [0, 6, 2, 2, -8]], [0.85, [0, 15, -12, -4, -10]], [1.05, [0, 15, -12, 2, 6]], [1.3, [0, -8, -4, 0, 10]], [1.6, [0, 6, -4, 4, -7]], [1.85, [0, 2, 0, 0, 4]]],
  });
}
