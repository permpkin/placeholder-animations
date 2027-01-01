import type { Object3D } from "three";
import { type Model, outlined, type Surroundings, vehiclesAround } from "../src/preview";
import { launcher, ON_SHOULDER } from "./weapons";
import { SPOTS, tripodGun, vehicle } from "./vehicles";

const PARKED = vehiclesAround(SPOTS);
/** Metres from the feet of somebody down to the ground, for those who are up on a vehicle. */
export const heightOf = (animation: string): number => Math.max(0, ...(PARKED[animation] ?? []).map(({ at }) => -at[1]));
/** What `PATHS` moves that isn't just boxes here. */
const MOVED = ["bicycle", "car", "motorbike"] as const;
const AT_TRIPOD: readonly Model[] = [{ make: async () => outlined(tripodGun()), at: [0, 0, 0] }];

/** Plain grey models for the vehicles and mounted guns around whoever has these bones. */
export const surroundingsOf = (root: Object3D): Surroundings => ({
  around: (animation) => (animation === "man-gun" || animation === "reload-belt" ? AT_TRIPOD : (PARKED[animation] ?? []).map(({ vehicle: kind, ...model }) => ({ ...model, make: async () => vehicle(kind) }))),
  moved: (thing) => {
    const kind = MOVED.find((it) => it === thing);
    return kind ? Promise.resolve(vehicle(kind)) : null;
  },
  give: (animation) => {
    if (!animation.endsWith("-launcher")) return [];
    const tube = launcher();
    tube.position.set(...ON_SHOULDER.at);
    tube.rotation.set(...ON_SHOULDER.turn);
    root.getObjectByName("rightHand")!.add(tube);
    return [tube];
  },
});
