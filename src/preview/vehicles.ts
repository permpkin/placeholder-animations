import type { Triple } from "../animation";
import { type Berth, CHIEFS, COPILOT, DOOR_SLIDES, GUNNERS, PILOT, TROOPS } from "../helicopter";
import { HURRIES, LIDS, type Turns } from "../things";
import type { Model, Opening } from "./props";

/** Those that people get into by themselves, and where they stand for that: metres to the left of its middle and ahead. */
export type SeatedKind = "car" | "humvee" | "motorbike" | "dirtBike" | "cruiser" | "scooter";
export type Spots = Readonly<Record<SeatedKind, readonly [left: number, ahead: number]>>;
/** Some have a gun with somebody behind it. */
export type VehicleKind = SeatedKind | "bicycle" | "pickup" | "tank" | "humveeGun" | "pickupGun" | "helicopter" | "helicopterGun";

/** A vehicle that stands around an animation. Its front is ahead, and its doors and lids are parts with names that `opens` and `slid` use. */
export type Parked = Omit<Model, "make"> & { readonly vehicle: VehicleKind };
const HAS_DOORS: ReadonlySet<SeatedKind> = new Set(["car", "humvee"]);

/** The vehicles of each animation that needs any. `spots` are those of the models that are shown. */
export function vehiclesAround(spots: Spots): Readonly<Record<string, readonly Parked[]>> {
  /** How far the rider of a bike is from where it got on, as in source/bikes.mjs. */
  const BESIDE = -0.55;

  /** A vehicle beside whose left front door, or whatever it has instead, somebody stands. `left` and `ahead` are how far they already are from that place. */
  function driven(kind: SeatedKind, turns: Turns, left = 0, ahead = 0): Parked[] {
    const stands = spots[kind];
    return [{ vehicle: kind, at: [-stands[0] - left, 0, -stands[1] - ahead], opens: HAS_DOORS.has(kind) ? [{ part: "door-left", axis: "y", turns: turns.map(([at, degrees]) => [at, -degrees]) }] : [] }];
  }
  /** The same for its other side. */
  const drivenRight = (kind: SeatedKind, turns: Turns, left = 0, ahead = 0): Parked[] => driven(kind, []).map((it) => ({ ...it, at: [-it.at[0] - left, 0, it.at[2] - ahead], opens: [{ part: "door-right", axis: "y", turns }] }));
  /** Degrees that somebody turns to lean out of a window, as in source/windows-of-cars.mjs. */
  const WINDOW_TURN = 75;
  /** Where a place is for somebody who has turned to the left. */
  const turnedBy = ([x, y, z]: Triple, degrees: number): Triple => {
    const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)];
    return [x * cos - z * sin, y, x * sin + z * cos];
  };
  const PULLED = [[0, 0], [0.5, 0], [0.68, 14], [0.85, 38], [1, 58], [1.1, 68]] as const;
  const PUSHED = [[0, 68], [0.35, 68], [0.5, 55], [0.75, 12], [0.85, 0]] as const;
  const bike = (name: "motorbike" | "dirt-bike" | "cruiser" | "scooter", kind: SeatedKind): Readonly<Record<string, readonly Parked[]>> => ({
    [`get-on-${name}`]: driven(kind, []), [`ride-${name}`]: driven(kind, [], BESIDE), [`get-off-${name}`]: driven(kind, [], BESIDE),
  });
  const onSeats = (seat: string, models: readonly Parked[]): Readonly<Record<string, readonly Parked[]>> => ({ [`shake-fist-${seat}`]: models, [`dance-${seat}`]: models });
  const onBike = (bike: string, models: readonly Parked[]): Readonly<Record<string, readonly Parked[]>> => ({
    ...onSeats(bike, models), [`kick-left-${bike}`]: models, [`kick-right-${bike}`]: models, [`in-air-${bike}`]: models,
  });
  /** For somebody who stands beside whoever is at the open front door, and looks at it. */
  function aside(kind: "car" | "humvee", left: number, ahead: number, side: "left" | "right" = "left"): Parked[] {
    const [beside, along] = spots[kind];
    const m = side === "left" ? 1 : -1;
    return [{ vehicle: kind, at: [m * (-along - ahead), 0, left + beside], turn: m * 90, opens: [{ part: `door-${side}`, axis: "y", turns: [[0, -m * 68]] }] }];
  }

  /** Vehicles whose gunner stands with the feet at 0, as in source/turrets.mjs. */
  const HUMVEE_RING: Triple = [0, -1.25, 0.3];
  const TANK_RING: Triple = [0.774, -2.38, 0.985];
  /** The lid behind the gunner. */
  const lid = (turns: Turns): Opening => ({ part: "lid-right", axis: "x", turns: turns.map(([at, degrees]) => [at, -degrees]) });
  const tank = (turns: Turns): Parked[] => [{ vehicle: "tank", at: TANK_RING, opens: [lid(turns)] }];

  /** A car whose bonnet somebody stands before, as far away as in source/engines.mjs. */
  const ahead = (turns: Turns): Parked[] => [{ vehicle: "car", at: [0, 0, 2.9], turn: 180, opens: [{ part: "bonnet", axis: "x", turns }] }];

  /** Models around those who need them. */
  const AT_REST: Readonly<Record<string, readonly Parked[]>> = {
    "open-vehicle-door": driven("humvee", PULLED),
    "close-vehicle-door": driven("humvee", PUSHED),
    "get-into-vehicle": driven("humvee", [[0, 68]]),
    "get-out-of-vehicle": driven("humvee", [[0, 68]], -0.95, 0.35),
    drive: driven("humvee", [[0, 68]], -0.95, 0.35),
    "open-vehicle-door-right": drivenRight("humvee", PULLED),
    "close-vehicle-door-right": drivenRight("humvee", PUSHED),
    "get-into-vehicle-right": drivenRight("humvee", [[0, 68]]),
    "get-out-of-vehicle-right": drivenRight("humvee", [[0, 68]], 0.95, 0.35),
    "ride-vehicle": drivenRight("humvee", [[0, 0]], 0.95, 0.35),
    ...Object.fromEntries((["lean-out-of", "aim-from", "lean-into"] as const).flatMap((name) => (["left", "right"] as const).flatMap((side) => {
      const [seat, m] = [0.95, side === "left" ? 1 : -1];
      // The second one begins turned to the window.
      const at = (models: Parked[]): Parked[] => (name === "lean-out-of" ? models : models.map((it) => ({ ...it, at: turnedBy(it.at, m * WINDOW_TURN), turn: -m * WINDOW_TURN })));
      return [[`${name}-car-${side}`, at(m > 0 ? driven("car", [[0, 0]], -seat, 0.35) : drivenRight("car", [[0, 0]], seat, 0.35))], [`${name}-vehicle-${side}`, at(m > 0 ? driven("humvee", [[0, 0]], -seat, 0.35) : drivenRight("humvee", [[0, 0]], seat, 0.35))]];
    }))),
    "open-car-door": driven("car", PULLED),
    "close-car-door": driven("car", PUSHED),
    "get-into-car": driven("car", [[0, 68]]),
    "get-out-of-car": driven("car", [[0, 68]], -0.95, 0.35),
    "drive-car": driven("car", [[0, 68]], -0.95, 0.35),
    ...bike("motorbike", "motorbike"),
    ...bike("dirt-bike", "dirtBike"),
    ...bike("cruiser", "cruiser"),
    ...bike("scooter", "scooter"),
    ...onSeats("car", driven("car", [[0, 0]], -0.95, 0.35)),
    ...onSeats("vehicle", driven("humvee", [[0, 0]], -0.95, 0.35)),
    ...onBike("motorbike", driven("motorbike", [], BESIDE)),
    ...onBike("dirt-bike", driven("dirtBike", [], BESIDE)),
    ...onBike("cruiser", driven("cruiser", [], BESIDE)),
    ...onBike("scooter", driven("scooter", [], BESIDE)),
    ...onBike("bicycle", [{ vehicle: "bicycle", at: [0, 0, 0] }]),
    "brace-for-cannon": tank([[0, 100]]),
    "get-on-bicycle": [{ vehicle: "bicycle", at: [-0.42, 0, 0.1] }],
    "get-off-bicycle": [{ vehicle: "bicycle", at: [0, 0, 0] }],
    "ride-bicycle": [{ vehicle: "bicycle", at: [0, 0, 0] }],
    "hold-bicycle": [{ vehicle: "bicycle", at: [-0.42, 0, 0.1] }],
    "handcuffed-ride": driven("humvee", [[0, 68]], -0.95, 0.35),
    "put-in-vehicle": aside("humvee", 0.6, -0.08),
    "pull-from-vehicle": aside("humvee", 0.6, -0.08),
    "put-in-vehicle-right": aside("humvee", 0.6, -0.08, "right"),
    "pull-from-vehicle-right": aside("humvee", 0.6, -0.08, "right"),
    ...Object.fromEntries((["fierce", "punch", "pistol", "rifle", "knife"] as const).flatMap((how) => [
      [`drag-out-of-vehicle-${how}`, aside("humvee", 0.6, -0.08)], [`drag-out-of-vehicle-right-${how}`, aside("humvee", 0.6, -0.08, "right")],
      [`drag-out-of-car-${how}`, aside("car", 0.6, -0.08)], [`drag-out-of-car-right-${how}`, aside("car", 0.6, -0.08, "right")],
    ])),
    ...Object.fromEntries(["start-engine", "start-engine-fail", "start-engine-hit-dash"].flatMap((name) => [[`${name}-car`, driven("car", [[0, 0]], -0.95, 0.35)], [`${name}-vehicle`, driven("humvee", [[0, 0]], -0.95, 0.35)]])),
    "get-out-of-vehicle-fighting": driven("humvee", [[0, 68]], -0.95, 0.35),
    "get-out-of-vehicle-right-fighting": drivenRight("humvee", [[0, 68]], 0.95, 0.35),
    "get-out-of-car-fighting": driven("car", [[0, 68]], -0.95, 0.35),
    "get-out-of-car-right-fighting": drivenRight("car", [[0, 68]], 0.95, 0.35),
    "load-body-in-truck": [{ vehicle: "pickup", at: [0, 0, 3.36], opens: [{ part: "tailgate", axis: "x", turns: [[0, -95]] }] }],
    "open-bonnet": ahead([[0, 0], [1.05, 0], [1.2, -5], [1.75, -38]]),
    "inspect-engine": ahead([[0, -38]]),
    "repair-engine": ahead([[0, -38]]),
    "close-bonnet": ahead([[0, -38], [0.75, -38], [1.15, -11], [1.36, 0]]),
    "drag-out-of-vehicle": aside("humvee", 0.6, -0.08),
    "drag-out-of-vehicle-right": aside("humvee", 0.6, -0.08, "right"),
    "drag-out-of-car": aside("car", 0.6, -0.08),
    "drag-out-of-car-right": aside("car", 0.6, -0.08, "right"),
    "pull-body-out-of-vehicle": aside("humvee", 0.6, -0.2),
    "pull-body-out-of-vehicle-right": aside("humvee", 0.6, -0.2, "right"),
    "pull-body-out-of-car": aside("car", 0.6, -0.2),
    "pull-body-out-of-car-right": aside("car", 0.6, -0.2, "right"),
    "slumped-in-vehicle": driven("humvee", [[0, 0]], -0.95, 0.35),
    "slumped-in-car": driven("car", [[0, 0]], -0.95, 0.35),
    "mount-turret": [{ vehicle: "humveeGun", at: [0, 0, 2.85] }],
    "leave-turret": [{ vehicle: "humveeGun", at: HUMVEE_RING }],
    "mount-truck-gun": [{ vehicle: "pickupGun", at: [0, 0, 2.97] }],
    "leave-truck-gun": [{ vehicle: "pickupGun", at: [0, -1.17, 1.49] }],
    "man-turret": [{ vehicle: "humveeGun", at: HUMVEE_RING }],
    "fire-turret": tank([[0, 100]]),
    "tank-inside": tank([[0, 0]]),
    "tank-open-lid": tank(LIDS["tank-open-lid"]),
    "tank-close-lid": tank(LIDS["tank-close-lid"]),
    "tank-get-out": tank(LIDS["tank-get-out"]),
    // Its right side is ahead.
    "tank-get-in": [{ vehicle: "tank", at: [-0.985, 0, 2.75], turn: -90, opens: [lid(LIDS["tank-get-in"])] }],
  };

  /** The helicopter around somebody who has a place in it, with the doors of its cabin open. */
  function flown({ at: [left, up, along], turn }: Berth, isOpen: boolean, vehicle: VehicleKind = "helicopter"): Parked[] {
    const at: Triple = turn === 0 ? [-left, -up, -along] : turn > 0 ? [along, -up, -left] : [-along, -up, left];
    return [{ vehicle, at, turn: -turn, slid: isOpen ? (["left", "right"] as const).map((side) => ({ part: `door-cabin-${side}`, by: [0, 0, -DOOR_SLIDES] })) : [] }];
  }
  const IN_HELICOPTER: Readonly<Record<string, readonly Parked[]>> = {
    ...Object.fromEntries(["", "-look-around", "-look-out"].flatMap((end) => [[`helicopter-pilot${end}`, flown(PILOT, false)], [`helicopter-copilot${end}`, flown(COPILOT, false)]])),
    ...Object.fromEntries(["man-door-gun", "fire-door-gun"].map((name) => [name, flown(GUNNERS.left, false, "helicopterGun")])),
    ...Object.fromEntries(["helicopter-ride", "helicopter-onto-rope", "helicopter-step-out"].map((name) => [name, flown(TROOPS.left[0], true)])),
    "helicopter-crew": flown(CHIEFS.left, true),
    ...Object.fromEntries((["left", "right"] as const).flatMap((side) => ["hold", "drop", "pull"].map((does) => [`helicopter-${does}-rope-${side}`, flown(CHIEFS[side], true)]))),
  };

  /** The same around those in a hurry, with everything that opens sooner. */
  return {
    ...AT_REST,
    ...IN_HELICOPTER,
    ...Object.fromEntries(Object.entries(AT_REST).flatMap(([name, models]) => {
      const rate = name.startsWith("tank-get-") ? HURRIES.tank : name.startsWith("get-o") && !name.includes("-of-") ? HURRIES.bike : /^(open|close|get-into|get-out-of)-(car|vehicle)/.test(name) ? HURRIES.car : null;
      return rate === null ? [] : [[`${name}-fast`, models.map((it) => ({ ...it, opens: it.opens?.map((swing) => ({ ...swing, turns: swing.turns.map(([at, degrees]) => [at / rate, degrees] as const) })) }))]];
    })),
  };
}
