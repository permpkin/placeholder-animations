import type { Group, Object3D } from "three";
import { FLOOR, GUN, GUNS, PILOT, COPILOT, GUNNERS, ROTORS, ROPES, SEAT, type Triple } from "../src";
import { outlined, type Spots, type VehicleKind } from "../src/preview";
import { block, both, CLEAR, cut, DARK, GREY, group, hinged, ring, rod, wheel } from "./shapes";

/** Where a front door has its hinges on a car and a humvee: metres to the left and ahead. */
const HINGE = { car: [0.86, 0.93], humvee: [1.08, 0.795], pickup: [1, 0.95] } as const;
/** From there to whoever stands outside and to the seat, as in source/vehicles.mjs. */
const TO_STAND = [0.45, -1.05] as const;
const TO_SEAT = [-0.5, -0.7] as const;
const spotOf = ([left, ahead]: readonly [number, number]): readonly [number, number] => [left + TO_STAND[0], ahead + TO_STAND[1]];
const BESIDE_BIKE = [0.55, 0] as const;
export const SPOTS: Spots = { car: spotOf(HINGE.car), humvee: spotOf(HINGE.humvee), motorbike: BESIDE_BIKE, dirtBike: BESIDE_BIKE, cruiser: BESIDE_BIKE, scooter: BESIDE_BIKE };

/** A part for each side, from the one on the left. */
const sides = (of: (m: 1 | -1, name: "left" | "right") => Object3D): Group => both((m) => of(m, m > 0 ? "left" : "right"));
/** A block on one side, from a distance to the middle to another. */
const beside = (m: 1 | -1, [near, y, z]: Triple, [far, toY, toZ]: Triple, material = GREY): Object3D => block([m > 0 ? near : -far, y, z], [m > 0 ? far : -near, toY, toZ], material);

/** What is the same in everything with a wheel and two seats at the front: how high its floor, its seats and its steering wheel are. */
function cabin([left, ahead]: readonly [number, number], floor: number, seat: number, steering: number, far: number): Group {
  const [x, z] = [left + TO_SEAT[0], ahead + TO_SEAT[1]];
  return group(
    sides((m) => group(
      beside(m, [x - 0.24, floor, z - 0.24], [x + 0.24, seat, z + 0.24], DARK),
      cut([[z - 0.24, seat], [z - 0.16, seat], [z - 0.28, seat + 0.62], [z - 0.36, seat + 0.62]], m * x - 0.22, m * x + 0.22, DARK),
    )),
    ring([x, steering, z + far], 0.17, 0.014, 70), rod([x, steering, z + far], [x, steering - 0.14, z + far + 0.3], 0.02, DARK),
  );
}
/** A door with its hinges at the front, from some height to another. */
const door = ([left, ahead]: readonly [number, number], long: number, low: number, high: number) => sides((m, name) =>
  hinged(`door-${name}`, [m * left, 0, ahead], beside(m, [left - 0.06, low, ahead - long], [left, high, ahead]), beside(m, [left, high - 0.12, ahead - long + 0.1], [left + 0.03, high - 0.08, ahead - long + 0.26], DARK)));
const wheels = (x: number, front: number, rear: number, radius: number, wide: number): Group => sides((m) => group(wheel([m * x, radius, front], radius, wide), wheel([m * x, radius, rear], radius, wide)));

/** The line over a wheel, from its front to its back, for an outline that goes around clockwise below. */
const arch = (ahead: number, up: number, radius: number): (readonly [number, number])[] => [0, 30, 60, 90, 120, 150, 180].map((degrees) => [ahead + Math.cos(degrees * (Math.PI / 180)) * radius, up + Math.sin(degrees * (Math.PI / 180)) * radius]);

/** Open at its windows, so that whoever sits in it can be seen. */
function car(): Group {
  const H = HINGE.car;
  return group(
    wheels(0.84, 1.45, -1.42, 0.33, 0.2), block([-0.84, 0.18, -2.3], [0.84, 0.27, 2.3], DARK), cabin(H, 0.27, 0.37, 0.86, 0.47), door(H, 0.98, 0.27, 0.92),
    // Engine, bumper and bonnet.
    block([-0.6, 0.27, 1.1], [0.6, 0.76, 2.15], DARK), cut([[2.2, 0.3], [2.38, 0.35], [2.36, 0.75], [2.28, 0.82], [2.2, 0.82]], -0.88, 0.88),
    sides((m) => cut([[2.28, 0.3], ...arch(1.45, 0.33, 0.39), [0.95, 0.27], [0.95, 0.9], [2.28, 0.82]], m > 0 ? 0.78 : -0.88, m > 0 ? 0.88 : -0.78)),
    hinged("bonnet", [0, 0.92, 0.97], cut([[0.97, 0.88], [2.33, 0.8], [2.33, 0.83], [0.97, 0.92]], -0.78, 0.78)), block([-0.84, 0.62, 0.84], [0.84, 0.9, 0.97], DARK),
    // Sides at the back, the boot, pillars and the roof.
    sides((m) => beside(m, [0.8, 0.27, -1.1], [0.86, 0.92, -0.06])), cut([[-1.1, 0.27], [-1.1, 0.92], [-1.55, 0.95], [-2.3, 0.9], [-2.38, 0.4], [-2.3, 0.27]], -0.86, 0.86),
    block([-0.75, 0.27, -1.1], [0.75, 0.42, -0.62], DARK),
    sides((m) => group(rod([m * 0.82, 0.9, 0.9], [m * 0.68, 1.43, 0.28], 0.03), rod([m * 0.83, 0.9, -0.1], [m * 0.69, 1.43, -0.12], 0.03), rod([m * 0.8, 0.92, -1.5], [m * 0.66, 1.43, -0.95], 0.04))),
    block([-0.71, 1.42, -1], [0.71, 1.47, 0.32]),
  );
}

/** The gun of a roof, seen from the feet of whoever stands behind it, as in source/turrets.mjs. */
const roofGun = (): Group => group(
  block([-0.06, 1.3, 0.42], [0.06, 1.46, 0.95]), rod([0, 1.4, 0.95], [0, 1.4, 1.75], 0.022, DARK), rod([0, 1.4, 1.75], [0, 1.4, 1.85], 0.035, DARK),
  rod([-0.06, 1.34, 0.48], [-0.12, 1.16, 0.45], 0.018, DARK), cut([[0.42, 1.44], [0.42, 1.33], [0.22, 1.3], [0.22, 1.46]], -0.025, 0.025, DARK), block([0.06, 1.2, 0.58], [0.2, 1.38, 0.82], DARK),
);
/** It stands on a post this high above those feet, this far ahead. */
const POST_AT = 0.68;
const movedBy = ([x, y, z]: Triple, thing: Group): Group => {
  thing.position.set(x, y, z);
  return thing;
};

function humvee(): Group {
  const H = HINGE.humvee;
  return group(
    wheels(0.98, 1.65, -1.65, 0.46, 0.3), block([-0.95, 0.35, -2.4], [0.95, 0.45, 2.4], DARK), cabin(H, 0.45, 0.72, 1.2, 0.43), door(H, 0.9, 0.5, 1.22),
    cut([[0.87, 0.45], [2.4, 0.5], [2.45, 0.95], [2.3, 1.08], [0.87, 1.2]], -0.84, 0.84), sides((m) => beside(m, [0.84, 0.95, 1], [1.16, 1.03, 2.35])), block([-0.9, 0.55, 2.45], [0.9, 0.72, 2.5], DARK),
    block([-1, 0.45, 0.8], [1, 1.25, 0.87], DARK),
    // The back slopes down to the bumper.
    sides((m) => beside(m, [1.02, 0.5, -1], [1.08, 1.22, -0.11])), cut([[-1, 0.45], [-1, 1.85], [-0.86, 1.85], [-0.86, 1.8], [-2.36, 1.38], [-2.42, 0.5]].map(([z, y]) => [z, y] as const), -1.08, 1.08, CLEAR),
    cut([[-2.36, 1.34], [-2.36, 1.4], [-0.85, 1.87], [-0.85, 1.81]], -1.04, 1.04), block([-1.08, 0.6, -2.46], [1.08, 0.77, -2.3], DARK),
    sides((m) => group(rod([m * 1.02, 1.22, 0.8], [m * 0.9, 1.84, 0.7], 0.035), rod([m * 1.03, 1.22, -0.1], [m * 0.9, 1.84, -0.1], 0.035), beside(m, [0.45, 1.83, -0.9], [0.98, 1.88, 0.76]))),
    block([-0.45, 1.83, 0.15], [0.45, 1.88, 0.76]), block([-0.45, 1.83, -0.9], [0.45, 1.88, -0.75]),
  );
}
const humveeGun = (): Group => group(
  humvee(), ring([0, 1.9, -0.3], 0.46, 0.05, 0), ring([0, 2.18, -0.3], 0.46, 0.025, 0),
  ...[35, 90, 145, 215, 270, 325].map((degrees) => { const [x, z] = [Math.sin(degrees * (Math.PI / 180)) * 0.46, Math.cos(degrees * (Math.PI / 180)) * 0.46 - 0.3]; return rod([x, 1.88, z], [x, 2.18, z], 0.02, DARK); }),
  rod([0, 1.88, POST_AT - 0.3], [0, 2.56, POST_AT - 0.3], 0.03, DARK), movedBy([0, 1.25, -0.3], roofGun()),
);

/** The floor of its bed, and the upper edge of its tailgate. */
const [BED, EDGE, GATE] = [1, 1.45, -2.64];
function pickup(): Group {
  const H = HINGE.pickup;
  return group(
    wheels(0.92, 1.7, -1.6, 0.4, 0.26), block([-0.9, 0.35, -2.6], [0.9, 0.45, 2.55], DARK), cabin(H, 0.45, 0.72, 1.2, 0.43), door(H, 0.97, 0.45, 1.18),
    cut([[1.02, 0.45], [2.55, 0.45], [2.62, 0.8], [2.5, 1.02], [1.02, 1.15]], -0.96, 0.96), block([-0.94, 0.45, 0.95], [0.94, 1.2, 1.02], DARK),
    sides((m) => group(rod([m * 0.94, 1.18, 0.95], [m * 0.82, 1.78, 0.4], 0.035), rod([m * 0.94, 1.18, -0.06], [m * 0.82, 1.78, -0.1], 0.035))), block([-0.85, 1.77, -0.15], [0.85, 1.83, 0.45]), block([-0.96, 0.45, -0.18], [0.96, 1.2, -0.1]),
    block([-0.94, 0.8, GATE], [0.94, BED, -0.2]), sides((m) => beside(m, [0.94, 0.55, GATE], [1, EDGE - 0.04, -0.2])),
    hinged("tailgate", [0, BED, GATE], block([-0.93, BED, GATE - 0.05], [0.93, EDGE, GATE])), block([-0.98, 0.45, GATE - 0.08], [0.98, 0.56, GATE], DARK),
  );
}
const pickupGun = (): Group => group(pickup(), rod([0, BED, -1.49], [0, 1.17, -1.49], 0.5, DARK), rod([0, BED, POST_AT - 1.49], [0, 2.48, POST_AT - 1.49], 0.03, DARK), movedBy([0, 1.17, -1.49], roofGun()));

interface Bike {
  /** Radius and place of both wheels, and how wide they are. */
  readonly front: readonly [radius: number, ahead: number];
  readonly rear: readonly [radius: number, ahead: number];
  readonly wide: number;
  /** The top of the seat and where its middle is. */
  readonly seat: readonly [up: number, ahead: number];
  /** Where the left hand is. */
  readonly grip: Triple;
  readonly peg: Triple;
}
function bike({ front: [front, ahead], rear: [rear, behind], wide, seat: [seat, at], grip: [x, y, z], peg }: Bike, ...more: readonly Object3D[]): Group {
  const head: Triple = [0, y - 0.05, z + 0.03];
  return group(
    wheel([0, front, ahead], front, wide), wheel([0, rear, behind], rear, wide * 1.3),
    sides((m) => group(rod([m * (wide / 2 + 0.03), front, ahead], [m * (wide / 2 + 0.03), head[1], head[2]], 0.022), rod([m * 0.04, head[1], head[2]], [m * x, y, z], 0.014, DARK), rod([m * (x - 0.07), y, z], [m * (x + 0.06), y, z - 0.01], 0.02, DARK), rod([0, peg[1] - 0.06, peg[2]], [m * (peg[0] + 0.05), peg[1] - 0.06, peg[2]], 0.016, DARK), rod([m * 0.1, rear, behind], [m * 0.1, rear + 0.1, peg[2] - 0.05], 0.02))),
    cut([[at - 0.36, seat - 0.02], [at - 0.34, seat - 0.1], [at + 0.3, seat - 0.12], [at + 0.3, seat - 0.02], [at, seat - 0.04]], -0.12, 0.12, DARK), ...more,
  );
}
/** Engine and tank between the seat and the handlebars. */
const engine = (low: number, high: number, from: number, to: number): Group => group(block([-0.14, low, from], [0.14, low + 0.34, to], DARK), cut([[from, high - 0.2], [to, high - 0.14], [to + 0.1, high], [from + 0.1, high + 0.02], [from, high - 0.06]], -0.13, 0.13), rod([0.17, low + 0.06, to], [0.17, low + 0.1, from - 0.5], 0.035), rod([0, high - 0.05, from], [0, low + 0.1, from - 0.1], 0.05));
const motorbike = (): Group => bike({ front: [0.33, 0.77], rear: [0.34, -0.71], wide: 0.13, seat: [0.82, -0.25], grip: [0.31, 1.07, 0.375], peg: [0.21, 0.42, -0.07] }, engine(0.28, 0.95, -0.15, 0.25));
const dirtBike = (): Group => bike({ front: [0.31, 0.7], rear: [0.3, -0.67], wide: 0.11, seat: [0.88, -0.2], grip: [0.28, 1.1, 0.365], peg: [0.21, 0.42, -0.07] }, engine(0.36, 0.98, -0.1, 0.22), cut([[0.35, 0.72], [1.05, 0.7], [1.05, 0.72], [0.35, 0.76]], -0.06, 0.06));
const cruiser = (): Group => bike({ front: [0.33, 0.9], rear: [0.34, -0.84], wide: 0.15, seat: [0.72, -0.38], grip: [0.31, 1.02, 0.275], peg: [0.21, 0.42, -0.07] }, engine(0.22, 0.88, -0.2, 0.3), cut([[-1.1, 0.66], [-0.5, 0.72], [-0.5, 0.76], [-0.85, 0.76], [-1.15, 0.62]], -0.11, 0.11));
/** With a floor for the feet and a shield ahead of them. */
const scooter = (): Group => bike({ front: [0.24, 0.65], rear: [0.24, -0.6], wide: 0.09, seat: [0.8, -0.25], grip: [0.29, 1.07, 0.255], peg: [0.1, 0.42, 0.04] },
  cut([[-0.75, 0.3], [-0.1, 0.32], [-0.02, 0.7], [-0.6, 0.7], [-0.78, 0.55]], -0.17, 0.17), block([-0.2, 0.3, -0.1], [0.2, 0.38, 0.4]), cut([[0.36, 0.36], [0.44, 0.34], [0.34, 0.98], [0.28, 0.98]], -0.22, 0.22));

/** The places of the boxes in src/preview/props.ts, where both hands and feet are. */
const bicycle = (): Group => group(
  ...[0.53, -0.53].map((z) => group(...[ring([0, 0.34, z], 0.32, 0.018, 0)].map((tyre) => { tyre.rotation.z = Math.PI / 2; return tyre; }), rod([-0.05, 0.34, z], [0.05, 0.34, z], 0.025, DARK))),
  rod([0, 0.3, 0], [0, 0.88, -0.24], 0.016), rod([0, 0.3, 0], [0, 0.82, 0.4], 0.018), rod([0, 0.78, -0.2], [0, 0.88, 0.38], 0.016), rod([0, 0.3, 0], [0, 0.34, -0.53], 0.014), rod([0, 0.78, -0.2], [0, 0.34, -0.53], 0.012), rod([0, 0.34, 0.53], [0, 1.07, 0.42], 0.016),
  cut([[-0.4, 0.9], [-0.36, 0.95], [-0.1, 0.94], [-0.1, 0.91]], -0.06, 0.06, DARK), rod([-0.29, 1.08, 0.42], [0.29, 1.08, 0.42], 0.014, DARK), rod([-0.1, 0.3, 0], [0.1, 0.3, 0], 0.06, DARK),
);

/** Where the feet of its gunner are, and the hinge of the lid behind them, as in source/turrets.mjs. */
const HATCH: Triple = [-0.774, 2.38, -0.985];
const LID: Triple = [HATCH[0], HATCH[1] + 1.01, HATCH[2] - 0.455];
/** Its turret can be looked through, because somebody sits in it. */
function tank(): Group {
  const top = HATCH[1] + 0.95;
  return group(
    sides((m) => group(
      cut([[-3.7, 0], [3, 0], [3.9, 0.55], [3.8, 0.95], [-4.1, 0.95], [-4.2, 0.5]], m > 0 ? 1.15 : -1.85, m > 0 ? 1.85 : -1.15, DARK), ...[-3.2, -2.1, -1, 0.1, 1.2, 2.3].map((z) => wheel([m * 1.52, 0.36, z], 0.34, 0.74)), beside(m, [1.15, 1, -4.2], [1.9, 1.1, 3.9]),
    )),
    cut([[-4.1, 0.45], [3.2, 0.45], [4, 0.95], [2.6, 1.65], [-4.2, 1.65]], -1.15, 1.15), block([-1.9, 1.1, -4.1], [1.9, 1.65, 2.2]),
    rod([0, 1.65, 0.23], [0, 1.85, 0.23], 1.2, DARK),
    cut([[-2.9, 1.9], [1.6, 1.85], [2.1, 2.3], [1.2, top - 0.35], [-0.3, top - 0.02], [-2.9, top - 0.02]], -1.6, 1.6, CLEAR),
    rod([0, 2.35, 1.7], [0, 2.35, 2.6], 0.2, DARK), rod([0, 2.35, 2.6], [0, 2.35, 6.68], 0.085), rod([0, 2.35, 4.2], [0, 2.35, 4.9], 0.13),
    ring([HATCH[0], top, HATCH[2]], 0.44, 0.04, 0), hinged("lid-right", LID, rod([HATCH[0], top + 0.05, HATCH[2]], [HATCH[0], top + 0.1, HATCH[2]], 0.44)),
    rod([HATCH[0], top, HATCH[2] + POST_AT], [HATCH[0], HATCH[1] + 1.31, HATCH[2] + POST_AT], 0.03, DARK), movedBy(HATCH, roofGun()),
  );
}

/** Its gun in a window, which looks out to the side. */
const sideGun = (m: 1 | -1): Group => {
  const [x, y, z] = GUNS[m > 0 ? "left" : "right"];
  return group(rod([x, FLOOR, z], [x, y - 0.06, z], 0.03, DARK), rod([x - m * 0.32, y, z], [x + m * 0.35, y, z], 0.06), rod([x, y, z], [x + m * GUN.muzzle, y, z], 0.025, DARK), ...[-0.09, 0.09].map((aside) => rod([x - m * 0.34, y - 0.05, z + aside], [x - m * 0.34, y + 0.09, z + aside], 0.016, DARK)), rod([x - m * 0.34, y, z - 0.1], [x - m * 0.34, y, z + 0.1], 0.014, DARK));
};
/** Open at the doors and the windows. */
function helicopter(hasGuns: boolean): Group {
  const [roof, wide] = [2.1, 1.15];
  const seat = ([x, y, z]: Triple, back: readonly [x: number, z: number]): Group => group(block([x - 0.22, y, z - 0.22], [x + 0.22, y + SEAT, z + 0.22], DARK), block([x + back[0] * 0.28 - 0.04 - Math.abs(back[1]) * 0.18, y + SEAT, z + back[1] * 0.28 - 0.04 - Math.abs(back[0]) * 0.18], [x + back[0] * 0.28 + 0.04 + Math.abs(back[1]) * 0.18, y + SEAT + 0.6, z + back[1] * 0.28 + 0.04 + Math.abs(back[0]) * 0.18], DARK));
  const [[, hub], [side, high, far]] = [ROTORS.main, ROTORS.tail];
  return group(
    block([-wide, 0.45, -2.6], [wide, FLOOR, 3.1]), cut([[3.1, 0.45], [4, 0.65], [4.1, 0.95], [3.7, 1.2], [3.1, 1.2]], -0.95, 0.95), block([-0.85, 1, 3.05], [0.85, 1.25, 3.35], DARK),
    block([-wide, roof, -2.6], [wide, roof + 0.12, 2.6]), cut([[-2.8, roof + 0.12], [1.6, roof + 0.12], [1.1, 2.75], [-2.2, 2.8]], -0.75, 0.75),
    // The tail, its fin and the wings beside that.
    cut([[-2.6, 0.45], [-1.7, 0.45], [-1.7, roof], [-2.6, roof]], -wide, wide), cut([[-2.6, 0.9], [-9.1, 1.75], [-9.1, 2.15], [-2.6, roof + 0.12]], -0.35, 0.35), cut([[-8.7, 1.8], [-9.3, 1.75], [-9.8, high + 0.1], [-9.2, high + 0.1]], -0.08, 0.08), block([-1.9, 1.85, -9.3], [1.9, 1.93, -8.6]),
    sides((m) => group(
      wheel([m * 1.3, 0.33, 1.9], 0.33, 0.22), rod([m * 1.3, 0.33, 1.9], [m * 1, 0.6, 1.9], 0.05, DARK), rod([m * 0.95, 1.2, 3.3], [m * 0.9, roof, 2.5], 0.04), rod([m * wide, FLOOR, 2.05], [m * wide, roof, 2.05], 0.04), rod([m * wide, FLOOR, 1.05], [m * wide, roof, 1.05], 0.04), beside(m, [wide - 0.06, FLOOR, 1.1], [wide, 1.05, 2], GREY),
      rod([m * 0.9, roof + 0.1, ROPES.left[2]], [m * (ROPES.left[0] + 0.08), roof + 0.02, ROPES.left[2]], 0.035, DARK),
    )),
    sides((m, name) => hinged(`door-cabin-${name}`, [m * wide, FLOOR, 0], beside(m, [wide, FLOOR, -0.8], [wide + 0.05, roof, 1], CLEAR))),
    wheel([0, 0.25, -8.4], 0.25, 0.16), rod([0, 0.25, -8.4], [0, 1.75, -8.4], 0.05, DARK),
    seat(PILOT.at, [0, -1]), seat(COPILOT.at, [0, -1]), seat(GUNNERS.left.at, [-1, 0]), seat(GUNNERS.right.at, [1, 0]), rod([PILOT.at[0], FLOOR, PILOT.at[2] + 0.34], [PILOT.at[0], FLOOR + 0.68, PILOT.at[2] + 0.36], 0.016, DARK),
    rod([0, 2.75, 0], [0, hub, 0], 0.09, DARK), ...[45, 135].map((degrees) => { const [x, z] = [Math.sin(degrees * (Math.PI / 180)) * ROTORS.radius, Math.cos(degrees * (Math.PI / 180)) * ROTORS.radius]; return rod([-x, hub, -z], [x, hub, z], 0.045, DARK); }),
    rod([0, high, far], [side, high, far], 0.06, DARK), rod([side, high - ROTORS.tailRadius, far], [side, high + ROTORS.tailRadius, far], 0.035, DARK), rod([side, high, far - ROTORS.tailRadius], [side, high, far + ROTORS.tailRadius], 0.035, DARK),
    ...(hasGuns ? [sideGun(1), sideGun(-1)] : []),
  );
}

/** More of the gun on a tripod than the boxes of src/preview/props.ts have. It is around those. */
export const tripodGun = (): Group => group(
  rod([0, 0.92, 1.3], [0, 0.92, 1.85], 0.022, DARK), rod([0, 0.92, 1.85], [0, 0.92, 1.95], 0.034, DARK), rod([0, 0.75, 0.6], [0, 0.03, 1.25], 0.025, DARK), both((m) => group(rod([0, 0.75, 0.6], [m * 0.5, 0.03, 0.3], 0.025, DARK), rod([m * 0.1, 0.84, 0.4], [m * 0.1, 1, 0.4], 0.016, DARK))),
);

const MAKES: Readonly<Record<VehicleKind, () => Group>> = {
  car, humvee, humveeGun, pickup, pickupGun, motorbike, dirtBike, cruiser, scooter, bicycle, tank, helicopter: () => helicopter(false), helicopterGun: () => helicopter(true),
};
const made = new Map<VehicleKind, Group>();
/** One of its own, which shares its shapes with the others. */
export function vehicle(kind: VehicleKind): Group {
  let first = made.get(kind);
  if (!first) made.set(kind, (first = outlined(MAKES[kind]())));
  return first.clone();
}
