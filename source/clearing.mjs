// Keeps arms and legs out of the body and out of each other, whatever the moments of an animation say.
// Elbows and knees turn around the line from shoulder to hand or from hip to foot. Hands move away a little when they are inside of something themselves, and so do feet that are on their way, over the ground.
// All sizes are in metres and turns in radians.
import { Quaternion, Vector3 } from "three";
import { BONES, parentOf } from "../src/skeleton.ts";
import { REST } from "./rig.mjs";

/** The body with a vest: upright columns that go along with a bone, with their middle in the T-pose, half their width and depth, half their height, and how deep limbs may be in them, because clothes and flesh give way: upper arms, lower arms and hands, thighs, shins. */
const COLUMNS = [
  { bone: "hips", at: [0, 0.88, -0.017], half: [0.16, 0.115], high: 0.08, gives: [0.03, 0.025, Infinity, 0.03] },
  { bone: "spine", at: [0, 1.02, 0], half: [0.155, 0.135], high: 0.1, gives: [0.03, 0.025, 0.05, 0.03] },
  { bone: "chest", at: [0, 1.225, 0.012], half: [0.165, 0.135], high: 0.11, gives: [0.035, 0.025, 0.04, 0.03] },
  { bone: "head", at: [0, 1.57, -0.005], half: [0.09, 0.105], high: 0.1, gives: [0.025, 0.025, 0.03, 0.03] },
];
const [UPPER, LOWER, THIGH, SHIN] = [0, 1, 2, 3];
/** Half as thick as each part of a limb is, and where along it is looked for the body. Close to the joint it always touches that. */
const ARM = [{ thick: 0.05, looks: [0.7, 0.85, 1], kind: UPPER }, { thick: 0.042, looks: [0.33, 0.66, 1], kind: LOWER }, { thick: 0.028, looks: [0.5, 1], kind: LOWER }];
const LEG = [{ thick: 0.07, looks: [0.6, 0.8, 1], kind: THIGH }, { thick: 0.055, looks: [0.33, 0.66, 1], kind: SHIN }, { thick: 0.04, looks: [1], kind: SHIN }];
/** From the wrist to the middle of the palm. */
const PALM = 0.09;
/** How far limbs may be in each other. */
const LIMBS_GIVE = 0.025;

/** What it costs to turn a joint, to move a hand or a foot, a hand that has a place in the world, a foot that stands, and a hand without the other one beside it. All against the square of how deep something is inside. */
const COSTS = { turn: 0.001, move: 0.06, moveInWorld: 0.3, moveStanding: 4, apart: 0.6 };
/** The same for changing turns and moves from one pose to the next, for changing how fast hands and feet move away, and for changing how fast elbows and knees do. A straight arm only has to get a little shorter for its elbow to go far. */
const EVEN = { turn: 0.002, move: 0.05, end: 0.4, joint: 0.35 };
/** A foot that is slower than this stands, in metres per second. */
const STANDS = 0.3;
/** Hands that are closer than this hold the same thing. */
const TOGETHER = 0.45;
const MOST_TURN = 1.3;
const MOST_MOVE = 0.16;
const ROUNDS = 160;
/** How far one round goes at first, for turns and for moves. */
const STRIDE = [0.04, 0.006];
/** For each pose: how far both elbows and both knees turn, and where both hands and both feet move. Feet only go to the side and ahead. */
const COUNT = 16;
const isTurn = (k) => k < 4;

const SIDES = ["left", "right"];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const long = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
};
const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

/** Where all bones are in a pose, and how they are turned in the world. */
function standing({ place, turns }) {
  const at = {};
  const world = {};
  for (const bone of BONES) {
    const parent = parentOf(bone);
    at[bone] = parent ? REST[bone].clone().sub(REST[parent]).applyQuaternion(world[parent]).add(at[parent]) : REST.hips.clone().add(new Vector3(...place));
    world[bone] = parent ? world[parent].clone().multiply(turns[bone]) : turns[bone].clone();
  }
  return { at, world };
}

/** What stays the same in a pose while its joints turn. */
function scened(pose) {
  const { at, world } = standing(pose);
  const list = (bone) => at[bone].toArray();
  const columns = COLUMNS.map(({ bone, at: middle, ...column }) => {
    const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) => new Vector3(...axis).applyQuaternion(world[bone]).toArray());
    return { ...column, round: Math.hypot(...column.half, column.high), axes, middle: new Vector3(...middle).sub(REST[bone]).applyQuaternion(world[bone]).add(at[bone]).toArray() };
  });
  const limb = (first, second, third) => {
    const [from, joint, end] = [list(first), list(second), list(third)];
    return { from, joint, end, upper: Math.hypot(...sub(joint, from)), lower: Math.hypot(...sub(end, joint)) };
  };
  const arms = SIDES.map((side, i) => ({
    ...limb(`${side}UpperArm`, `${side}LowerArm`, `${side}Hand`),
    palm: new Vector3((i ? -1 : 1) * PALM, -0.01, 0).applyQuaternion(world[`${side}Hand`]).toArray(),
    move: pose.inWorld[i] ? COSTS.moveInWorld : COSTS.move,
  }));
  const legs = SIDES.map((side, i) => ({
    ...limb(`${side}UpperLeg`, `${side}LowerLeg`, `${side}Foot`), palm: at[`${side}Toes`].clone().sub(at[`${side}Foot`]).toArray(), move: pose.isStanding[i] ? COSTS.moveStanding : COSTS.move,
  }));
  const near = Math.hypot(...sub(plus(arms[0].end, arms[0].palm), plus(arms[1].end, arms[1].palm)));
  return { columns, limbs: [...arms, ...legs], apart: COSTS.apart * clamp(2 - (2 * near) / TOGETHER, 0, 1) };
}

/** Where the joint and the end of a limb get to when the joint turns around the way to the end, and the end moves. */
function bent({ from, joint, end, upper, lower }, turn, move) {
  const target = plus(end, move);
  const way = sub(target, from);
  const long = Math.hypot(way[0], way[1], way[2]);
  const far = clamp(long, Math.abs(upper - lower) + 0.01, (upper + lower) * 0.998);
  const along = unit(way);
  const out = sub(joint, from);
  const side = unit(plus(out, along, -dot(out, along)));
  const cos = clamp((upper * upper + far * far - lower * lower) / (2 * upper * far), -1, 1);
  const bend = plus(side.map((v) => v * Math.cos(turn)), cross(along, side), Math.sin(turn));
  return [from, plus(plus(from, along, upper * cos), bend, upper * Math.sqrt(1 - cos * cos)), far === long ? target : plus(from, along, far)];
}

/** Metres from a point to the outside of a column, and below 0 inside. */
function outside({ axes, middle, half: [a, b], high }, point) {
  const v = sub(point, middle);
  const [x, y, z] = [dot(v, axes[0]), dot(v, axes[1]), dot(v, axes[2])];
  const near = Math.hypot(x / a, z / b);
  const around = near < 1e-6 ? -Math.min(a, b) : (near * (near - 1)) / Math.hypot(x / (a * a), z / (b * b));
  const above = Math.abs(y) - high;
  return Math.min(Math.max(around, above), 0) + Math.hypot(Math.max(around, 0), Math.max(above, 0));
}

/** Metres between two lines that end. */
function between(a, b, c, d) {
  const [u, v, w] = [sub(b, a), sub(d, c), sub(a, c)];
  const [uu, vv, uv, uw, vw] = [dot(u, u), dot(v, v), dot(u, v), dot(u, w), dot(v, w)];
  const flat = uu * vv - uv * uv;
  let s = flat > 1e-9 ? clamp((uv * vw - uw * vv) / flat, 0, 1) : 0;
  let t = (uv * s + vw) / vv;
  if (t < 0 || t > 1) {
    t = clamp(t, 0, 1);
    s = clamp((uv * t - uw) / uu, 0, 1);
  }
  return Math.hypot(w[0] + u[0] * s - v[0] * t, w[1] + u[1] * s - v[1] * t, w[2] + u[2] * s - v[2] * t);
}

const squared = (deep) => (deep > 0 ? deep * deep : 0);

/** How deep an arm or a leg is in the body. */
function inBody(columns, limb, parts) {
  let sum = 0;
  for (let n = 0; n < parts.length; n++) {
    const { thick, looks, kind } = parts[n];
    for (const look of looks) {
      const point = plus(limb[n], sub(limb[n + 1], limb[n]), look);
      for (const column of columns) {
        const most = thick - column.gives[kind];
        const [x, y, z] = [point[0] - column.middle[0], point[1] - column.middle[1], point[2] - column.middle[2]];
        if (x * x + y * y + z * z < (column.round + most) ** 2) sum += squared(most - outside(column, point));
      }
    }
  }
  return sum;
}
/** How deep two limbs are in each other. Thighs always touch, so those of both legs don't count. */
function inLimb(a, aParts, b, bParts) {
  let sum = 0;
  for (let i = 0; i < aParts.length; i++) for (let j = 0; j < bParts.length; j++) {
    if (aParts[i].kind === THIGH && bParts[j].kind === THIGH) continue;
    const most = aParts[i].thick + bParts[j].thick - LIMBS_GIVE;
    sum += squared(most - between(a[i], a[i + 1], b[j], b[j + 1]));
  }
  return 2 * sum;
}

/** Which limb each number of a change moves: both arms, then both legs. */
const LIMB_OF = [0, 1, 2, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3];
const isUp = (k) => k === 11 || k === 14;
const moveOf = (x, limb) => [x[4 + limb * 3], x[5 + limb * 3], x[6 + limb * 3]];
/** Where one of the four limbs is, up to the palm or the toes. */
function limbIn({ limbs }, x, limb) {
  const points = bent(limbs[limb], x[limb], moveOf(x, limb));
  return [...points, plus(points[2], limbs[limb].palm)];
}
const limbsIn = (scene, x) => scene.limbs.map((_, limb) => limbIn(scene, x, limb));
const PARTS = [ARM, ARM, LEG, LEG];
/** The square of how deep one limb is in anything, more than it may be. */
function depth({ columns }, limbs, limb) {
  let sum = inBody(columns, limbs[limb], PARTS[limb]);
  for (let other = 0; other < 4; other++) if (other !== limb) sum += inLimb(limbs[limb], PARTS[limb], limbs[other], PARTS[other]);
  return sum;
}
const isClear = (scene) => {
  const limbs = limbsIn(scene, new Float64Array(COUNT));
  return limbs.every((_, limb) => depth(scene, limbs, limb) === 0);
};

/** Finds the smallest changes that get everything out, and that go evenly from pose to pose, beginning with all joints turned by `start`. */
function changesFrom(start, scenes, repeats) {
  const n = scenes.length;
  const all = scenes.map(() => Float64Array.from({ length: COUNT }, (_, k) => start[k] ?? 0));
  const [first, second, slope] = [0, 1, 2].map(() => scenes.map(() => new Float64Array(COUNT)));
  const at = (i) => (repeats ? all[(i + n) % n] : all[clamp(i, 0, n - 1)]);
  const nudge = 1e-4;
  /** How far elbows and knees have got from where they were, in each pose. */
  const gone = scenes.map(() => [0, 1, 2, 3].map(() => [0, 0, 0]));
  const goneAt = (i) => (repeats ? gone[(i + n) % n] : gone[clamp(i, 0, n - 1)]);
  /** Which way is less even, as a slope for something in the middle of five poses. */
  const uneven = (a, b, it, c, d) => 6 * it - 4 * (b + c) + a + d;
  for (let round = 1; round <= ROUNDS; round++) {
    const stride = 1 - round / (ROUNDS + 1);
    const now = scenes.map((scene, i) => limbsIn(scene, all[i]));
    now.forEach((limbs, i) => limbs.forEach(([, joint], limb) => { gone[i][limb] = sub(joint, scenes[i].limbs[limb].joint); }));
    for (let i = 0; i < n; i++) {
      const [x, scene, grad, limbs] = [all[i], scenes[i], slope[i], now[i]];
      const pulls = limbs.map((_, limb) => [0, 1, 2].map((k) => 2 * EVEN.joint * uneven(goneAt(i - 2)[limb][k], goneAt(i - 1)[limb][k], gone[i][limb][k], goneAt(i + 1)[limb][k], goneAt(i + 2)[limb][k])));
      const base = limbs.map((_, limb) => depth(scene, limbs, limb));
      for (let k = 0; k < COUNT; k++) {
        if (isUp(k)) continue;
        const limb = LIMB_OF[k];
        let g = 0;
        const pull = pulls[limb];
        if (base[limb] > 0 || Math.hypot(pull[0], pull[1], pull[2]) > 1e-6) {
          const [was, stood] = [x[k], limbs[limb]];
          x[k] = was + nudge;
          limbs[limb] = limbIn(scene, x, limb);
          g = ((base[limb] > 0 ? depth(scene, limbs, limb) - base[limb] : 0) + dot(pull, sub(limbs[limb][1], stood[1]))) / nudge;
          x[k] = was;
          limbs[limb] = stood;
        }
        const own = isTurn(k) ? COSTS.turn : scene.limbs[limb].move;
        g += 2 * own * x[k];
        if (!isTurn(k) && limb < 2) g += 2 * scene.apart * (x[k] - x[k < 7 ? k + 3 : k - 3]);
        const [a, b, c, d] = [at(i - 2)[k], at(i - 1)[k], at(i + 1)[k], at(i + 2)[k]];
        g += 2 * (isTurn(k) ? EVEN.turn : EVEN.move) * (2 * x[k] - b - c);
        if (!isTurn(k)) g += 2 * EVEN.end * uneven(a, b, x[k], c, d);
        grad[k] = g;
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < COUNT; k++) {
      const g = slope[i][k];
      first[i][k] = 0.9 * first[i][k] + 0.1 * g;
      second[i][k] = 0.98 * second[i][k] + 0.02 * g * g;
      const by = first[i][k] / (1 - 0.9 ** round) / (Math.sqrt(second[i][k] / (1 - 0.98 ** round)) + 1e-7);
      const most = isTurn(k) ? MOST_TURN : MOST_MOVE;
      all[i][k] = clamp(all[i][k] - STRIDE[isTurn(k) ? 0 : 1] * stride * by, -most, most);
    }
  }
  // What is left inside, and what the changes cost by themselves.
  const worst = [0, 0, 0, 0];
  let cost = 0;
  scenes.forEach((scene, i) => {
    const limbs = limbsIn(scene, all[i]);
    const deep = limbs.map((_, limb) => depth(scene, limbs, limb));
    cost += deep.reduce((sum, v) => sum + v, 0) + COSTS.turn * all[i].subarray(0, 4).reduce((sum, v) => sum + v * v, 0);
    deep.forEach((v, limb) => { worst[limb] = Math.max(worst[limb], v); });
  });
  return { all, worst, cost };
}

/** Where a joint begins to look for a way out on the other side of what is in its way. */
const STARTS = [0.9, -0.9];
/** What may be left of `depth` in a limb before it tries that. */
const LEFT_OVER = 0.0008;
function changesFor(scenes, repeats) {
  let start = [0, 0, 0, 0];
  let best = changesFrom(start, scenes, repeats);
  for (let limb = 0; limb < 4; limb++) {
    if (best.worst[limb] < LEFT_OVER) continue;
    const others = STARTS.map((turn) => start.map((v, k) => (k === limb ? turn : v))).map((it) => ({ it, found: changesFrom(it, scenes, repeats) }));
    for (const { it, found } of others) if (found.cost < best.cost) [best, start] = [found, it];
  }
  return best.all;
}

/** The part of a turn that goes around an axis. */
function twistAround(turn, axis) {
  const along = axis.dot(turn);
  return new Quaternion(axis.x * along, axis.y * along, axis.z * along, turn.w).normalize();
}

/** The turns of a pose after its joints have turned and its hands have moved. Hands and feet point where they did. */
function changed(pose, scene, x) {
  const { world } = standing(pose);
  const turns = { ...pose.turns };
  scene.limbs.forEach((limb, k) => {
    const move = moveOf(x, k);
    if (Math.abs(x[k]) < 1e-3 && Math.hypot(...move) < 5e-4) return;
    const [side, name, last] = [SIDES[k % 2], ...(k < 2 ? ["Arm", "Hand"] : ["Leg", "Foot"])];
    const [upper, lower, end] = [`${side}Upper${name}`, `${side}Lower${name}`, side + last];
    const [from, joint, target] = bent(limb, x[k], move).map((v) => new Vector3(...v));
    const around = new Quaternion().setFromAxisAngle(new Vector3(...sub(limb.end, limb.from)).normalize(), x[k]);
    /** Turns with the joint first, and then the rest of the way to where the bone has to point. */
    const swung = (bone, a, b, to) => {
      const was = new Vector3(...sub(b, a)).applyQuaternion(around).normalize();
      return new Quaternion().setFromUnitVectors(was, to.clone().normalize()).multiply(around).multiply(world[bone]);
    };
    const upperNow = swung(upper, limb.from, limb.joint, joint.clone().sub(from));
    const way = target.clone().sub(joint).normalize();
    let lowerNow = swung(lower, limb.joint, limb.end, way);
    if (name === "Arm") {
      // Half of what the hand twists more than before is in the arm below the elbow, as in `solve`.
      const wayWas = new Vector3(...sub(limb.end, limb.joint)).normalize();
      const twist = (turn, axis) => twistAround(world[end].clone().multiply(turn.clone().invert()), axis);
      const before = twist(world[lower], wayWas);
      const angle = 2 * Math.atan2(new Vector3(before.x, before.y, before.z).dot(wayWas), before.w);
      const more = twist(lowerNow, way).multiply(new Quaternion().setFromAxisAngle(way, -angle));
      if (more.w < 0) more.set(-more.x, -more.y, -more.z, -more.w);
      lowerNow = new Quaternion().slerp(more, 0.5).multiply(lowerNow);
    }
    turns[upper] = world[parentOf(upper)].clone().invert().multiply(upperNow);
    turns[lower] = upperNow.clone().invert().multiply(lowerNow);
    turns[end] = lowerNow.clone().invert().multiply(world[end]);
  });
  return turns;
}

/** Which feet stand in a pose, for a body that gets somewhere at an even speed (metres per second to the left, up and ahead). */
function standingIn(poses, i, step, speed) {
  const [before, after] = [Math.max(0, i - 1), Math.min(poses.length - 1, i + 1)];
  const [a, b] = [before, after].map((k) => standing(poses[k]).at);
  const went = (after - before) * step;
  return SIDES.map((side) => b[`${side}Foot`].clone().sub(a[`${side}Foot`]).divideScalar(went).add(new Vector3(...speed)).length() < STANDS);
}

/** The turns of all poses of an animation, with nothing inside of anything else. Each pose has its `place`, its `turns` and which hands (left, right) are `inWorld`. There are `step` seconds between them, while the body gets along with `speed`. */
export function cleared(poses, { repeats, step, speed }) {
  const scenes = poses.map((pose, i) => scened({ ...pose, isStanding: standingIn(poses, i, step, speed) }));
  if (scenes.every(isClear)) return poses.map(({ turns }) => turns);
  const changes = changesFor(scenes, repeats);
  return poses.map((pose, i) => changed(pose, scenes[i], changes[i]));
}
