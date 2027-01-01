import { Matrix4, Quaternion, Vector3 } from "three";
import type { GunHolder } from "../animation";
import type { Bone } from "../skeleton";

/** Where a gun hangs on a bone: where its grip is there, in metres, and how it is turned. */
export interface Hook {
  readonly bone: Bone;
  readonly grip: Vector3;
  readonly turn: Quaternion;
}
/** How a gun lies in each hand, the same as GRIP in source/rig.mjs. Its barrel (+z) goes where the hand points, and its top (+y) to the thumb. */
const inHand = (m: 1 | -1): Hook => ({
  bone: m > 0 ? "leftHand" : "rightHand",
  grip: new Vector3(m * 0.085, -0.035, 0.03),
  turn: new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0, m, 0), new Vector3(0, 0, 1), new Vector3(m, 0, 0))),
});
/** In a hand, or at the side with the barrel down. */
export const HOOKS = {
  left: inHand(1),
  right: inHand(-1),
  side: { bone: "chest", grip: new Vector3(-0.25, -0.05, -0.1), turn: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2) },
} as const satisfies Partial<Record<GunHolder, Hook>>;
export const isHook = (holder: GunHolder): holder is keyof typeof HOOKS => holder in HOOKS;
/** What keeps a gun just where it is at that moment. */
export const KEEPERS = { "left-as-is": "leftHand", "chest-as-is": "chest" } as const satisfies Partial<Record<GunHolder, Bone>>;
