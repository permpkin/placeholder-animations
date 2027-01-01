// Small things on the ground that somebody picks up with the left hand, while the gun stays in the right one or hangs at the side.
import { above, add, keys, make, step, track, world } from "./rig.mjs";
import { handOver, inWorld, LOOSE, mixed } from "./together.mjs";

const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const LEFT = { ...step(0.13, -0.05, 0, 0, 6), knee: [0, 0, 1], toes: 0 };
const RIGHT = { ...step(-0.13, -0.05, 0, 0, -6), knee: [0, 0, 1], toes: 0 };
/** Out of the way while it bends down. */
const GUN = { at: [-0.24, 1.08, 0.02], along: [0.1, -0.85, 0.5], elbow: [-0.7, -1, -0.8] };

/** Where the thing lies, and the seconds at which the hand closes around it. The previewer has the same. */
const THERE = [0.14, 0, 0.42];
const TAKES = 1.05;
/** The wrist above it, with the fingers down. */
const PINCHES = (lift, fist) => world({ at: add(THERE, [0.02, 0.13 + lift, -0.05]), fingers: [-0.1, -0.9, 0.35], palm: [-0.4, -0.3, -0.8], elbow: [0.9, 0, -0.3], fist });
const LOW = { place: above([0.02, 0.5, -0.08]), hips: [42, -8, 0], spine: [18, 0, -4], chest: [16, 0, -4], neck: [2, 8, 0], head: [4, 8, 0] };
const PLANTED = { ...step(0.16, 0.12, 0, 0, 10), knee: [0.2, 0, 1], toes: 0 };
const KNEELS = { at: [-0.15, 0.17, -0.32], turn: [58, -6], knee: [-0.35, -0.2, 1], toes: -50 };

/** Sees it, goes down on one side, takes it, and comes up again by `up`. `after` are its hands, turns and feet from then on. */
function finds(name, { seconds, up, hand, moves, hips, feet = [[], []], right = null, gun }) {
  const down = keys([0.3, [0]], [0.95, [1]], [TAKES + 0.1, [1]], [up, [0]]);
  const looks = keys([0, [0, 0, 0, 0, 0]], [0.3, [2, 3, 22, 10, 0]], [0.95, [0, 0, 0, 0, 0]], [TAKES + 0.1, [0, 0, 0, 0, 0]], ...moves, [seconds, [0, 0, 0, 0, 0]]);
  const place = keys([0, [0, 0, 0]], [up, [0, 0, 0]], ...hips, [seconds, [0, 0, 0]]);
  const left = track([0, LEFT], [0.35, LEFT], [0.52, { ...step(0.15, 0.05, 0.06, 4, 8), knee: [0.1, 0, 1], toes: 0 }], [0.7, PLANTED], [up - 0.3, PLANTED], [up - 0.12, { ...step(0.15, 0.04, 0.05, 4, 8), knee: [0.1, 0, 1], toes: 0 }], [up, LEFT], ...feet[0]);
  const back = track([0, RIGHT], [0.4, RIGHT], [0.95, KNEELS], [TAKES + 0.15, KNEELS], [up - 0.1, RIGHT], ...feet[1]);
  const [reaches, brings] = [keys([0.35, [0]], [0.9, [1]]), keys([TAKES + 0.08, [0]], [up, [1]])];
  const closes = keys([0.85, [0]], [TAKES, [1]]);
  const carries = track(...hand);
  make(name, { part: "whole", seconds, next: "idle", blend: 0.3, gun }, (time) => {
    const [t] = down(time);
    const [lean, bend, nod, look, tilt] = looks(time);
    const pose = { ...mixed(STAND, LOW, t), leftFoot: left(time), rightFoot: back(time), ...(right ? { rightHand: right(time) } : { gun: GUN }) };
    pose.place = add(pose.place, place(time));
    pose.hips = add(pose.hips, [lean, 0, tilt * 0.3]);
    pose.spine = add(pose.spine, [bend * 0.5, look * 0.1, tilt * 0.3]);
    pose.chest = add(pose.chest, [bend * 0.5, look * 0.15, tilt * 0.4]);
    pose.neck = add(pose.neck, [nod * 0.4, look * 0.3, 0]);
    pose.head = add(pose.head, [nod * 0.6, look * 0.45, 0]);
    const [closed] = closes(time);
    const there = PINCHES(0.06 * (1 - reaches(time)[0]) + 0.03 * (1 - closed), 5 + closed * 50);
    pose.leftHand = handOver(handOver(inWorld(pose, LOOSE.leftHand), there, reaches(time)[0]), inWorld(pose, carries(time)), brings(time)[0]);
    pose.leftHand.fist = time < TAKES ? there.fist : (carries(time).fist ?? 50);
    return pose;
  });
}

{
  // Turns it over in front of the eyes, and puts it into a pocket at the hip at 3.15 seconds.
  const seconds = 3.8;
  const seen = { at: [0.12, 1.3, 0.3], fingers: [-0.5, 0.75, 0.4], palm: [-0.5, 0.1, -0.85], elbow: [0.8, -1, 0], fist: 55 };
  const turned = { ...seen, at: [0.1, 1.33, 0.3], fingers: [-0.8, 0.5, 0.3], palm: [-0.1, 0.8, -0.6] };
  const pocket = { at: [0.235, 0.98, 0.1], fingers: [-0.15, -1, 0.1], palm: [-1, 0, 0], elbow: [0.8, 0.1, -1], fist: 45 };
  const hangs = { ...LOOSE.leftHand };
  finds("pick-up-small", {
    seconds, up: 1.8, gun: [[0, "right"]],
    hand: [[TAKES, seen], [1.95, seen], [2.3, turned], [2.6, turned], [2.98, { ...pocket, at: add(pocket.at, [0.05, 0.1, 0]) }], [3.15, pocket], [3.3, { ...pocket, fist: 10 }], [seconds, { ...hangs, fist: 25 }]],
    moves: [[1.8, [0, 2, 20, 8, 0]], [2.3, [0, 3, 22, 14, -4]], [2.6, [0, 2, 20, 8, 4]], [2.98, [0, 4, 24, 26, -4]], [3.2, [0, 4, 22, 24, -4]], [3.45, [0, 0, -4, 0, 0]]],
    hips: [[2.3, [-0.02, 0, 0]], [3.1, [-0.03, -0.01, 0]]],
  });
}
{
  // Looks closer, sniffs at 2.4 seconds, and knows. Holds it far away and fans the air, drops it at 4.9, shakes the hand, wipes it on the trousers, and shrugs it off.
  const [seconds, sniffs, drops] = [7.6, 2.4, 4.9];
  const seen = { at: [0.12, 1.28, 0.3], fingers: [-0.5, 0.75, 0.4], palm: [-0.5, 0.1, -0.85], elbow: [0.8, -1, 0], fist: 55 };
  const nose = { ...seen, at: [0.1, 1.4, 0.24] };
  const far = { at: [0.56, 1.3, 0.17], fingers: [0.85, 0.1, 0.35], palm: [0, -1, 0], elbow: [0.5, -1, -0.3], fist: 50 };
  const opened = { ...far, fist: "open" };
  const shaken = (m) => ({ at: [0.42, 1.08 + m * 0.05, 0.24], fingers: [0.35, -0.6 + m * 0.7, 0.6], palm: [0, -1, -0.3], elbow: [0.8, -0.6, -0.5], fist: 0 });
  const thigh = (low) => ({ at: [0.225, 0.98 - low, 0.06 + low * 0.2], fingers: [-0.05, -1, 0.15], palm: [-1, 0, 0], elbow: [0.8, 0.1, -1], fist: -10 });
  const hangs = { ...LOOSE.leftHand };
  const sling = { at: [-0.3, 0.95, 0.03], fingers: [0, -1, 0.1], palm: [1, 0, 0], elbow: [-0.6, 0, -1], fist: 25 };
  const fan = (m) => ({ at: [-0.1 + m * 0.07, 1.45, 0.29], fingers: [0.2 + m * 0.5, 0.9, 0.2], palm: [0.9, 0, -0.4], elbow: [-0.9, -1, 0.1], fist: "flat" });
  const fans = Array.from({ length: 12 }, (_, i) => [3.1 + i * 0.14, fan(i % 2 ? 1 : -1)]);
  finds("pick-up-poo", {
    seconds, up: 1.8, gun: [[0, "side"], [seconds - 0.3, "right"]],
    hand: [[TAKES, seen], [1.85, seen], [2.2, nose], [sniffs + 0.06, nose], [sniffs + 0.3, far], [drops - 0.05, { ...far, at: add(far.at, [0, 0.03, 0]) }], [drops + 0.1, opened], [5.15, shaken(1)], [5.27, shaken(-1)], [5.39, shaken(1)], [5.51, shaken(-1)], [5.63, shaken(1)], [5.95, thigh(0)], [6.12, thigh(0.1)], [6.28, thigh(0)], [6.45, thigh(0.1)], [6.6, thigh(0.02)], [7.1, hangs]],
    moves: [
      [1.8, [0, 2, 20, 8, 0]], [2.2, [2, 8, 16, 6, 0]], [sniffs, [2, 9, 10, 6, 0]], [sniffs + 0.06, [2, 9, 10, 6, 0]], [sniffs + 0.24, [-5, -12, -22, -24, 10]], [2.95, [-3, -6, -8, -34, 12]], [3.5, [-3, -5, -6, -26, 10]], [4.1, [-3, -6, -4, 34, 10]], [4.4, [-3, -6, -8, -34, 12]],
      [drops, [0, -2, 4, 40, 6]], [5.3, [2, 4, 14, 30, 0]], [5.95, [2, 7, 20, 20, -4]], [6.55, [2, 7, 18, 18, -4]], [6.85, [0, -2, -8, -28, 0]], [7.15, [0, 0, 2, 16, 0]],
    ],
    hips: [[sniffs + 0.06, [0, 0, 0.02]], [sniffs + 0.26, [-0.05, -0.03, -0.12]], [2.9, [-0.05, -0.01, -0.12]], [5.8, [-0.04, -0.02, -0.12]], [6.5, [-0.02, -0.01, -0.05]], [7, [0, 0, 0]]],
    // A step back from it.
    feet: [[[6.5, LEFT]], [[sniffs + 0.06, RIGHT], [sniffs + 0.18, { ...step(-0.17, -0.18, 0.05, 4, -12), knee: [0, 0, 1], toes: 0 }], [sniffs + 0.32, { ...step(-0.19, -0.32, 0, 0, -16), knee: [0, 0, 1], toes: 0 }], [6.6, { ...step(-0.19, -0.32, 0, 0, -16), knee: [0, 0, 1], toes: 0 }], [6.78, { ...step(-0.16, -0.18, 0.05, 6, -10), knee: [0, 0, 1], toes: 0 }], [6.95, RIGHT]]],
    right: track([0, sling], [sniffs + 0.1, sling], [2.9, fan(-1)], ...fans, [5.15, sling]),
  });
}
