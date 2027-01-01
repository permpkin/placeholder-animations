// Behind a counter, in a bar and in a shop. The page with the animations has the same counter, shelf and till.
import { add, keys, make, track, wave, world } from "./rig.mjs";
import { acting, again, handOn, LOOSE, treads } from "./together.mjs";
import { PATHS } from "../src/things.ts";

const NO_GUN = [[0, "side"]];
/** The top of the counter, and metres to its edge. The shelf is as far behind, and its highest board is at 1.5. */
const TOP = 1;
const EDGE = 0.35;
const STANDS = [[0, 0.84, 0], [0, 1, 0, 0, 0]];
const feet = (yaw = 6) => ({ leftFoot: treads(1, [0.13, -0.05, yaw]), rightFoot: treads(-1, [-0.13, -0.05, -yaw]) });
const once = (seconds) => ({ part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] });
const flat = (m, x, z = EDGE + 0.06) => world({ at: [x, TOP + 0.04, z], fingers: [-m * 0.25, -0.05, 1], palm: [0, -1, 0], elbow: [m, 0.1, -0.7], fist: -5 });
/** Around something that stands on the counter, or is held upright. */
const around = (m, [x, y, z], fist = 50) => ({ at: [x + m * 0.05, y, z - 0.09], fingers: [-m * 0.5, 0, 0.85], palm: [-m * 0.85, 0, -0.5], elbow: [m, -0.7, -0.3], fist });
const onCounter = (m, x, z, up = 0.08, fist = 50) => world(around(m, [x, TOP + up, z], fist));

// -- The bar -----------------------------------------------------------------

{
  // Dries a glass, holds it against the light, dries it once more, and has an eye on the room.
  const seconds = 8;
  const glass = { at: [0.1, 1.2, 0.27], fingers: [-0.6, 0.1, 0.8], palm: [-0.8, 0.2, -0.6], elbow: [1, -0.8, -0.2], fist: 48 };
  const light = { ...glass, at: [0.16, 1.52, 0.3], fingers: [-0.4, 0.5, 0.7] };
  const left = track([0, glass], [2.7, glass], [3.3, light], [4.2, light], [4.8, glass], [seconds, glass]);
  const wipes = keys([0, [1]], [2.6, [1]], [3.2, [0]], [4.3, [0]], [4.9, [1]], [seconds, [1]]);
  const moves = keys([0, [2, 3, 16, 0, -2]], [1.2, [2, 3, 14, 0, -2]], [1.6, [1, 2, 0, 32, -2]], [2.4, [1, 2, 0, 36, -2]], [2.9, [0, 0, -6, 4, 0]], [3.4, [-2, -2, -16, 6, 3]], [4.2, [-2, -2, -16, 4, 3]], [4.9, [2, 3, 14, 0, 2]], [5.8, [2, 3, 12, 0, 2]], [6.2, [1, 2, -2, -34, 2]], [7.2, [1, 2, 0, -36, 2]], [seconds, [2, 3, 16, 0, -2]]);
  const place = keys([0, [0.03, 0.83, 0]], [2.8, [0.03, 0.83, 0]], [3.6, [-0.03, 0.83, -0.01]], [7, [-0.03, 0.83, 0]], [seconds, [0.03, 0.83, 0]]);
  make("bartender-idle", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place, moves, ...feet(10),
    leftHand: [[0, (time) => left(time)]],
    rightHand: [[0, (time) => {
      const [t] = wipes(time);
      return { at: [-0.03 - 0.12 * (1 - t) + wave(time * 1.5) * 0.035 * t, 1.23 - 0.05 * (1 - t) + wave(time * 1.5, 0.25) * 0.045 * t, 0.29], fingers: [0.8, 0.2, 0.55], palm: [0.4, -0.2, -0.9], elbow: [-1, -0.7, -0.2], fist: 35 };
    }]],
  }));
}
{
  // The bottle comes from the right end of the counter, pours from high up, goes back, and then it is stirred.
  const seconds = 7.4;
  const glass = [0.08, 0.6];
  const pours = (lift) => ({ at: [-0.17, 1.2 + lift, 0.4], fingers: [0.45, -0.55, 0.55], palm: [0.5, 0.75, -0.3], elbow: [-1, -0.1, -0.3], fist: 60 });
  const stirs = (time) => world({ at: [-0.02 + wave(time * 2) * 0.03, TOP + 0.26, glass[1] - 0.05 + wave(time * 2, 0.25) * 0.03], fingers: [0.4, -0.75, 0.5], palm: [0.6, -0.1, -0.7], elbow: [-1, 0.1, -0.3], fist: 50 });
  make("bartender-make-drink", once(seconds), acting({
    place: [[0, STANDS[0]], [0.7, [-0.06, 0.83, 0.03]], [1.4, [0, 0.83, 0.02]], [3.4, [0.02, 0.83, 0.02]], [4.2, [-0.06, 0.83, 0.03]], [5, [0, 0.82, 0.03]], [6.4, [0, 0.82, 0.03]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.7, [8, 6, 10, -28, 0]], [1.4, [4, 4, 12, 0, 0]], [2, [4, 4, 14, 0, -3]], [3, [3, 3, 8, 4, -4]], [3.4, [4, 4, 12, 0, 0]], [4.2, [8, 6, 8, -28, 0]], [4.9, [7, 8, 14, 0, 0]], [6, [7, 8, 14, 0, 3]], [6.5, [2, 2, -6, 0, 0]], [seconds, STANDS[1]]],
    ...feet(),
    leftHand: [[0, LOOSE.leftHand], [0.9, onCounter(1, glass[0], glass[1], 0.08, 20)], [1.2, onCounter(1, glass[0], glass[1])], [6.2, onCounter(1, glass[0], glass[1])], [6.5, onCounter(1, glass[0] + 0.02, glass[1], 0.08, 15)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.65, onCounter(-1, -0.42, 0.55, 0.14, 10)], [0.8, onCounter(-1, -0.42, 0.55, 0.14, 60)], [1.25, { ...around(-1, [-0.2, 1.3, 0.4], 60) }], [1.75, pours(0.1)], [2.4, pours(0.24)], [3, pours(0.2)], [3.3, { ...around(-1, [-0.2, 1.3, 0.4], 60) }], [3.95, onCounter(-1, -0.42, 0.55, 0.14, 60)], [4.15, onCounter(-1, -0.42, 0.55, 0.16, 8)], [4.7, stirs], [6, stirs], [6.25, world({ at: [-0.1, TOP + 0.36, 0.5], fingers: [0.4, -0.3, 0.8], palm: [0.6, -0.1, -0.7], elbow: [-1, 0, -0.3], fist: 50 })], [seconds, LOOSE.rightHand]],
  }));
}
{
  // Slides it across, lets go of it at 1.25 seconds, and offers it with an open hand and a nod.
  const seconds = 3.4;
  const offers = { at: [-0.24, 1.16, 0.4], fingers: [-0.25, 0.1, 1], palm: [0.3, 1, 0], elbow: [-0.8, -1, -0.3], fist: "open" };
  make("bartender-serve-drink", once(seconds), acting({
    place: [[0, STANDS[0]], [0.6, [-0.02, 0.83, 0.02]], [1.2, [-0.02, 0.81, 0.08]], [1.8, [0, 0.83, 0.03]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.6, [5, 5, 12, 0, 0]], [1.2, [17, 9, -8, 0, 0]], [1.7, [6, 4, -8, 0, 0]], [2, [7, 5, 12, 0, 0]], [2.3, [5, 3, -6, 0, 3]], [2.8, [3, 2, -4, 0, 2]], [seconds, STANDS[1]]],
    ...feet(),
    leftHand: [[0, LOOSE.leftHand], [0.8, flat(1, 0.3)], [2.6, flat(1, 0.3)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, onCounter(-1, -0.05, 0.5, 0.08, 15)], [0.6, onCounter(-1, -0.05, 0.5)], [1.2, onCounter(-1, -0.05, 0.76)], [1.32, onCounter(-1, -0.07, 0.76, 0.08, 10)], [1.7, offers], [2.4, offers], [seconds, LOOSE.rightHand]],
  }));
}
{
  // Pulls the glass back out of reach, shakes the head over it, and wipes the whole idea off the counter with a flat hand.
  const seconds = 4.6;
  const no = (x) => ({ at: [x, 1.24, 0.38], fingers: [0.25, 0.95, 0.15], palm: [0, -0.1, 1], elbow: [-0.8, -1, 0], fist: "open" });
  const cut = (x) => ({ at: [x, 1.16, 0.38], fingers: [0.4, 0, 0.9], palm: [0, -1, 0], elbow: [-1, -0.5, -0.2], fist: "flat" });
  make("bartender-refuse", once(seconds), acting({
    place: [[0, STANDS[0]], [0.5, [0.02, 0.82, 0.05]], [1.1, [0.04, 0.83, -0.02]], [3.6, [0.03, 0.83, 0]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.5, [12, 7, -4, 6, 0]], [1.1, [1, 1, 2, 0, -3]], [1.4, [2, 3, 4, 24, -3]], [1.68, [2, 3, 4, -24, -3]], [1.96, [2, 3, 4, 22, -3]], [2.24, [2, 3, 4, -20, -3]], [2.6, [4, 4, 0, 0, 0]], [3, [5, 5, 4, -14, 0]], [3.4, [4, 4, 2, 12, 0]], [3.9, [0, 0, 0, 0, 4]], [seconds, STANDS[1]]],
    ...feet(),
    leftHand: [[0, LOOSE.leftHand], [0.45, onCounter(1, 0.08, 0.72, 0.08, 15)], [0.6, onCounter(1, 0.08, 0.72)], [1.15, onCounter(1, 0.24, 0.46)], [3.8, onCounter(1, 0.24, 0.46)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.9, LOOSE.rightHand], [1.35, no(-0.16)], [1.65, no(-0.26)], [1.95, no(-0.12)], [2.25, no(-0.24)], [2.6, cut(0.08)], [2.9, cut(-0.42)], [3.2, cut(0.06)], [3.5, cut(-0.44)], [3.8, cut(-0.4)], [seconds, LOOSE.rightHand]],
  }));
}
{
  // A fist on the counter, and an arm that shows where the door is. Twice, the second time with all of the body.
  const seconds = 3.8;
  const points = (m) => ({ at: [-0.46 + m * 0.03, 1.56 + m * 0.03, 0.2], fingers: [-0.85, 0.45, 0.5], palm: [0, -1, 0], elbow: [-0.6, -0.8, -0.6], fist: "point" });
  const cocked = { at: [-0.16, 1.34, 0.26], fingers: [0.2, 0.6, 0.7], palm: [0.8, -0.2, 0.3], elbow: [-1, -0.7, 0], fist: "point" };
  const pounds = (lift) => world({ at: [0.24, TOP + 0.05 + lift, 0.5], fingers: [-0.6, 0, 0.8], palm: [0, -1, 0], elbow: [1, 0.2, -0.6], fist: 78 });
  make("bartender-throw-out", once(seconds), acting({
    place: [[0, STANDS[0]], [0.4, [0.02, 0.83, -0.02]], [0.65, [0, 0.8, 0.08]], [1.6, [0, 0.8, 0.07]], [1.85, [0.03, 0.82, 0]], [2.1, [-0.03, 0.79, 0.1]], [3.1, [-0.03, 0.8, 0.09]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.4, [-2, -2, -4, 0, 0]], [0.65, [16, 7, -12, 0, 0]], [1.1, [15, 7, -10, -26, 0]], [1.6, [15, 7, -12, 0, 0]], [1.85, [4, 2, -8, 0, 0]], [2.1, [21, 9, -18, -6, 3]], [2.4, [19, 8, -8, -6, 3]], [2.6, [21, 9, -18, -6, 3]], [3.1, [16, 6, -10, 0, 0]], [seconds, STANDS[1]]],
    ...feet(12),
    leftHand: [[0, LOOSE.leftHand], [0.42, pounds(0.3)], [0.6, pounds(0)], [1.65, pounds(0)], [1.85, pounds(0.22)], [2.05, pounds(0)], [3.1, pounds(0)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.45, cocked], [0.7, points(1)], [1.5, points(0)], [1.85, cocked], [2.08, points(1)], [2.35, points(-1)], [2.6, points(1)], [3.1, points(0)], [seconds, LOOSE.rightHand]],
  }));
}

// -- The till ----------------------------------------------------------------

{
  // Four keys, the drawer jumps out at 2 seconds, money goes in and change comes out, and the hip is not needed to shut it.
  const seconds = 4.4;
  const drawer = PATHS["use-till"].drawer;
  const types = (x, y) => world({ at: [-0.2 + x, TOP + 0.33 + y, 0.46], fingers: [0.1, -0.4, 0.9], palm: [0, -0.9, -0.4], elbow: [-1, -0.4, -0.3], fist: "point" });
  const taps = [[-0.04, 0.6], [0.05, 0.9], [0, 1.15], [0.07, 1.6]].flatMap(([x, time]) => [[time - 0.12, types(x, 0.05)], [time, types(x, -0.01)]]);
  const inside = (x, y) => world({ at: [-0.2 + x, TOP + 0.16 + y, 0.3], fingers: [0, -0.7, 0.7], palm: [0, -0.7, -0.7], elbow: [0.9, 0.3, -0.6], fist: 40 });
  const shuts = handOn(drawer, { at: [0.02, 0.09, -0.24], fingers: [0.1, 0.7, 0.7], palm: [0, -0.7, 0.7], elbow: [-0.9, -0.3, -0.6], fist: 5 });
  make("use-till", once(seconds), acting({
    place: [[0, STANDS[0]], [0.5, [-0.05, 0.83, 0]], [1.9, [-0.05, 0.83, 0]], [2.15, [-0.03, 0.83, -0.05]], [3, [-0.04, 0.82, -0.05]], [3.35, [-0.05, 0.82, 0.02]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.5, [6, 6, 14, -14, 0]], [1.4, [6, 6, 14, -14, 0]], [1.6, [4, 4, 4, -10, 0]], [2.1, [1, 3, 20, -14, 0]], [2.6, [5, 8, 20, -14, 0]], [3.05, [4, 7, 20, -14, 0]], [3.35, [9, 6, 6, -14, 0]], [3.7, [2, 2, -4, 10, 0]], [seconds, STANDS[1]]],
    ...feet(),
    leftHand: [[0, LOOSE.leftHand], [0.6, { at: [0.2, 1.16, 0.26], fingers: [-0.5, 0.2, 0.8], palm: [-0.7, 0, -0.4], elbow: [1, -0.8, -0.2], fist: 45 }], [2, { at: [0.2, 1.16, 0.26], fingers: [-0.5, 0.2, 0.8], palm: [-0.7, 0, -0.4], elbow: [1, -0.8, -0.2], fist: 45 }], [2.4, inside(-0.04, 0)], [2.55, inside(-0.04, 0.03)], [2.8, inside(0.06, 0)], [3.05, inside(0.06, 0.08)], [3.5, { at: [0.2, 1.16, 0.3], fingers: [-0.3, 0.1, 1], palm: [-0.3, 0.9, 0], elbow: [1, -0.8, -0.2], fist: 30 }], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], ...taps, [1.95, types(0.1, 0.1)], [2.6, { ...LOOSE.rightHand, at: [-0.34, 1.05, 0.1] }], [3.1, shuts], [3.35, shuts], [seconds, LOOSE.rightHand]],
  }));
}

// -- The shop ----------------------------------------------------------------

{
  // Leans on both hands, moves the weight over, drums on the counter, and rests the chin for a while.
  const seconds = 9;
  const drums = keys([3.1, [0]], [3.2, [1]], [4.4, [1]], [4.5, [0]]);
  const right = (time) => {
    const hand = flat(-1, -0.27);
    const lift = drums(time)[0] * Math.max(0, wave(time * 3.4));
    return { ...hand, at: add(hand.at, [0, lift * 0.012, 0]), fingers: [0.25, -0.05 + lift * 0.18, 1], fist: 5 + lift * 14 };
  };
  const chin = { at: [0.07, 1.35, 0.17], fingers: [-0.35, 0.9, 0.1], palm: [-0.4, 0.3, -0.9], elbow: [0.7, -1, 0.5], fist: 55 };
  make("clerk-idle", { part: "whole", seconds, repeats: true, blend: 0.4, gun: NO_GUN }, acting({
    place: again(seconds, [[0, [0.04, 0.81, 0.06]], [2, [0.05, 0.81, 0.06]], [2.8, [-0.05, 0.81, 0.06]], [4.6, [-0.05, 0.81, 0.06]], [5.4, [0, 0.79, 0.02]], [7.8, [0.01, 0.79, 0.02]]]),
    moves: again(seconds, [[0, [18, 7, -14, 0, 3]], [0.9, [18, 7, -14, 30, 3]], [1.8, [18, 7, -14, 32, 3]], [2.8, [17, 7, -10, -8, -4]], [3.6, [17, 8, 2, -14, -4]], [4.5, [17, 7, -12, -30, -4]], [5.5, [22, 13, -8, 0, 0]], [6.3, [23, 14, -4, 8, 0]], [7.4, [23, 14, -8, -10, 0]], [8.2, [19, 8, -12, 0, 2]]]),
    ...feet(10),
    leftHand: again(seconds, [[0, flat(1, 0.27)], [4.7, flat(1, 0.27)], [5.4, chin], [7.8, chin], [8.5, flat(1, 0.27)]]),
    rightHand: [[0, right]],
  }));
}
{
  // Turns to the left, goes down for a box that stands on the ground behind the counter, and puts it on top. It is in the hands from 1.45 to 3.3 seconds.
  const seconds = 4.2;
  const box = [0.52, 0.11, 0.02];
  const turned = 82;
  // Hands on both sides of a box that lies as the body is turned.
  const onBox = (m, [x, y, z], yaw, fist = 14) => {
    const [sin, cos] = [Math.sin((yaw * Math.PI) / 180), Math.cos((yaw * Math.PI) / 180)];
    const round = ([a, b, c]) => [a * cos + c * sin, b, c * cos - a * sin];
    return world({ at: add([x, y, z], round([m * 0.19, -0.03, -0.09])), fingers: round([-m * 0.12, -0.15, 1]), palm: round([-m, 0.25, 0]), elbow: round([m * 0.7, -0.8, -0.5]), fist });
  };
  const held = (m) => ({ at: [m * 0.19, 1.07, 0.24], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -1, -0.5], fist: 14 });
  const hand = (m) => [[0, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [0.5, LOOSE[m > 0 ? "leftHand" : "rightHand"]], [1.3, onBox(m, box, turned, 5)], [1.5, onBox(m, box, turned)], [2.3, held(m)], [2.75, held(m)], [3.2, onBox(m, [0, TOP + 0.11, 0.58], 0)], [3.35, onBox(m, [m * 0.03, TOP + 0.11, 0.56], 0, 0)], [3.7, onBox(m, [m * 0.02, TOP + 0.2, 0.5], 0, 0)], [seconds, LOOSE[m > 0 ? "leftHand" : "rightHand"]]];
  make("clerk-get-box", once(seconds), acting({
    place: [[0, STANDS[0]], [0.5, [0, 0.82, 0]], [1.3, [-0.06, 0.46, 0]], [1.5, [-0.06, 0.46, 0]], [2.2, [0, 0.82, 0]], [2.8, [0, 0.83, 0]], [3.2, [0, 0.82, 0.05]], [3.6, [0, 0.83, 0.02]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.25, [0, 2, 8, 26, 0]], [0.6, [8, 6, 16, 0, 0]], [1.3, [42, 21, -8, 0, 0]], [1.5, [42, 21, -10, 0, 0]], [2.2, [-2, -3, 6, 0, 0]], [2.8, [-2, -3, 4, 0, 0]], [3.2, [14, 8, 4, 0, 0]], [3.6, [4, 3, -4, 0, 0]], [seconds, STANDS[1]]],
    facing: [[0, [0]], [0.2, [0]], [0.75, [turned]], [2.05, [turned]], [2.65, [0]], [seconds, [0]]],
    leftFoot: treads(1, [0.13, -0.05, 6], [0.5, 0.06, -0.16, 88], [2.6, 0.13, -0.05, 6]),
    rightFoot: treads(-1, [-0.13, -0.05, -6], [0.8, -0.02, 0.13, 74], [2.3, -0.13, -0.05, -6]),
    leftHand: hand(1), rightHand: hand(-1),
  }));
}

/** Turns around to the shelf over the left shoulder and back the same way, between these seconds. */
const around_ = (away, back, seconds) => ({
  facing: [[0, [0]], [away, [0]], [away + 0.75, [180]], [back, [180]], [back + 0.75, [0]], [seconds, [0]]],
  leftFoot: treads(1, [0.13, -0.05, 6], [away + 0.35, 0.08, -0.12, 100], [away + 0.85, -0.13, 0, 186], [back + 0.35, 0.02, -0.12, 90], [back + 0.8, 0.13, -0.05, 6]),
  rightFoot: treads(-1, [-0.13, -0.05, -6], [away + 0.6, 0.13, 0, 174], [back + 0.6, -0.13, -0.05, -6]),
});
{
  // Up on the toes, fingertips first, and then it comes down into both hands. It is held from 2.35 to 5.2 seconds.
  const seconds = 6;
  const [away, back] = [0.25, 3.7];
  const box = [0, 1.61, -0.56];
  const up = (m, x, y, z, fist = 14) => world({ at: [box[0] - m * (0.19 + x), box[1] - 0.05 + y, box[2] + 0.09 + z], fingers: [m * 0.12, 0.4, -0.9], palm: [m, 0.2, 0], elbow: [-m * 0.7, -1, 0.4], fist });
  const held = (m) => ({ at: [m * 0.19, 1.08, 0.24], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -1, -0.5], fist: 14 });
  const down = (m, out = 0, lift = 0, fist = 14) => world({ at: [m * (0.19 + out), TOP + 0.07 + lift, 0.5], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -0.8, -0.5], fist });
  const loose = (m) => LOOSE[m > 0 ? "leftHand" : "rightHand"];
  const turns = around_(away, back, seconds);
  /** On the toes between two times, while it looks at the shelf. */
  const tip = (list, from, until) => {
    const before = list.filter(([time]) => time < from);
    const last = before.at(-1)[1];
    const raised = { ...last, at: add(last.at, [0, 0.07, -0.03]), turn: [28, last.turn[1]], toes: -28 };
    return [...before, [from, last], [from + 0.25, raised], [until, raised], [until + 0.3, last], ...list.slice(before.length)];
  };
  make("clerk-reach-shelf", once(seconds), acting({
    place: [[0, STANDS[0]], [0.9, [0, 0.83, -0.02]], [1.35, [0, 0.83, -0.06]], [1.65, [0, 0.9, -0.12]], [2.5, [0, 0.9, -0.12]], [3, [0, 0.83, -0.02]], [4.5, [0, 0.83, 0]], [5.05, [0, 0.82, 0.05]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.2, [0, 1, 4, 30, 0]], [1.1, [0, 0, -14, 0, 0]], [1.65, [4, -4, -26, 0, 5]], [2.1, [5, -4, -26, 0, -3]], [2.5, [3, -5, -22, 0, 0]], [3.1, [-2, -4, 10, 0, 0]], [3.7, [-1, -3, 6, 0, 0]], [4.5, [0, -2, 4, 0, 0]], [5.05, [14, 8, 4, 0, 0]], [5.5, [4, 3, -4, 0, 0]], [seconds, STANDS[1]]],
    facing: turns.facing,
    leftFoot: tip(turns.leftFoot, 1.4, 2.6),
    rightFoot: tip(turns.rightFoot, 1.4, 2.6),
    leftHand: [[0, loose(1)], [1.1, loose(1)], [1.7, up(1, 0.04, -0.02, 0.05, 0)], [2.1, up(1, 0.04, 0.02, 0.03, 0)], [2.35, up(1, 0, 0, 0)], [2.6, up(1, 0, 0.02, 0.14)], [3.1, held(1)], [4.55, held(1)], [5.05, down(1)], [5.25, down(1, 0.03, 0, 0)], [seconds, loose(1)]],
    rightHand: [[0, loose(-1)], [0.95, loose(-1)], [1.55, up(-1, 0.02, -0.04, 0.02, 0)], [1.8, up(-1, 0.02, 0.02, 0.05, 0)], [2.05, up(-1, 0.02, -0.02, 0.01, 0)], [2.35, up(-1, 0, 0, 0)], [2.6, up(-1, 0, 0.02, 0.14)], [3.1, held(-1)], [4.55, held(-1)], [5.05, down(-1)], [5.25, down(-1, 0.03, 0, 0)], [seconds, loose(-1)]],
  }));
}
{
  // Looks along the boards with a finger, bends down to the low one, scratches its head, and comes back with empty hands.
  const seconds = 8.2;
  const [away, back] = [0.3, 5.4];
  const points = (x, y) => world({ at: [x, y, -0.36], fingers: [-x * 0.3, 0.1, -1], palm: [0, -1, 0], elbow: [0.9, -0.8, 0.3], fist: "point" });
  const scratch = (m) => ({ at: [-0.145 + m * 0.015, 1.655 - m * 0.015, 0.02], fingers: [0.6, 0.6, 0.1], palm: [0.7, -0.6, 0], elbow: [-1, 0, -0.1], fist: "claw" });
  const shrug = (m) => ({ at: [m * 0.4, 1.17, 0.25], fingers: [m * 0.6, 0.1, 0.8], palm: [0, 1, 0.1], elbow: [m * 0.5, -1, -0.4], fist: "open" });
  const shoulders = keys([0, [0]], [6.2, [0]], [6.5, [13]], [7.3, [13]], [7.7, [0]]);
  make("clerk-cant-find", once(seconds), acting({
    place: [[0, STANDS[0]], [1.2, [0, 0.83, -0.02]], [2.6, [0.04, 0.82, -0.02]], [3.2, [0, 0.68, 0.04]], [3.8, [-0.03, 0.68, 0.04]], [4.4, [0, 0.83, 0]], [6.4, [0, 0.83, 0]], [seconds, STANDS[0]]],
    moves: [[0, STANDS[1]], [0.25, [0, 1, 4, 30, 0]], [1.2, [0, 0, -16, -26, 0]], [1.7, [0, 0, -16, 26, 0]], [2.2, [2, 2, 0, 28, 0]], [2.7, [2, 2, 0, -28, 0]], [3.2, [30, 14, -4, -18, 0]], [3.8, [30, 14, -4, 20, 0]], [4.4, [0, -1, -8, 0, 5]], [5.2, [0, -1, -4, 18, -4]], [6.3, [1, 2, 4, 0, 0]], [6.6, [-1, -2, -4, 0, 9]], [6.95, [-1, -2, -2, 16, 7]], [7.3, [-1, -2, -2, -14, 7]], [seconds, STANDS[1]]],
    ...around_(away, back, seconds),
    more: (time) => ({ leftShoulder: [0, 0, shoulders(time)[0]], rightShoulder: [0, 0, -shoulders(time)[0]] }),
    leftHand: [[0, LOOSE.leftHand], [6.1, LOOSE.leftHand], [6.5, shrug(1)], [7.3, shrug(1)], [seconds, LOOSE.leftHand]],
    rightHand: [[0, LOOSE.rightHand], [0.95, LOOSE.rightHand], [1.3, points(0.2, 1.5)], [1.8, points(-0.12, 1.52)], [2.2, points(-0.1, 1.2)], [2.7, points(0.22, 1.2)], [3.2, points(0.2, 0.85)], [3.8, points(-0.05, 0.85)],
      ...[4.35, 4.5, 4.65, 4.8, 4.95, 5.1].map((time, i) => [time, scratch(i % 2 ? 1 : -1)]), [5.6, LOOSE.rightHand], [6.1, LOOSE.rightHand], [6.5, shrug(-1)], [7.3, shrug(-1)], [seconds, LOOSE.rightHand]],
  }));
}
