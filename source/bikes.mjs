// On a scooter and motorbikes. All are mounted from their left side. The sizes are those of a common model of each.
import { above, add, keys, make, step, track, travelling, wave, world } from "./rig.mjs";
import { carried, handOver, LOOSE, mixed, moved } from "./together.mjs";

const NO_GUN = [[0, "side"]];
/** From the feet of whoever stands beside it to the middle of the bike, in metres. */
const BESIDE = -0.55;
const STAND = { place: above([0, 0.84, 0]), hips: [0, 0, 0], spine: [1, 0, 0], chest: [1, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] };
const foot = (x, y, z, pitch = 0, knee = [0, 0.4, 1]) => ({ at: [x, y, z], turn: [pitch, x > 0 ? 8 : -8], knee: [Math.sign(x) * 0.25 + knee[0], knee[1], knee[2]], toes: 0 });

/** Bikes with their middle at 0. `rest` is where a foot is while riding, `over` how the right foot gets to the other side, and `ground` how both stand beside the bike: the height of the ankle, and degrees that the toes point down. */
const grips = (x, y, z) => (m) => ({ at: [m * x, y, z], fingers: [-m * 0.1, -0.15, 1], palm: [0, -1, -0.1], elbow: [m, -0.55, -0.4], fist: 60 });
/** Over the back of the seat, with the knee bent to the side. `high` is where the foot is then. */
function motorbike({ sits, grip, high, ground = [0.1, 0] }) {
  const peg = (m) => foot(m * 0.21, 0.42, -0.07, 0, [0, 0, 1]);
  const down = foot(-0.32, ground[0], -0.08, ground[1]);
  return {
    seconds: 2.7, sits, grip, rest: peg, lean: 26, ground,
    over: [[0.7, foot(0.36, 0.45, -0.5, 50, [-0.3, 0, 1])], [0.95, foot(0.08, high, -0.6, 55, [-1, 0.2, 0.6])], [1.2, foot(-0.3, high - 0.18, -0.42, 40, [-1, 0.2, 0.7])], [1.5, down], [1.95, down], [2.12, foot(-0.3, 0.47, -0.1)], [2.3, peg(-1)]],
  };
}
const BIKES = {
  scooter: {
    seconds: 2.3, ground: [0.1, 0], sits: { place: above([0, 0.89, -0.2]), hips: [2, 0, 0], spine: [5, 0, 0], chest: [6, 0, 0], neck: [-5, 0, 0], head: [-4, 0, 0] },
    grip: grips(0.29, 1.11, 0.255), rest: (m) => foot(m * 0.13, 0.465, 0.04),
    // Through the gap ahead of the seat.
    over: [[0.7, foot(0.3, 0.5, 0.05, 25)], [0.95, foot(0.04, 0.9, 0.12, 15)], [1.25, foot(-0.27, 0.45, 0.08)], [1.42, foot(-0.29, 0.1, -0.05)], [1.62, foot(-0.29, 0.1, -0.05)], [1.8, foot(-0.24, 0.52, 0)], [2, foot(-0.13, 0.465, 0.04)]],
    lean: 10,
  },
  motorbike: motorbike({ sits: { place: above([0, 0.91, -0.2]), hips: [12, 0, 0], spine: [11, 0, 0], chest: [10, 0, 0], neck: [-12, 0, 0], head: [-14, 0, 0] }, grip: grips(0.31, 1.11, 0.375), high: 1.03 }),
  // So tall that only toes reach the ground.
  "dirt-bike": motorbike({ sits: { place: above([0, 0.97, -0.17]), hips: [8, 0, 0], spine: [9, 0, 0], chest: [9, 0, 0], neck: [-9, 0, 0], head: [-12, 0, 0] }, grip: grips(0.28, 1.145, 0.365), high: 1.1, ground: [0.19, 38] }),
  // Low, and leaning back.
  cruiser: motorbike({ sits: { place: above([0, 0.81, -0.32]), hips: [8, 0, 0], spine: [13, 0, 0], chest: [12, 0, 0], neck: [-13, 0, 0], head: [-14, 0, 0] }, grip: grips(0.31, 1.06, 0.275), high: 1.08 }),
};
for (const [bike, { seconds, sits, grip, rest, over, lean, ground: [ankle, toes] }] of Object.entries(BIKES)) {
  make(`ride-${bike}`, { part: "whole", seconds: 6, repeats: true, blend: 0.3, gun: NO_GUN }, (time) => {
    // Sways into slight bends, and looks where it goes.
    const bends = wave(time / 6);
    const bump = wave(time / 0.75) * 0.004 + wave(time / 0.5) * 0.003;
    const glance = keys([0, [0]], [3.6, [0]], [3.9, [38]], [4.4, [38]], [4.7, [0]], [6, [0]])(time)[0];
    return { ...sits, place: add(sits.place, [0, bump, 0]), spine: add(sits.spine, [0, bends * 2, bends * 2]), chest: add(sits.chest, [bump * 200, bends * 2, 0]), neck: add(sits.neck, [0, glance * 0.35, -bends]), head: add(sits.head, [0, glance * 0.65 + bends * 5, -bends * 2]), leftFoot: rest(1), rightFoot: rest(-1), leftHand: world(grip(1)), rightHand: world(grip(-1)) };
  });

  // Takes hold of it, gets the right leg across, sits down with both feet on the ground, and puts them up.
  const travel = [BESIDE, 0];
  const at = ({ at: [x, y, z], ...others }) => ({ ...others, at: [x + BESIDE, y, z] });
  const [crosses, lands] = [over[0][0] - 0.2, over[3][0]];
  const sitting = { ...sits, place: add(sits.place, [BESIDE, 0, 0]) };
  const ground = step(0.13, -0.05, 0, 0, 6);
  const right = track([0, { ...step(-0.13, -0.05, 0, 0, -6), toes: 0 }], [crosses - 0.1, { ...step(-0.13, -0.05, 0, 0, -6), toes: 0 }], ...over.map(([time, thing]) => [time, at(thing)]), [seconds, at(rest(-1))]);
  // The left foot steps closer once the other one stands, and goes up last.
  const near = at(foot(0.29, ankle, -0.06, toes));
  const left = track([0, { ...ground, toes: 0 }], [lands, { ...ground, toes: 0 }], [lands + 0.12, { ...near, at: [(ground.at[0] + near.at[0]) / 2, 0.15, -0.03] }], [lands + 0.24, near], [seconds - 0.45, near], [seconds - 0.25, at({ ...rest(1), at: add(rest(1).at, [0.07, 0.06, -0.02]) })], [seconds - 0.05, at(rest(1))]);
  const shifts = keys([0, [0]], [crosses, [0.05]], [lands, [0.8]], [lands + 0.3, [1]]);
  const leans = keys([0, [0, 0, 0]], [0.4, [lean, -14, 24]], [over[1][0], [lean + 8, -16, 14]], [lands, [8, -4, 8]], [lands + 0.35, [0, 0, 6]], [seconds, [0, 0, 0]]);
  const [takesLeft, takesRight] = [keys([0.1, [0]], [0.45, [1]]), keys([lands - 0.35, [0]], [lands + 0.05, [1]])];
  const getsOn = (time) => {
    const [lean_, side, nod] = leans(time);
    const pose = mixed(STAND, sitting, shifts(time)[0]);
    pose.place = add(pose.place, [0, -Math.abs(lean_) * 0.001, 0]);
    pose.spine = add(pose.spine, [lean_ * 0.5, side * 0.5, -side * 0.6]);
    pose.chest = add(pose.chest, [lean_ * 0.5, side * 0.5, -side * 0.6]);
    pose.neck = add(pose.neck, [nod * 0.4, 0, 0]);
    pose.head = add(pose.head, [nod * 0.6, 0, 0]);
    const hand = (m, side_, t) => handOver(carried(pose, { ...LOOSE[side_], fist: 25 + t * 35 }), at(grip(m)), t);
    return { ...pose, leftFoot: left(time), rightFoot: right(time), leftHand: hand(1, "leftHand", takesLeft(time)[0]), rightHand: hand(-1, "rightHand", takesRight(time)[0]) };
  };
  make(`get-on-${bike}`, { part: "whole", seconds, travel, next: `ride-${bike}`, blend: 0.25, gun: NO_GUN }, travelling(seconds, travel, getsOn));
  // The same way back.
  const back = [-BESIDE, 0];
  make(`get-off-${bike}`, { part: "whole", seconds, travel: back, next: "idle", blend: 0.25, gun: NO_GUN }, travelling(seconds, back, (time) => moved(getsOn(seconds - time), [-BESIDE, 0, 0])));
}
