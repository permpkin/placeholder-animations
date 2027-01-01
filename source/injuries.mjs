import { BEHIND, gripped, lyingFoot, onGun, step, steps } from "./basics.mjs";
import { add, ANKLE, animations, keys, make, track, wave } from "./rig.mjs";

// -- Hurt legs ---------------------------------------------------------------

/** A thigh that hurts keeps the leg stiff: it is dragged around the side in a short step, and the body falls over it. */
const STIFF = { wide: 0.17, plant: [[0, [0, 0]], [0.6, [0, 0]], [1, [0.03, 14]]] };
/** A shin or foot that hurts only touches the ground with its toes, and not for long. */
const TOES = { wide: 0.12, plant: [[0, [0.075, 34]], [0.5, [0.065, 30]], [1, [0.09, 40]]] };
const LIMPS = {
  walk: {
    both: { hips: -0.05, twist: 4 },
    upper: { seconds: 1.3, speed: 0.8, stance: 0.72, front: 0.33, hurt: { ...STIFF, from: 0.5, stance: 0.44, front: 0.17, swing: [[0, [0.03, 14]], [0.4, [0.05, 10]], [1, [0, 0]]], lurch: 11, dip: 0.03 } },
    lower: { seconds: 1.15, speed: 0.75, stance: 0.74, front: 0.32, hurt: { ...TOES, from: 0.54, stance: 0.34, front: 0.12, swing: [[0, [0.09, 40]], [0.4, [0.17, 42]], [1, [0.075, 34]]], lurch: 7, dip: 0.045 } },
  },
  run: {
    both: { hips: -0.08, twist: 7 },
    upper: { seconds: 0.86, speed: 2, stance: 0.46, front: 0.32, hurt: { ...STIFF, from: 0.52, stance: 0.3, front: 0.17, swing: [[0, [0.03, 14]], [0.4, [0.12, 24]], [1, [0, 0]]], lurch: 14, dip: 0.045 } },
    lower: { seconds: 0.78, speed: 1.9, stance: 0.48, front: 0.32, hurt: { ...TOES, from: 0.58, stance: 0.2, front: 0.09, swing: [[0, [0.09, 40]], [0.45, [0.27, 55]], [1, [0.075, 34]]], lurch: 9, dip: 0.06 } },
  },
  "crouch-walk": {
    both: { hips: -0.27 },
    upper: { seconds: 1.45, speed: 0.55, stance: 0.74, front: 0.32, hurt: { ...STIFF, wide: 0.2, from: 0.5, stance: 0.44, front: 0.2, swing: [[0, [0.03, 14]], [0.4, [0.04, 10]], [1, [0, 0]]], lurch: 9, dip: 0.025 } },
    lower: { seconds: 1.3, speed: 0.55, stance: 0.74, front: 0.32, hurt: { ...TOES, from: 0.54, stance: 0.36, front: 0.1, swing: [[0, [0.09, 40]], [0.4, [0.14, 42]], [1, [0.075, 34]]], lurch: 6, dip: 0.035 } },
  },
};
for (const [side, m] of [["left", 1], ["right", -1]]) {
  for (const [where, isUpperLeg] of [["upper", true], ["lower", false]]) {
    const injury = `${side}-${where}-leg`;
    const [hurtFoot, goodFoot] = m > 0 ? ["leftFoot", "rightFoot"] : ["rightFoot", "leftFoot"];
    for (const [name, limp] of Object.entries(LIMPS)) step(`${name}-${injury}`, { ...steps[name], ...limp.both, ...limp[where], hurt: { ...limp[where].hurt, m } });

    // The weight is on the good leg.
    make(`idle-${injury}`, { repeats: true, part: "legs", seconds: 6 }, (time) => {
      const pose = animations.idle.poseAt(time);
      const shift = wave(time / 6) * 0.006;
      return {
        ...pose, place: [-m * 0.06 + shift, isUpperLeg ? -0.03 : -0.035, 0], hips: [3, m * 5, m * 4], spine: add(pose.spine, [4, -m * 3, -m * 5]), chest: add(pose.chest, [4, 0, -m * 4]), neck: add(pose.neck, [-3, 0, m * 2]), head: add(pose.head, [-2, 0, m * 3]),
        [goodFoot]: { at: [-m * 0.12, ANKLE, -0.05], turn: [0, -m * 6] },
        [hurtFoot]: isUpperLeg ? { at: [m * 0.19, ANKLE, 0.14], turn: [0, m * 16] } : { at: [m * 0.14, 0.17, -0.04], turn: [36, m * 10] },
      };
    });

    // The hurt leg trails behind, and the good one pushes.
    const { crawl } = animations;
    const slower = 1.25;
    const travel = [0, crawl.travel[1] * 0.75];
    make(`crawl-${injury}`, { repeats: true, part: "whole", seconds: crawl.seconds * slower, travel }, (time) => {
      const pose = crawl.poseAt(time / slower);
      const pull = wave(time / (crawl.seconds * slower), 0.1) * 0.02;
      const trails = isUpperLeg ? lyingFoot(m, -0.79 + pull, 0.11) : { at: [m * 0.13, 0.3 + pull, BEHIND - 0.66], turn: [150, m * 8], knee: [m * 0.2, -1, 0], toes: 0 };
      // Hands and the good foot go as far as the body does.
      const shorter = (thing, middle) => ({ ...thing, at: [thing.at[0], thing.at[1], middle + (thing.at[2] - middle) * 0.75] });
      return { ...pose, gun: shorter(pose.gun, BEHIND + 0.68), leftHand: shorter(pose.leftHand, BEHIND + 0.68), [goodFoot]: shorter(pose[goodFoot], BEHIND - 0.58), [hurtFoot]: trails };
    });
  }
}

// -- Hurt arms ---------------------------------------------------------------

for (const [side, m] of [["left", 1], ["right", -1]]) {
  const injury = `${side}-arm`;
  const [good, goodHand, hurtHand] = m > 0 ? ["right", "rightHand", "leftHand"] : ["left", "leftHand", "rightHand"];
  /** Of the good arm: 1 for the left one. */
  const g = -m;
  /** Mirrors what is written for a good right arm. */
  const to = ([x, y, z]) => [m * x, y, z];
  /** The hurt arm hangs down. */
  const hanging = { [`${side}Shoulder`]: [0, 0, -m * 9], [`${side}UpperArm`]: [4, 0, -m * 79], [`${side}LowerArm`]: [0, -m * 13, 0] };
  const droop = { spine: [2, 0, -m * 3], chest: [3, 0, -m * 5], neck: [0, 0, m * 3], head: [0, 0, m * 4] };

  make(`hold-nothing-${injury}`, { repeats: true, part: "torso", seconds: 3 }, (time) => {
    const breath = wave(time / 3) * 0.006;
    return {
      ...droop, chest: [7, 0, -m * 6],
      [`${side}Shoulder`]: [0, 0, -m * 5],
      [hurtHand]: { at: to([0.0, 1.1 + breath, 0.17]), fingers: to([-1, 0.1, 0.1]), palm: [0, 0, -1], elbow: to([0.5, -1, -0.2]), fist: 25 },
      [goodHand]: { at: to([0.12, 1.24 + breath, 0.14]), fingers: to([0.9, 0.1, -0.2]), palm: to([0.2, -0.2, -1]), elbow: to([-0.5, -1, 0.3]), fist: 35 },
    };
  });

  const guns = {
    rifle: {
      held: { at: to([-0.2, 1.13, 0.13]), along: to([0.12, -0.28, 0.95]), up: [0, 1, 0], elbow: to([-0.8, -0.8, -0.8]) },
      aimed: { at: to([-0.17, 1.33, 0.2]), along: to([0.06, 0, 1]), up: [0, 1, 0], elbow: to([-0.9, -0.8, -0.4]) },
      // Between the hurt arm and the ribs.
      tucked: { at: to([0.13, 1.17, 0.13]), along: to([-0.28, 0.12, 0.95]), up: [0, 1, 0], elbow: to([-0.5, -1, 0]) },
      magazine: [0, -0.1, 0.15], pulled: [0, -0.26, 0.13], bolt: [0, 0.1, 0.02], turn: 0,
    },
    // Held as any rifle, but with the magazine behind the grip.
    bullpup: {
      held: { at: to([-0.2, 1.13, 0.13]), along: to([0.12, -0.28, 0.95]), up: [0, 1, 0], elbow: to([-0.8, -0.8, -0.8]) }, aimed: null,
      tucked: { at: to([0.1, 1.17, 0.33]), along: to([-0.28, 0.12, 0.95]), up: [0, 1, 0], elbow: to([-0.5, -1, 0]) },
      magazine: [0, -0.11, -0.13], pulled: [0, -0.27, -0.13], bolt: [0, 0.1, 0.02], turn: 0,
    },
    pistol: {
      held: { at: to([-0.12, 1.2, 0.32]), along: to([0.06, -0.5, 0.87]), up: [0, 1, 0], elbow: to([-0.7, -1, -0.3]) },
      aimed: { at: to([-0.1, 1.38, 0.41]), along: to([0.02, 0, 1]), up: [0, 1, 0], elbow: to([-0.7, -1, 0]) },
      tucked: { at: to([0.13, 1.2, 0.12]), along: to([-0.35, 0, 0.94]), up: [0, 1, 0], elbow: to([-0.5, -1, 0]) },
      magazine: [0, -0.13, -0.05], pulled: [0, -0.22, -0.02], bolt: [0, 0.07, 0.02], turn: -g * 14,
    },
  };
  /** The tucked gun is held by the hurt arm and the ribs while the good hand is busy. */
  const tucking = (t) => ({ ...hanging, [`${side}UpperArm`]: [4 + 8 * t, 0, -m * (79 + 3 * t)] });
  {
    const [seconds, letsGo, takes] = [2.5, 0.5, 2];
    const { held, tucked } = guns.rifle;
    const palm = to([0.1, 0.4, 0.9]);
    const hand = track([0, gripped(g, held)], [letsGo - 0.05, gripped(g, tucked)], [letsGo + 0.05, gripped(g, tucked)], [0.78, { at: to([-0.2, 1.0, 0.12]), fingers: to([0.3, -0.9, 0.3]), palm: to([0.9, 0, 0.2]), elbow: to([-0.7, -0.6, -0.8]) }],
      [1.12, { at: to([-0.4, 1.58, -0.24]), fingers: to([-0.1, 0.9, -0.5]), palm, elbow: to([-0.9, 0.1, -0.6]) }], [1.2, { at: to([-0.38, 1.62, -0.22]), fingers: to([-0.1, 0.9, -0.5]), palm, elbow: to([-0.9, 0.1, -0.5]) }],
      [1.38, { at: to([-0.2, 1.68, 0.3]), fingers: [0, 0.6, 0.8], palm: [0, -0.8, 0.6], elbow: to([-0.9, -0.2, 0.2]) }], [1.54, { at: to([-0.04, 1.2, 0.4]), fingers: to([0.3, -0.5, 0.8]), palm: to([0.2, -0.8, -0.5]), elbow: to([-0.8, -0.6, 0]) }],
      [takes - 0.05, gripped(g, tucked)], [takes + 0.05, gripped(g, tucked)], [seconds, gripped(g, held)]);
    const body = keys([0, [0, 0]], [0.75, [2, -4]], [1.17, [-7, -26]], [1.38, [8, 12]], [1.54, [10, 14]], [2, [2, 0]], [seconds, [0, 0]]);
    const tuck = keys([0, [0]], [0.45, [1]], [2.05, [1]], [seconds, [0]]);
    make(`throw-grenade-${injury}`, { part: "torso", seconds, gun: [[0, good], [letsGo, "chest-as-is"], [takes, good]] }, (time) => {
      const [pitch, yaw] = body(time);
      const by = [pitch, m * yaw, 0];
      const back = by.map((v) => -v * 0.8);
      return { ...tucking(tuck(time)[0]), spine: add(droop.spine, by), chest: add(droop.chest, by), neck: add(droop.neck, back), head: add(droop.head, back), [goodHand]: { ...hand(time), fist: 50 } };
    });
  }
  for (const [weapon, { held, aimed, tucked, magazine, pulled, bolt, turn }] of Object.entries(guns)) {
    // The shoulder of a stretched arm comes forward.
    const stance = { ...droop, chest: add(droop.chest, [0, turn, 0]), neck: add(droop.neck, [0, -turn * 0.4, 0]), head: add(droop.head, [0, -turn * 0.6, 0]) };
    if (aimed) for (const [use, gun] of [["hold", held], ["aim", aimed]]) {
      make(`${use}-${weapon}-${injury}`, { repeats: true, part: "torso", seconds: 4, gun: [[0, good]] }, (time) => ({
        ...stance, ...hanging, [goodHand]: gripped(g, { ...gun, at: add(gun.at, [0, wave(time / 4) * 0.006, 0]) }),
      }));
    }

    const [seconds, letsGo, takes] = [3.1, 0.5, 2.6];
    const touching = (point) => ({ at: onGun(tucked, [point[0] - m * 0.07, point[1] - 0.01, point[2] - 0.03]).toArray(), fingers: to([0.75, 0.25, 0.5]), palm: to([0.4, 0.8, 0]), elbow: tucked.elbow, fist: 45 });
    const pouch = { at: to([-0.2, 1.0, 0.1]), fingers: to([0.3, -0.9, 0.2]), palm: to([0.8, 0, -0.5]), elbow: to([-0.7, -0.5, -0.8]), fist: 40 };
    const top = { ...touching(bolt), palm: to([0.5, -0.8, 0]) };
    const hand = track([0, gripped(g, held)], [letsGo - 0.05, gripped(g, tucked)], [letsGo + 0.05, gripped(g, tucked)], [0.8, touching(magazine)], [1, touching(pulled)], [1.35, pouch], [1.5, pouch], [1.85, touching(pulled)], [2, touching(magazine)], [2.2, top],
      [2.35, { ...top, at: add(top.at, [0, 0, -0.08]) }], [takes - 0.05, gripped(g, tucked)], [takes + 0.05, gripped(g, tucked)], [seconds, gripped(g, held)]);
    const look = keys([0, [0]], [0.45, [1]], [2.65, [1]], [seconds, [0]]);
    make(`reload-${weapon}-${injury}`, { part: "torso", seconds, gun: [[0, good], [letsGo, "chest-as-is"], [takes, good]] }, (time) => {
      const [t] = look(time);
      return { ...stance, ...tucking(t), neck: add(stance.neck, [8 * t, m * 4 * t, 0]), head: add(stance.head, [14 * t, m * 8 * t, 0]), [goodHand]: hand(time) };
    });
  }
}
