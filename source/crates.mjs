// Boxes that something goes into: things, bodies, and people who don't want to. The page with the animations has the same boxes.
import { PATHS } from "../src/things.ts";
import { above, add, keys, make, travelling, wave, world } from "./rig.mjs";
import { acting, blended, handOn, landing, LOOSE, moved, ON_BACK, treads } from "./together.mjs";

const STANDS = [0, 1, 0, 0, 0];
const UP = [0, 0.84, 0];
const once = (seconds) => ({ part: "whole", seconds, next: "idle", blend: 0.3, gun: [[0, "side"], [seconds - 0.25, "right"]] });
const loose = (m) => LOOSE[m > 0 ? "leftHand" : "rightHand"];
const both = (hand) => ({ leftHand: hand(1), rightHand: hand(-1) });

// -- The lid -------------------------------------------------------------------

/** The box is 0.7 m wide and 0.5 m high, with its middle 0.55 m ahead. This is the near edge of its lid, from below. */
const edge = (m, up = 0) => ({ at: [m * 0.22, 0.02 + up, -0.56], fingers: [0, 0.1, 1], palm: [0, 1, 0], elbow: [m, -0.2, -0.7], fist: 35 });
const top = (m) => ({ at: [m * 0.22, 0.09, -0.46], fingers: [0, -0.1, 1], palm: [0, -1, 0], elbow: [m, 0.2, -0.7], fist: 0 });
const bends = { low: [[0, 0.62, -0.18], [44, 16, -14, 0, 0]], half: [[0, 0.74, -0.06], [30, 12, -8, 0, 0]], in: [[0, 0.78, -0.02], [30, 14, 6, 0, 0]] };
{
  // It sticks at first. Then it flies open, and there is a long look at what is in there.
  const seconds = 3.6;
  const lid = PATHS["open-box"].lid;
  make("open-box", once(seconds), acting({
    place: [[0, UP], [0.55, bends.low[0]], [0.7, add(bends.low[0], [0, 0.03, -0.02])], [0.8, bends.low[0]], [1.2, bends.half[0]], [1.6, [0, 0.8, 0]], [2, bends.in[0]], [2.7, bends.in[0]], [seconds, UP]],
    moves: [[0, STANDS], [0.55, bends.low[1]], [0.7, add(bends.low[1], [-3, 0, -6, 0, 0])], [0.8, bends.low[1]], [1.2, bends.half[1]], [1.6, [14, 8, 6, 0, 0]], [2, [30, 14, 6, 14, 0]], [2.45, [30, 14, 6, -14, 0]], [2.75, [24, 10, 0, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, [0.13, -0.05], [0.4, 0.2, 0.08, 12], [3.4, 0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05], [3.1, -0.13, -0.05]),
    ...both((m) => [[0, loose(m)], [0.5, handOn(lid, edge(m))], [1.4, handOn(lid, edge(m))], [1.52, handOn(lid, edge(m))], [1.85, { at: [m * 0.3, 1.12, 0.3], fingers: [m * 0.2, 0.2, 1], palm: [-m * 0.3, -1, 0.2], elbow: [m, -0.7, -0.4], fist: 10 }], [2.6, { at: [m * 0.26, 1.08, 0.26], fingers: [0, 0, 1], palm: [-m * 0.3, -1, 0], elbow: [m, -0.7, -0.4], fist: 10 }], [seconds, loose(m)]]),
  }));
}
{
  // Reaches over for the lid, brings it down, and gives it a pat at 2 seconds.
  const seconds = 2.8;
  const lid = PATHS["close-box"].lid;
  const far = (m) => ({ at: [m * 0.2, 0.05, -0.56], fingers: [0, 0.4, -0.9], palm: [0, -1, -0.3], elbow: [m, 0.2, 0.2], fist: 30 });
  make("close-box", once(seconds), acting({
    place: [[0, UP], [0.5, [0, 0.8, 0.12]], [0.65, [0, 0.8, 0.12]], [1, [0, 0.74, 0]], [1.3, [0, 0.66, -0.12]], [1.6, [0, 0.66, -0.12]], [seconds, UP]],
    moves: [[0, STANDS], [0.5, [32, 12, -20, 0, 0]], [0.65, [32, 12, -18, 0, 0]], [1, [34, 14, -8, 0, 0]], [1.3, [44, 16, -10, 0, 0]], [1.6, [42, 15, -10, 0, 0]], [2.1, [36, 14, -6, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, [0.13, -0.05], [0.4, 0.17, 0.12, 10], [2.6, 0.13, -0.05]), rightFoot: treads(-1, [-0.13, -0.05], [2.3, -0.13, -0.05]),
    leftHand: [[0, loose(1)], [0.5, handOn(lid, far(1))], [0.62, handOn(lid, far(1))], [1, handOn(lid, top(1))], [1.32, handOn(lid, top(1))], [2.15, handOn(lid, top(1))], [seconds, loose(1)]],
    rightHand: [[0, loose(-1)], [0.5, handOn(lid, far(-1))], [0.62, handOn(lid, far(-1))], [1, handOn(lid, top(-1))], [1.32, handOn(lid, top(-1))], [1.6, handOn(lid, top(-1))], [1.75, handOn(lid, { ...top(-1), at: add(top(-1).at, [0, 0.13, 0]) })], [1.87, handOn(lid, top(-1))], [2, handOn(lid, { ...top(-1), at: add(top(-1).at, [0, 0.1, 0]) })], [2.1, handOn(lid, top(-1))], [seconds, loose(-1)]],
  }));
}
{
  // Something small stands on the ground on the left. It is in the hands from 1 to 2.5 seconds, and goes over the edge of the open box.
  const seconds = 3.6;
  const yaw = 75;
  const [sin, cos] = [Math.sin((yaw * Math.PI) / 180), Math.cos((yaw * Math.PI) / 180)];
  const round = ([a, b, c]) => [a * cos + c * sin, b, c * cos - a * sin];
  const lies = [0.72, 0.11, 0.12];
  const takes = (m, fist) => world({ at: add(lies, round([m * 0.19, -0.02, -0.09])), fingers: round([-m * 0.12, -0.15, 1]), palm: round([-m, 0.25, 0]), elbow: round([m * 0.7, -0.6, -0.5]), fist });
  const held = (m) => ({ at: [m * 0.19, 1.05, 0.23], fingers: [-m * 0.12, -0.15, 1], palm: [-m, 0.25, 0], elbow: [m * 0.7, -1, -0.5], fist: 14 });
  const inside = (m, up, fist = 14) => world({ at: [m * 0.19, 0.3 + up, 0.46], fingers: [-m * 0.12, -0.5, 0.8], palm: [-m, 0.1, 0], elbow: [m, 0.1, -0.7], fist });
  make("put-in-box", once(seconds), acting({
    place: [[0, UP], [0.85, [0.1, 0.46, 0.02]], [1.05, [0.1, 0.46, 0.02]], [1.7, [0, 0.8, -0.04]], [2.35, [0, 0.62, -0.16]], [2.6, [0, 0.62, -0.16]], [3.1, [0, 0.8, -0.02]], [seconds, UP]],
    moves: [[0, STANDS], [0.3, [6, 6, 14, 20, 0]], [0.85, [42, 20, -10, 0, 0]], [1.05, [42, 20, -10, 0, 0]], [1.7, [4, 0, 14, 0, 0]], [2.35, [56, 17, -12, 0, 0]], [2.6, [56, 17, -12, 0, 0]], [3.1, [14, 8, 14, 0, 0]], [seconds, STANDS]],
    facing: [[0, [0]], [0.15, [0]], [0.7, [yaw]], [1.2, [yaw]], [1.8, [0]], [seconds, [0]]],
    leftFoot: treads(1, [0.13, -0.05], [0.5, 0.2, -0.16, 84], [1.8, 0.16, -0.03, 8], [3.4, 0.13, -0.05]),
    rightFoot: treads(-1, [-0.13, -0.05], [0.75, 0.14, 0.14, 66], [1.5, -0.15, -0.05, -8], [3.1, -0.13, -0.05]),
    ...both((m) => [[0, loose(m)], [0.3, loose(m)], [0.88, takes(m, 5)], [1.05, takes(m, 14)], [1.65, held(m)], [1.85, held(m)], [2.35, inside(m, 0)], [2.52, inside(m, 0, 0)], [2.8, inside(m, 0.35, 5)], [seconds, loose(m)]]),
  }));
}

// -- Somebody who can't move ----------------------------------------------------

{
  // The body lies across in front of the box. A first try gets it as far as the knees and loses it again. The second one ends on the chest, and it tips over the edge at 4.95 seconds.
  const [seconds, ahead, box] = [6.6, 0.42, 1.05];
  const [tips, lands] = [4.95, 5.3];
  // Where the middle of the body is: up and ahead of the soldier.
  const lifts = keys([0, [0.14, ahead]], [1.2, [0.14, ahead]], [1.6, [0.36, ahead - 0.02]], [1.85, [0.4, ahead - 0.03]], [2.1, [0.15, ahead]], [2.75, [0.14, ahead]], [3.2, [0.48, ahead - 0.06]], [3.45, [0.5, ahead - 0.06]], [3.9, [0.98, ahead - 0.04]], [4.4, [0.96, ahead]], [4.7, [0.94, ahead + 0.12]], [tips, [0.88, box - 0.24]], [lands, [0.2, box]], [lands + 0.12, [0.25, box]], [lands + 0.25, [0.18, box]]);
  // How much it hangs in the arms instead of lying there.
  const sags = keys([1.15, [0]], [1.6, [0.7]], [1.85, [0.8]], [2.1, [0]], [2.75, [0]], [3.2, [0.9]], [3.6, [1]], [tips, [1]], [lands, [0.2]], [lands + 0.3, [0]]);
  const body = (time) => {
    const [y, z] = lifts(time);
    const [t] = sags(time);
    const sway = wave(time / 0.9) * t;
    const place = [0, y, 0.1];
    const hanging = {
      place: above(place), hips: [-78, 0, sway * 4], spine: [10, 0, 0], chest: [8, 0, 0], neck: [-26, 0, sway * 8], head: [-34, 10, sway * 10],
      leftFoot: { at: [0.12, y - 0.36, 0.66 + sway * 0.03], turn: [-10, 10], knee: [0.1, 1, 0.4], toes: 0 }, rightFoot: { at: [-0.12, y - 0.4, 0.62 - sway * 0.03], turn: [-6, -12], knee: [-0.1, 1, 0.4], toes: 0 },
      leftHand: world({ at: [0.24, y + 0.16, -0.18], fingers: [-0.8, -0.3, 0.5], palm: [0, -1, 0], elbow: [1, 0, 0], fist: 28 }), rightHand: world({ at: [-0.3, y - 0.4, -0.28 + sway * 0.05], fingers: [0, -1, 0.1], palm: [1, 0, 0], elbow: [-1, 0, 0], fist: 28 }),
    };
    const lies = moved(ON_BACK, [0, y - 0.14, 0]);
    // It is turned by 90 degrees, so ahead for the soldier is to its right.
    return moved(blended(lies, hanging, t), [-(z - ahead), 0, 0]);
  };
  const travel = [-(box - ahead), 0];
  make("lift-body-into-box-lifted", { part: "whole", seconds, travel, next: "lying-on-back", blend: 0.3 }, travelling(seconds, travel, body));

  const under = (m) => (time) => {
    const [y, z] = lifts(time);
    // The left arm is under the knees, and the right one under the back.
    return world({ at: [m > 0 ? 0.44 : -0.34, y - 0.11, z + 0.06], fingers: [-m * 0.25, 0.25, 1], palm: [0, 1, -0.2], elbow: [m, -0.5, -0.5], fist: 20 });
  };
  const wipes = (x) => ({ at: [x, 1.63, 0.14], fingers: [0.95, 0.2, 0], palm: [0, 0, -1], elbow: [-1, -0.3, 0.2], fist: 15 });
  const wide = (m) => ({ at: [m * 0.42, 1.05, 0.2], fingers: [m * 0.4, 0, 0.8], palm: [0, -1, 0], elbow: [m, -0.5, -0.5], fist: 5 });
  const hangs = (m) => [[0, loose(m)], [0.5, loose(m)], [1.1, under(m)], [1.95, under(m)], [2.2, wide(m)], [2.6, under(m)], [tips, under(m)], [tips + 0.15, world({ at: [m * 0.3, 0.86, 0.98], fingers: [0, 0.1, 1], palm: [0, -0.8, 0.5], elbow: [m, -0.3, -0.5], fist: 5 })]];
  make("lift-body-into-box", { ...once(seconds), partners: [{ animation: "lift-body-into-box-lifted", at: [0, ahead], turn: 90 }] }, acting({
    place: [[0, UP], [0.4, [0, 0.82, 0]], [1.1, [0, 0.44, -0.12]], [1.6, [0, 0.6, -0.16]], [1.85, [0.03, 0.62, -0.2]], [2.1, [0, 0.52, -0.22]], [2.6, [0, 0.43, -0.12]], [2.9, [0, 0.43, -0.13]], [3.2, [0, 0.52, -0.12]], [3.45, [0, 0.52, -0.12]], [3.9, [0.03, 0.8, -0.12]], [4.4, [-0.03, 0.78, -0.12]], [tips, [0, 0.8, 0.14]], [lands, [0, 0.79, 0.12]], [5.7, [0, 0.8, 0]], [seconds, UP]],
    moves: [[0, STANDS], [0.4, [6, 6, 20, 0, 0]], [1.1, [50, 18, -16, 0, 0]], [1.6, [34, 14, -26, 0, 4]], [1.85, [30, 10, -34, 0, -5]], [2.1, [44, 16, 6, 0, 0]], [2.6, [50, 18, -16, 0, 0]], [2.9, [48, 16, -26, 0, 0]], [3.2, [32, 12, -28, 0, 0]], [3.45, [30, 10, -30, 0, 3]], [3.9, [-6, -4, -20, 0, -4]], [4.4, [-7, -6, -10, 0, 5]], [tips, [28, 14, -14, 0, 0]], [lands, [24, 12, 12, 0, 0]], [5.7, [6, 10, 8, 0, 0]], [6.1, [-3, -3, -12, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, [0.13, -0.05], [0.8, 0.24, 0.04, 20], [2.3, 0.26, -0.04, 20], [4.2, 0.2, 0.04, 12], [4.85, 0.18, 0.34, 8], [6.2, 0.13, -0.05]),
    rightFoot: treads(-1, [-0.13, -0.05], [0.95, -0.22, -0.06, -20], [2.1, -0.24, -0.3, -20], [2.7, -0.22, -0.08, -20], [4.5, -0.2, -0.02, -12], [5.9, -0.13, -0.05]),
    leftHand: [...hangs(1), [5.6, wide(1)], [seconds, loose(1)]],
    rightHand: [...hangs(-1), [5.75, wipes(-0.1)], [6, wipes(0.04)], [seconds, loose(-1)]],
  }));
}

// -- Somebody who doesn't want to ------------------------------------------------

{
  // Two hands on the chest at 0.6 seconds. The edge of the box catches the knees, and it goes down into it bottom first with the feet up in the air. Then a leg is pushed down after it.
  const [seconds, apart, shoves, box] = [3.4, 0.72, 0.6, 1.6];
  // The victim looks at the soldier, and the box is behind it: 0.88 m to its middle, and 0.43 to its edge.
  const [travel, middle] = [[0, -(box - apart) + 0.02], -(box - apart)];
  const stuck = (time) => {
    const kick = (m) => wave(time / 0.8, m > 0 ? 0 : 0.5);
    const grabs = (m) => world({ at: [m * 0.5, 0.52, middle + 0.02 + kick(m) * 0.02], fingers: [m * 0.6, -0.5, 0.2], palm: [0, -1, 0], elbow: [m, 0.5, -0.5], fist: 30 });
    return {
      place: above([0, 0.24 + wave(time / 0.8) * 0.012, middle - 0.08]), hips: [-42, 0, wave(time / 1.6) * 4], spine: [22, 0, 0], chest: [20, wave(time / 1.6) * 8, 0], neck: [6, 0, 0], head: [8 + wave(time / 0.8) * 5, wave(time / 1.6) * 16, 0],
      leftFoot: { at: [0.17, 0.66 + kick(1) * 0.12, middle + 0.72 + kick(1) * 0.04], turn: [-34 - kick(1) * 16, 12], knee: [0.3, 1, 0.1], toes: 0 }, rightFoot: { at: [-0.17, 0.66 + kick(-1) * 0.12, middle + 0.72 + kick(-1) * 0.04], turn: [-34 - kick(-1) * 16, -12], knee: [-0.3, 1, 0.1], toes: 0 },
      leftHand: grabs(1), rightHand: grabs(-1),
    };
  };
  const loop = 3.2;
  make("stuck-in-box", { part: "whole", seconds: loop, repeats: true, blend: 0.3 }, (time) => moved(stuck(time), [0, 0, -travel[1]]));
  const flails = (m, up) => ({ at: [m * 0.46, 1.45 + up, 0.2], fingers: [m * 0.7, 0.6, 0.5], palm: [0, -0.4, 1], elbow: [m, -0.5, 0], fist: 5 });
  const wards = (m) => ({ at: [m * 0.2, 1.32, 0.3], fingers: [0, 0.9, 0.3], palm: [0, 0, 1], elbow: [m, -0.8, 0], fist: 0 });
  const falls = acting({
    place: [[0, UP], [0.35, [0, 0.83, -0.02]], [shoves, [0, 0.83, -0.02]], [0.85, [0, 0.8, -0.26]], [1.15, [0, 0.68, -0.58]], [1.45, [0, 0.26, middle - 0.06]], [1.55, [0, 0.3, middle - 0.08]], [1.75, [0, 0.24, middle - 0.08]], [seconds, [0, 0.24, middle - 0.08]]],
    moves: [[0, STANDS], [0.35, [-4, -4, -6, 0, 0]], [shoves, [-3, -2, -4, 0, 0]], [0.8, [8, 10, 20, 0, 0]], [1.15, [-14, 6, 20, 0, 0]], [1.45, [-46, 18, 26, 0, 0]], [1.6, [-40, 24, -4, 0, 0]], [1.9, [-42, 22, 14, 0, 0]], [2.3, [-42, 22, 10, 14, 0]], [2.5, [-46, 30, 40, 0, 0]], [2.8, [-44, 26, 26, 0, 0]], [seconds, [-42, 21, 14, 0, 0]]],
    leftFoot: [...treads(1, [0.13, -0.05], [0.95, 0.15, -0.3, 8]), [1.2, { at: [0.15, 0.13, -0.32], turn: [-20, 8] }], [1.5, { at: [0.17, 0.72, middle + 0.78], turn: [-50, 12], knee: [0.3, 1, 0.1] }], [1.8, { at: [0.17, 0.66, middle + 0.72], turn: [-34, 12], knee: [0.3, 1, 0.1] }]],
    rightFoot: [...treads(-1, [-0.13, -0.05], [0.8, -0.14, -0.26, -8]), [1.15, { at: [-0.14, 0.12, -0.28], turn: [-14, -8] }], [1.42, { at: [-0.17, 0.6, middle + 0.76], turn: [-46, -12], knee: [-0.3, 1, 0.1] }], [1.6, { at: [-0.17, 0.82, middle + 0.74], turn: [-60, -12], knee: [-0.3, 1, 0.1] }], [1.95, { at: [-0.17, 0.66, middle + 0.72], turn: [-34, -12], knee: [-0.3, 1, 0.1] }]],
    leftHand: [[0, loose(1)], [0.35, wards(1)], [shoves, wards(1)], [0.85, flails(1, 0)], [1.1, flails(1, 0.3)], [1.35, flails(1, 0.1)], [1.75, stuck(0).leftHand]],
    rightHand: [[0, loose(-1)], [0.4, wards(-1)], [shoves, wards(-1)], [0.8, flails(-1, 0.1)], [1.05, flails(-1, 0)], [1.3, flails(-1, 0.3)], [1.7, stuck(0).rightHand]],
  });
  make("shove-into-box-shoved", { part: "whole", seconds, travel, next: "stuck-in-box", blend: 0.2 }, travelling(seconds, travel, landing(falls, 2.9, seconds, stuck(0))));

  const chest = (m, z) => world({ at: [m * 0.13, 1.3, z - 0.1], fingers: [0, 0.8, 0.6], palm: [0, -0.4, 1], elbow: [m, -0.6, -0.2], fist: 0 });
  const back = (m) => ({ at: [m * 0.2, 1.22, 0.16], fingers: [0, 0.8, 0.6], palm: [0, -0.3, 1], elbow: [m, -0.7, -0.6], fist: 5 });
  const shin = (y) => world({ at: [-0.16, y, 1], fingers: [0.1, -0.1, 1], palm: [0, -1, 0.1], elbow: [-1, 0.4, -0.3], fist: 20 });
  const rim = world({ at: [0.3, 0.55, 1.08], fingers: [-0.2, 0, 1], palm: [0, -1, 0], elbow: [1, 0.3, -0.5], fist: 20 });
  make("shove-into-box", { ...once(seconds), blend: 0.15, partners: [{ animation: "shove-into-box-shoved", at: [0, apart], turn: 180 }] }, acting({
    place: [[0, UP], [0.35, [0, 0.79, -0.08]], [shoves, [0, 0.76, 0.18]], [0.85, [0, 0.77, 0.34]], [1.4, [0, 0.8, 0.3]], [2, [0.02, 0.72, 0.48]], [2.6, [0.02, 0.7, 0.5]], [3, [0, 0.8, 0.2]], [seconds, UP]],
    moves: [[0, STANDS], [0.35, [-2, 0, -4, 0, 0]], [shoves, [20, 8, -20, 0, 0]], [0.85, [28, 10, -24, 0, 0]], [1.4, [8, 6, 6, 0, 0]], [2, [44, 16, -14, 0, 0]], [2.25, [40, 14, -14, 0, 0]], [2.5, [50, 18, -12, 0, 0]], [3, [10, 6, 10, 0, 0]], [seconds, STANDS]],
    leftFoot: treads(1, [0.13, -0.05], [0.58, 0.14, 0.34, 8], [1.8, 0.17, 0.62, 10], [2.95, 0.14, 0.2, 8], [3.35, 0.13, -0.05]),
    rightFoot: treads(-1, [-0.13, -0.05], [1, -0.16, 0.12, -14], [3.15, -0.13, -0.05]),
    leftHand: [[0, loose(1)], [0.35, back(1)], [shoves, chest(1, apart - 0.08)], [0.75, chest(1, apart + 0.12)], [1.3, back(1)], [1.9, rim], [2.6, rim], [seconds, loose(1)]],
    rightHand: [[0, loose(-1)], [0.35, back(-1)], [shoves, chest(-1, apart - 0.08)], [0.75, chest(-1, apart + 0.12)], [1.4, back(-1)], [2.1, shin(0.86)], [2.28, shin(0.92)], [2.5, shin(0.74)], [2.65, shin(0.77)], [seconds, loose(-1)]],
  }));
}
