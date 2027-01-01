/** Every human has these bones, whichever mod it comes from, so all of them can use the same animations. */
const PARENTS = {
  hips: null,
  spine: "hips",
  chest: "spine",
  neck: "chest",
  head: "neck",
  leftShoulder: "chest",
  leftUpperArm: "leftShoulder",
  leftLowerArm: "leftUpperArm",
  leftHand: "leftLowerArm",
  rightShoulder: "chest",
  rightUpperArm: "rightShoulder",
  rightLowerArm: "rightUpperArm",
  rightHand: "rightLowerArm",
  leftUpperLeg: "hips",
  leftLowerLeg: "leftUpperLeg",
  leftFoot: "leftLowerLeg",
  leftToes: "leftFoot",
  rightUpperLeg: "hips",
  rightLowerLeg: "rightUpperLeg",
  rightFoot: "rightLowerLeg",
  rightToes: "rightFoot",
} as const;

export type Bone = keyof typeof PARENTS;
/** Parents come before their children. */
export const BONES = Object.keys(PARENTS) as Bone[];
export const parentOf = (bone: Bone): Bone | null => PARENTS[bone];
export const isBone = (v: unknown): v is Bone => typeof v === "string" && Object.hasOwn(PARENTS, v);
/** The bones above the hips, which can move by themselves while the legs do something else. */
export const isUpper = (bone: Bone): boolean => bone === "spine" || (PARENTS[bone] !== null && isUpper(PARENTS[bone]));

export type BodySide = "left" | "right";
/** From the thumb's side to the other one, and the thumb itself. */
export const FINGERS = ["IndexFinger", "MiddleFinger", "RingFinger", "LittleFinger", "Thumb"] as const;
/** The bones of a finger, from the hand on, such as `leftThumb`, `leftThumbMiddle` and `leftThumbTip`. Every human has them too, but animations only say how a whole hand is (`HandPose` in animation.ts). */
export const fingerBones = (side: BodySide, finger: (typeof FINGERS)[number]): string[] => ["", "Middle", "Tip"].map((part) => side + finger + part);
