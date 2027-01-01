// Getting into vehicles and driving them, with the sizes of the humvee and of lower cars.
// Guns on them are in turrets.mjs.
// The vehicle looks ahead like the soldier, who begins on the ground on its left. Names that end with "right" are for its other side. Heights are above that ground, also in the seat.
import { MathUtils } from "three";
import { above, add, animations, ANKLE, keys, make, mirrored, step, track, travelling, wave, world } from "./rig.mjs";
import { moved } from "./together.mjs";

/** The hinges of the door are at its front. The page with the animations puts the humvee there. */
const DOOR = { x: -0.45, hinge: 1.05, handle: 0.68 };
/** Where the soldier sits. */
const SEAT = { x: -0.95, z: 0.35 };
/**
 * How high things are, by the last word in the names of the animations. `hips` are those of whoever sits there, and `edge` is the hand on the
 * edge of the doorway. `leans` is how much further than into the humvee somebody bends to get in, in degrees. `pedals` and `wheel.z` are ahead of the seat.
 */
export const FITS = {
  vehicle: { handle: 1.08, hips: 0.83, floor: 0.45, edge: 1.3, leans: 0, back: 0, pedals: 0.5, wheel: { height: 1.2, z: 0.43 } },
  car: { handle: 0.84, hips: 0.47, floor: 0.27, edge: 1.12, leans: 5, back: 8, pedals: 0.66, wheel: { height: 0.86, z: 0.47 } },
};
const RADIUS = 0.17;
const DRIVES = { vehicle: "drive", car: "drive-car" };
for (const [fit, { handle, hips: sitting, floor, edge, leans, back: reclines, pedals, wheel }] of Object.entries(FITS)) {
  const handleAt = (open, near = 0.05) => {
    const a = MathUtils.degToRad(open);
    return [DOOR.x + DOOR.handle * Math.sin(a) + near * Math.cos(a), handle, DOOR.hinge - DOOR.handle * Math.cos(a) + near * Math.sin(a)];
  };
  const GUN = { at: [-0.2, 1.1, 0.08], along: [0.2, -0.92, 0.3], elbow: [-0.8, -0.8, -0.8] };
  const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
  const HANGS = { at: [0.27, 0.93, 0.05], fingers: [0, -1, 0.15], palm: [-1, 0, 0], elbow: [0.6, 0, -1], fist: 22 };
  const grip = (open) => ({ at: add(handleAt(open), [0.05, 0, -0.06]), fingers: [-0.8, 0, 0.6], palm: [-0.4, -0.8, 0.2], elbow: [0.6, -1, -0.4], fist: 50 });
  const LEFT = step(0.13, -0.05, 0, 0, 6);
  const RIGHT = step(-0.13, -0.05, 0, 0, -6);
  /** Leans towards the door and looks at it. `t` is how much. */
  const towards = (t, back = 0) => ({ hips: [8 * t - 4 * back, -14 * t, 0], spine: [6 * t - 4 * back, -8 * t, 0], chest: [6 * t, -10 * t, 0], neck: [2 * t, 4 * t, 0], head: [6 * t, 4 * t, 0] });

  {
    const seconds = 1.5;
    const lean = keys([0, [0, 0]], [0.35, [1, 0]], [0.55, [1, 0]], [0.95, [0.6, 1]], [seconds, [0, 0]]);
    const hips = keys([0, [0, 0.84, 0]], [0.35, [-0.06, 0.81, 0.08]], [0.55, [-0.06, 0.81, 0.08]], [0.95, [0.04, 0.82, -0.08]], [seconds, [0, 0.84, 0]]);
    const hand = track([0, HANGS], [0.35, grip(0)], [0.5, grip(0)], [0.68, grip(14)], [0.85, grip(38)], [1, grip(58)], [1.1, grip(68)], [seconds, HANGS]);
    const right = track([0, RIGHT], [0.55, RIGHT], [0.72, step(-0.13, -0.15, 0.06, 6, -6)], [0.9, step(-0.13, -0.27, 0, 0, -6)], [1.2, step(-0.13, -0.27, 0, 0, -6)], [1.32, step(-0.13, -0.15, 0.04, 4, -6)], [1.45, RIGHT]);
    make(`open-${fit}-door`, { part: "whole", seconds, next: "idle" }, (time) => {
      const [t, back] = lean(time);
      return { ...STAND, ...towards(t, back), place: above(hips(time)), leftFoot: LEFT, rightFoot: right(time), gun: GUN, leftHand: world(hand(time)) };
    });
  }
  {
    // Gives it a push, and it falls shut by itself after 0.85 seconds.
    const seconds = 1.4;
    const lean = keys([0, [0]], [0.35, [0.5]], [0.75, [1.2]], [0.95, [1]], [seconds, [0]]);
    const hips = keys([0, [0, 0.84, 0]], [0.35, [0, 0.82, -0.02]], [0.75, [-0.06, 0.8, 0.12]], [seconds, [0, 0.84, 0]]);
    const flat = (open) => ({ at: add(handleAt(open, 0.1), [0.02, 0.05, -0.1]), fingers: [-0.3, 0.7, 0.6], palm: [-0.8, -0.1, 0.6], elbow: [0.8, -1, -0.2], fist: 8 });
    const hand = track([0, HANGS], [0.35, flat(68)], [0.5, flat(55)], [0.75, flat(12)], [0.85, flat(2)], [0.95, flat(2)], [seconds, HANGS]);
    make(`close-${fit}-door`, { part: "whole", seconds, next: "idle" }, (time) => {
      const [t] = lean(time);
      return { ...STAND, ...towards(t), place: above(hips(time)), leftFoot: LEFT, rightFoot: RIGHT, gun: GUN, leftHand: world(hand(time)) };
    });
  }

  /** On the wheel. Places are from the middle of the seat. When it turns, `Steering` takes the hands along. */
  const onWheel = (m) => {
    const a = MathUtils.degToRad(m * 12);
    const [x, up] = [m * Math.cos(a) * RADIUS, m * Math.sin(a) * RADIUS];
    return { at: [x + m * 0.035, wheel.height + up - 0.02, wheel.z + up * 0.35 - 0.09], fingers: [-m * 0.45, 0.45, 0.75], palm: [-m * 0.8, -0.3, 0.3], elbow: [m * 0.9, -1, -0.3], fist: 58 };
  };
  const pedal = (m, press = 0) => ({ at: [m * 0.13, floor + ANKLE + 0.03, pedals + press * 0.02], turn: [-22 + press * 12, m * 6], knee: [m * 0.25, 1, 0.6] });
  const SITS = { place: above([0, sitting, 0]), hips: [-10 - reclines, 0, 0], spine: [2, 0, 0], chest: [6, 0, 0], neck: [2, 0, 0], head: [2, 0, 0], leftFoot: pedal(1), rightFoot: pedal(-1) };
  make(DRIVES[fit], { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: [[0, "side"]] }, (time) => {
    const steers = wave(time / 6) * 16 + wave(time / 2) * 7;
    const bump = wave(time / 0.75) * 0.006 + wave(time / 0.5) * 0.004;
    const sway = wave(time / 3) * 1.5;
    return {
      ...SITS, place: add(SITS.place, [0, bump, 0]), hips: [-10 - reclines, 0, sway], chest: [6 + bump * 150, 0, -sway * 0.6], head: [2, -steers * 0.5, -sway], rightFoot: pedal(-1, wave(time / 3)),
      leftHand: world(onWheel(1)), rightHand: world(onWheel(-1)),
    };
  });
  {
    // The door is open. The right foot goes in first, then the hips, and the left foot last.
    const [seconds, travel] = [2, [SEAT.x, SEAT.z]];
    const inside = (thing) => ({ ...thing, at: add(thing.at, [SEAT.x, 0, SEAT.z]) });
    /** Metres that everything on the way in is lower than in the humvee, and in the middle of it. */
    const [low, dips] = [0.45 - floor, (0.83 - sitting) / 2];
    const hips = keys([0, [0, 0.84, 0]], [0.4, [-0.08, 0.82, 0.1]], [0.8, [-0.28, 0.98 - dips, 0.22]], [1.15, [-0.7, 0.97 - dips * 1.2, 0.28]], [1.5, [SEAT.x, sitting, SEAT.z]], [seconds, [SEAT.x, sitting, SEAT.z]]);
    const facing = keys([0, [0]], [0.4, [-45]], [0.8, [-40]], [1.2, [-8]], [1.5, [0]]);
    const body = keys([0, [0, 1, 0]], [0.4, [10, 8, 4]], [0.8, [30 + leans, 17 + leans, 4]], [1.15, [20 + leans, 18 + leans, 6]], [1.5, [-6 - reclines, 8, 2]], [seconds, [-10 - reclines, 4, 2]]);
    const right = track([0, { ...RIGHT, knee: [0, 0, 1] }], [0.25, { ...step(-0.16, -0.03, 0.05, 20, -20), knee: [-0.3, 0.2, 1] }], [0.5, { ...step(-0.36, 0.35, 0.72 - low, 5, -40), knee: [-0.6, 0.7, 0.8] }], [0.72, { ...step(-0.72, 0.55, floor, 0, -30), knee: [-0.6, 0.7, 0.8] }], [1.1, { ...step(-0.72, 0.55, floor, 0, -30), knee: [-0.3, 0.8, 0.8] }], [1.3, { ...step(-0.95, 0.72, floor + 0.08, -5, -14), knee: [-0.3, 1, 0.6] }], [1.5, inside(SITS.rightFoot)]);
    const left = track([0, { ...LEFT, knee: [0, 0, 1] }], [0.75, { ...step(0.13, -0.05, 0.03, 20, 0), knee: [0, 0, 1] }], [1, { ...step(-0.08, 0.25, 0.66 - low, 35, -20), knee: [0.3, 0.4, 1] }], [1.25, { ...step(-0.46, 0.55, 0.7 - low, 10, -10), knee: [0.5, 1, 0.8] }], [1.42, { ...step(-0.68, 0.78, 0.55 - low, -5, 0), knee: [0.4, 1, 0.6] }], [1.6, inside(SITS.leftFoot)]);
    // On the edge of the doorway, and later on the wheel.
    const FRAME = { at: [-0.48, edge, 0.9], fingers: [-0.5, 0.4, 0.8], palm: [-0.7, -0.3, 0.6], elbow: [0.8, -1, 0], fist: 50 };
    const hand = track([0, HANGS], [0.4, FRAME], [1.25, FRAME], [1.6, inside(onWheel(1))]);
    const other = track([0, { ...HANGS, at: [-0.27, 0.93, 0.05], palm: [1, 0, 0], elbow: [-0.6, 0, -1] }], [0.45, { at: [-0.5, 1.1 - low, 0.35], fingers: [-0.5, -0.2, 0.8], palm: [0, -1, 0], elbow: [-0.6, -0.4, -1], fist: 30 }], [0.9, inside(onWheel(-1))]);
    const getsIn = (time) => {
      const [pitch, up, head] = body(time);
      return { facing: facing(time)[0], place: above(hips(time)), hips: [pitch, 0, 0], spine: [up, 0, 0], chest: [up, 0, 0], neck: [head - up * 0.4, 0, 0], head: [head - up * 0.4, 0, 0], leftFoot: left(time), rightFoot: right(time), leftHand: world(hand(time)), rightHand: world(other(time)) };
    };
    make(`get-into-${fit}`, { part: "whole", seconds, next: DRIVES[fit], travel, gun: [[0, "side"]] }, travelling(seconds, travel, getsIn));
    const back = travel.map((v) => -v);
    make(`get-out-of-${fit}`, { part: "whole", seconds, next: "idle", travel: back, gun: [[0, "side"], [seconds - 0.25, "right"]] }, travelling(seconds, back, (time) => moved(getsIn(seconds - time), [back[0], 0, back[1]])));
  }

  {
    // Whoever sits beside the driver looks out ahead and to the side, with both hands on the legs.
    const seconds = 9;
    const looks = keys([0, [0, 0]], [1.2, [0, 0]], [1.7, [-38, 2]], [3.4, [-44, 0]], [4, [-4, 3]], [5.6, [6, 4]], [6.1, [30, 2]], [7, [28, 2]], [7.6, [0, 0]], [seconds, [0, 0]]);
    const lap = (m) => ({ at: [m * 0.17, sitting + 0.13, 0.3], fingers: [-m * 0.25, -0.15, 1], palm: [0, -1, 0], elbow: [m, -0.5, -0.5], fist: 18 });
    make(`ride-${fit}`, { part: "whole", seconds, repeats: true, blend: 0.35, gun: [[0, "side"]] }, (time) => {
      const [yaw, down] = looks(time);
      return {
        ...SITS, chest: [6 + wave(time / 3), yaw * 0.12, 0], neck: [2 + down * 0.4, yaw * 0.3, 0], head: [2 + down * 0.6, yaw * 0.58, 0],
        leftFoot: { ...pedal(1), at: [0.15, floor + ANKLE, pedals - 0.02], turn: [0, 8] }, rightFoot: { ...pedal(-1), at: [-0.14, floor + ANKLE, pedals + 0.02], turn: [0, -8] },
        leftHand: world(lap(1)), rightHand: world(lap(-1)),
      };
    });
  }
  // The other side of the vehicle. Their gun is at the side for the door too, because the right hand has that.
  for (const name of [`open-${fit}-door`, `close-${fit}-door`, `get-into-${fit}`, `get-out-of-${fit}`]) {
    const { part, seconds, next, travel: [left, ahead], poseAt } = animations[name];
    make(`${name}-right`, { part, seconds, next: next === DRIVES[fit] ? `ride-${fit}` : next, travel: [-left, ahead], gun: [[0, "side"], ...(next === "idle" ? [[seconds - 0.25, "right"]] : [])] }, (time) => {
      const { gun, ...pose } = mirrored(poseAt(time));
      return gun ? { ...pose, leftHand: world(HANGS) } : pose;
    });
  }
}
