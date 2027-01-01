// What two people do with each other while nothing is wrong, face to face. The second one is always `<name>-other`, and what both do alike is made once.
import { add, animations, keys, make, step, wave, world } from "./rig.mjs";
import { hand, stands, whole } from "./moments.mjs";
import { again, gunUntil, LOOSE, treads } from "./together.mjs";
import "./signals.mjs";
import "./barracks.mjs";
import "./drills.mjs";

const STILL = [0, 1, 0, 0, 0];
/** Whoever is spoken to, `far` metres ahead, looks back. */
const facing = (name, far) => [{ animation: `${name}-other`, at: [0, far], turn: 180 }];
/** Two who may do different things. */
function pair(name, seconds, far, first, second = first, facts = {}) {
  whole(name, seconds, first, { ...facts, partners: facing(name, far) });
  whole(`${name}-other`, seconds, second, facts);
}
const GOES_ON = { repeats: true, gun: [[0, "side"]], blend: 0.3 };
/** The other one does what somebody does alone, some seconds later. */
const later = (name, delay) => (time) => animations[name].poseAt((time + delay) % animations[name].seconds);
/** What repeats alone, done by two, for as many rounds as make a round for both. */
function alike(name, far, first, second = first, delay = 0) {
  const { seconds } = animations[first];
  const facts = { part: "whole", seconds, ...GOES_ON };
  make(name, { ...facts, partners: facing(name, far) }, animations[first].poseAt);
  make(`${name}-other`, facts, later(second, delay));
}

{
  // The right hands meet between the two and go up and down three times.
  const [seconds, far, meets, lets] = [2.8, 0.82, 0.65, 2.05];
  const pumps = (time) => (time > meets && time < lets ? wave((time - meets) / 0.45) * 0.035 : 0);
  const held = (time) => world(hand([-0.015, 1.06 + pumps(time), far / 2 - 0.1], [0.12, 0.05, 1], [1, 0, 0], [-0.8, -0.9, -0.3], 32));
  const out = hand([-0.16, 1.08, 0.28], [0, 0.05, 1], [1, 0, 0], [-0.8, -0.9, -0.4], "flat");
  pair("handshake", seconds, far, {
    place: [[0, [0, 0.84, 0]], [meets, [0, 0.83, 0.04]], [lets, [0, 0.83, 0.04]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [meets, [6, 5, -4, 0, 0]], [1.2, [6, 5, 3, 0, 0]], [1.6, [6, 5, -4, 0, 0]], [lets, [5, 4, 2, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.38, out], [meets, held], [1, held], [1.5, held], [lets, held], [lets + 0.3, out], [seconds, LOOSE.rightHand]],
  });
}
{
  // Both step in. One arm goes over the shoulder and one below it, and the hand on the back pats twice.
  const [seconds, far, inside, leaves] = [4.4, 0.95, 0.95, 3.2];
  const ahead = 0.24;
  const pats = keys([1.4, [0]], [1.55, [1]], [1.7, [0]], [1.95, [1]], [2.1, [0]]);
  const opens = (m) => hand([m * 0.42, 1.32, 0.26], [m * 0.3, 0.1, 0.9], [-m, 0, 0.1], [m, -0.7, -0.2], "flat");
  // As seen from the one, the back of the other one is behind their middle.
  const back = far - ahead + 0.05;
  const over = (time) => world(hand([0.1, 1.38, back + pats(time)[0] * 0.05], [-0.75, -0.45, 0.1], [0, 0, -1], [1, 0.2, 0.2], 5));
  const under = () => world(hand([-0.16, 1.14, back], [0.9, 0.25, 0.1], [0, 0, -1], [-1, -0.4, 0.1], 5));
  pair("hug", seconds, far, {
    place: [[0, [0, 0.84, 0]], [0.75, [0, 0.83, ahead]], [leaves, [0, 0.83, ahead]], [4, [0, 0.84, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.5, [2, 1, -4, 0, 0]], [inside, [5, 3, 6, 26, -5]], [leaves, [5, 3, 6, 26, -5]], [leaves + 0.5, [0, 0, -2, 0, 0]], [seconds, STILL]],
    leftFoot: treads(1, [0.13, -0.05], [0.45, 0.13, 0.22], [3.95, 0.13, -0.05]), rightFoot: treads(-1, [0.13 * -1, -0.05], [0.8, -0.13, 0.14], [3.6, -0.13, -0.05]),
    left: [[0, LOOSE.leftHand], [0.5, opens(1)], [inside, over], [2, over], [leaves, over], [leaves + 0.35, opens(1)], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.5, opens(-1)], [inside, under], [leaves, under], [leaves + 0.35, opens(-1)], [seconds, LOOSE.rightHand]],
  });
}
{
  const [seconds, far, claps] = [2, 0.86, 0.72];
  const slap = world(hand([0, 1.58, far / 2 - 0.03], [0, 1, 0.08], [0.1, 0, 1], [-0.7, -0.8, -0.2], "flat"));
  const drawn = hand([-0.3, 1.62, -0.02], [-0.1, 1, -0.2], [0.2, 0, 1], [-1, -0.5, -0.3], "flat");
  const through = world(hand([0.1, 1.28, far / 2 - 0.08], [0.2, -0.3, 1], [0.3, -1, 0], [-0.8, -0.8, -0.2], "flat"));
  pair("high-five", seconds, far, {
    place: [[0, [0, 0.84, 0]], [0.45, [0, 0.83, -0.03]], [claps, [0, 0.845, 0.08]], [1.1, [0, 0.83, 0.04]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.45, [-4, -3, -4, 0, 4]], [claps, [7, 6, -6, 0, -3]], [1.1, [7, 6, 0, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.45, drawn], [claps - 0.04, slap], [claps + 0.04, slap], [1.02, through], [seconds, LOOSE.rightHand]],
  });
}
{
  const [seconds, far, meets] = [1.8, 0.95, 0.7];
  const fist = world(hand([0, 1.18, far / 2 - 0.13], [0.05, 0, 1], [0, -1, 0], [-0.9, -0.7, -0.3], 80));
  const near = hand([-0.16, 1.16, 0.18], [0.1, 0.1, 1], [0, -1, 0], [-0.9, -0.8, -0.5], 80);
  pair("fist-bump", seconds, far, {
    place: [[0, [0, 0.84, 0]], [meets, [0, 0.83, 0.04]], [1.1, [0, 0.83, 0.02]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.4, [2, 1, 2, 0, 0]], [meets, [5, 5, -3, 0, 0]], [1.1, [2, 2, 7, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.42, near], [meets, fist], [meets + 0.08, fist], [1.05, near], [seconds, LOOSE.rightHand]],
  });
}
{
  // Whoever is saluted answers half a second later, and is the first to take the hand down.
  const { seconds: own, poseAt } = animations.salute;
  const seconds = own + 0.5;
  const facts = { part: "whole", seconds, next: "idle", gun: gunUntil(seconds) };
  make("salute-officer", { ...facts, partners: facing("salute-officer", 1.7) }, (time) => poseAt(time < 1.5 ? time : Math.max(1.5, time - 0.5)));
  make("salute-officer-other", facts, (time) => poseAt(Math.max(0, time - 0.5)));
}
{
  // Around each other with the guards up. Each strikes twice in a round, and the other one covers up against it.
  const [seconds, far] = [4.8, 1.05];
  const guard = (m) => hand([m * 0.12, 1.41, 0.2], [-m * 0.35, 0.85, 0.3], [-m, 0, -0.3], [m * 0.7, -1, 0], 76);
  const covers = (m) => hand([m * 0.09, 1.5, 0.19], [-m * 0.3, 0.95, 0], [-m * 0.2, 0, -1], [m * 0.5, -1, 0.2], 76);
  const jab = (m) => hand([m * 0.03, 1.42, 0.42], [-m * 0.1, 0, 1], [0, -1, 0], [m, -0.5, 0], 80);
  const fights = (strikes, takes) => {
    const [first, second] = strikes;
    const arm = (m, at) => again(seconds, [[0, guard(m)], ...[...[at].map((t) => [t, jab(m), 0.15, 0.3]), ...takes.map((t) => [t, covers(m), 0.12, 0.4])].sort((a, b) => a[0] - b[0]).flatMap(([t, to, before, after]) => [[t - before, guard(m)], [t, to], [t + 0.06, to], [t + after, guard(m)]]), [seconds - 0.02, guard(m)]]);
    const leans = keys([0, [0]], ...[...strikes.map((t) => [t, 1]), ...takes.map((t) => [t + 0.05, -1])].sort((a, b) => a[0] - b[0]).flatMap(([t, by]) => [[t - 0.2, [0]], [t, [by]], [t + 0.3, [0]]]), [seconds, [0]]);
    return {
      place: (time) => [wave(time / (seconds / 2)) * 0.04, 0.79 + Math.abs(wave(time / 0.8)) * 0.015, leans(time)[0] * 0.06], moves: (time) => [6 + leans(time)[0] * 6, 6 + leans(time)[0] * 3, -leans(time)[0] * 6, 0, wave(time / (seconds / 2)) * 4],
      leftFoot: [[0, stands(1, 0.13, 0.12, 4)]], rightFoot: [[0, stands(-1, 0.16, -0.2, 34)]], left: arm(1, first), right: arm(-1, second),
    };
  };
  pair("spar", seconds, far, fights([0.7, 1.25], [3.1, 3.65]), fights([3.1, 3.65], [0.7, 1.25]), GOES_ON);
}
{
  // Hand in hand, from one foot to the other. The two sway to the same side, so one of them is half a round ahead.
  const [seconds, far] = [3.2, 0.72];
  const sways = (from) => {
    const at = (time) => wave(time / seconds + from);
    const holds = (m) => (time) => world(hand([m * 0.27 + at(time) * 0.05, 1.12 + Math.abs(wave(time / (seconds / 2))) * 0.05, far / 2 - 0.07], [-m * 0.25, 0.1, 0.9], [-m * 0.6, m > 0 ? -0.8 : 0.8, 0], [m, -0.8, -0.2], 35));
    const foot = (m) => (time) => {
      const away = Math.max(0, -m * at(time));
      return { ...step(m * (0.14 - away * 0.03), -0.06, away * 0.05, away * 12, m * 8), knee: [m * 0.15, 0, 1] };
    };
    return {
      place: (time) => [at(time) * 0.07, 0.8 + Math.abs(at(time)) * 0.02, 0], moves: (time) => [2, 2, -2, at(time) * 8, -at(time) * 7],
      leftFoot: [[0, foot(1)]], rightFoot: [[0, foot(-1)]], left: [[0, holds(1)]], right: [[0, holds(-1)]],
    };
  };
  pair("dance-together", seconds, far, sways(0), sways(0.5), GOES_ON);
}
{
  // A look to each side, a hand at the mouth, and something for one ear only.
  const [seconds, far] = [4.6, 0.62];
  const shield = hand([-0.03, 1.5, 0.27], [0.35, 0.9, 0.15], [1, 0, 0.1], [-0.8, -1, 0], "flat");
  pair("whisper", seconds, far, {
    place: [[0, [0, 0.84, 0]], [1.2, [0, 0.83, 0]], [1.6, [0.13, 0.82, 0.07]], [3.6, [0.13, 0.82, 0.07]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.45, [2, 3, 0, 48, 0]], [0.8, [2, 3, 0, -44, 0]], [1.2, [3, 4, 0, 0, 0]], [1.6, [8, 8, 2, -14, -8]], [2.2, [8, 9, 5, -14, -8]], [2.8, [8, 8, 1, -14, -8]], [3.6, [8, 8, 3, -14, -8]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [1.15, LOOSE.rightHand], [1.6, shield], [3.5, shield], [seconds, LOOSE.rightHand]],
  }, {
    place: [[0, [0, 0.84, 0]], [1.3, [0, 0.84, 0]], [1.8, [0.06, 0.83, 0]], [3.6, [0.06, 0.83, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [1.3, STILL], [1.8, [2, 3, 4, 40, -6]], [2.7, [2, 3, 8, 40, -6]], [3.3, [2, 3, 4, 40, -6]], [3.8, [0, 0, -5, 0, 0]], [4.15, [1, 1, 8, 0, 0]], [seconds, STILL]],
  });
}
{
  // The papers change hands at 1.2 seconds, half of the way.
  const [seconds, far, gives] = [2.8, 0.92, 1.2];
  const between = (off) => world(hand([-0.01, 1.14, far / 2 - 0.12 + off], [0.1, 0.1, 1], [0.9, 0.4, 0], [-0.8, -0.9, -0.3], "pinch"));
  const pocket = hand([-0.1, 1.22, 0.14], [0.8, 0.2, 0.1], [0, 0, -1], [-1, -0.7, 0], "pinch");
  const reads = hand([-0.1, 1.24, 0.27], [0.35, 0.5, 0.6], [0.6, 0.4, -0.7], [-0.7, -1, -0.1], "pinch");
  pair("hand-over-papers", seconds, far, {
    place: [[0, [0, 0.84, 0]], [gives, [0, 0.83, 0.04]], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [0.5, [2, 4, 14, 0, 0]], [gives, [6, 5, -2, 0, 0]], [1.8, [3, 3, 4, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.35, pocket], [0.6, pocket], [gives - 0.1, between(0)], [gives + 0.15, between(0)], [1.8, LOOSE.rightHand], [seconds, LOOSE.rightHand]],
  }, {
    place: [[0, [0, 0.84, 0]], [gives, [0, 0.83, 0.03]], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [gives, [5, 5, 2, 0, 0]], [1.7, [2, 6, 18, 0, 0]], [2.3, [2, 6, 16, 0, 0]], [seconds, STILL]],
    right: [[0, LOOSE.rightHand], [0.55, LOOSE.rightHand], [gives - 0.05, between(0.01)], [gives + 0.15, between(0)], [1.65, reads], [2.35, reads], [seconds, LOOSE.rightHand]],
  });
}
{
  // A hand on the shoulder of somebody whose head hangs, and three slow pats.
  const [seconds, far] = [4.2, 0.78];
  const pats = keys([1.1, [0]], [1.3, [1]], [1.55, [0]], [1.8, [1]], [2.05, [0]], [2.3, [1]], [2.55, [0]]);
  const on = (time) => world(hand([0.17, 1.44 + pats(time)[0] * 0.05, far - 0.07], [-0.1, -0.1, 1], [0, -1, 0], [1, -0.7, 0], 12));
  pair("comfort", seconds, far, {
    place: [[0, [0, 0.84, 0]], [0.7, [0.02, 0.83, 0.05]], [3.2, [0.02, 0.83, 0.05]], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [0.7, [6, 6, 6, 0, -4]], [2, [6, 6, 8, 0, 6]], [3.2, [6, 6, 2, 0, -4]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.7, on], [1.6, on], [3.1, on], [seconds, LOOSE.leftHand]],
  }, {
    place: [[0, [0, 0.84, 0]], [0.6, [0, 0.82, 0]], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [0.5, [3, 9, 24, 0, 0]], [2.4, [3, 9, 26, 8, 0]], [3, [2, 5, 2, 0, 0]], [3.4, [1, 2, 10, 0, 0]], [seconds, STILL]],
  });
}
{
  // Slowly up and down with the eyes, hands on the back, a tug at the collar, and a nod. The other one doesn't move a muscle.
  const [seconds, far] = [7, 0.88];
  const behind = (m) => hand([m * 0.09, 1.01 - m * 0.01, -0.22], [-m * 0.95, -0.25, -0.1], [0, 0.1, -1], [m, 0, -0.7], 30);
  const collar = world(hand([0.02, 1.36, far - 0.24], [0.1, 0.3, 0.95], [0.7, -0.6, 0], [-0.9, -0.8, 0], "pinch"));
  const { left, right } = { left: [[0, hand([0.25, 0.93, 0], [0, -1, 0], [-1, 0, 0], [0.4, 0, -1], 45)]], right: [[0, hand([-0.25, 0.93, 0], [0, -1, 0], [1, 0, 0], [-0.4, 0, -1], 45)]] };
  pair("inspect-soldier", seconds, far, {
    place: [[0, [0, 0.84, 0]], [3.9, [0, 0.84, 0]], [4.3, [0, 0.83, 0.08]], [5.2, [0, 0.83, 0.08]], [5.8, [0, 0.84, 0]], [seconds, [0, 0.84, 0]]],
    moves: [[0, STILL], [0.8, [0, -1, -4, 0, 0]], [1.7, [3, 6, 32, 0, 0]], [2.6, [3, 5, 26, 12, 8]], [3.5, [1, 1, 0, -8, -6]], [4.3, [7, 6, 4, 0, 0]], [5.2, [7, 6, 4, 0, 0]], [5.8, [0, 0, -4, 0, 0]], [6.15, [0, 2, 12, 0, 0]], [6.5, STILL], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.6, behind(1)], [6.2, behind(1)], [seconds, LOOSE.leftHand]],
    right: [[0, LOOSE.rightHand], [0.6, behind(-1)], [3.7, behind(-1)], [4.35, collar], [4.6, add3(collar, -0.03)], [4.85, collar], [5.1, collar], [5.8, behind(-1)], [6.2, behind(-1)], [seconds, LOOSE.rightHand]],
  }, {
    place: [[0, [0, 0.84, 0]], [0.4, [0, 0.845, 0]], [6.4, [0, 0.845, 0]], [seconds, [0, 0.84, 0]]], moves: [[0, STILL], [0.4, [-1, -2, 1, 0, 0]], [4.35, [-1, -2, -1, 0, 0]], [4.6, [2, -1, -3, 0, 0]], [4.9, [-1, -2, 0, 0, 0]], [6.4, [-1, -2, 1, 0, 0]], [seconds, STILL]],
    left: [[0, LOOSE.leftHand], [0.4, left[0][1]], [6.4, left[0][1]], [seconds, LOOSE.leftHand]], right: [[0, LOOSE.rightHand], [0.4, right[0][1]], [6.4, right[0][1]], [seconds, LOOSE.rightHand]],
  });
}
/** The same hand, a little up. */
function add3(it, up) {
  return { ...it, at: add(it.at, [0, up, 0]) };
}
{
  // Counts along with the hand and shouts, while the other one has to jump.
  const { seconds: beat, poseAt } = animations["jumping-jacks"];
  const seconds = beat * 4;
  const chops = (time) => hand([-0.3, 1.32 + Math.abs(wave(time / beat / 2)) * 0.16, 0.3], [0, 0.35, 0.9], [1, 0, 0], [-1, -0.8, -0.2], "point");
  const hip = hand([0.21, 1.0, 0.04], [-0.7, -0.4, 0.4], [-0.5, 0, -0.7], [1, 0, -0.4], 45);
  whole("drill-friend", seconds, {
    place: (time) => [0, 0.83, 0.02 + Math.abs(wave(time / beat / 2)) * 0.02], moves: (time) => [3, 2 + Math.abs(wave(time / beat / 2)) * 5, -6 + Math.abs(wave(time / beat / 2)) * 8, 0, 0],
    leftFoot: [[0, stands(1, 0.18, -0.05, 14)]], rightFoot: [[0, stands(-1, 0.18, -0.05, 14)]], left: [[0, hip]], right: [[0, chops]],
  }, { ...GOES_ON, partners: facing("drill-friend", 1.6) });
  make("drill-friend-other", { part: "whole", seconds, ...GOES_ON }, (time) => poseAt(time % beat));
}
alike("push-ups-together", 2.2, "push-ups", "push-ups", 0.85);
