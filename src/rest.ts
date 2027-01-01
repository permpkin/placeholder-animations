import type { Triple } from "./animation";

/** Metres to the left, up and ahead of the point between the feet, for the middle and the left side of the body in its T-pose. No bone is turned in it. */
const LEFT: Readonly<Record<string, Triple>> = {
  hips: [0, 0.855, -0.015],
  spine: [0, 0.925, -0.01],
  chest: [0, 1.12, 0],
  neck: [0, 1.415, -0.03],
  head: [0, 1.465, -0.015],
  leftShoulder: [0.045, 1.36, -0.05],
  leftUpperArm: [0.17, 1.375, -0.055],
  leftLowerArm: [0.415, 1.375, -0.06],
  leftHand: [0.655, 1.375, -0.035],
  leftIndexFinger: [0.7361, 1.3467, 0.0183],
  leftIndexFingerMiddle: [0.7725, 1.334, 0.0289],
  leftIndexFingerTip: [0.7947, 1.3196, 0.0343],
  leftMiddleFinger: [0.7451, 1.3509, -0.0026],
  leftMiddleFingerMiddle: [0.7856, 1.3366, 0.0067],
  leftMiddleFingerTip: [0.8094, 1.3206, 0.0108],
  leftRingFinger: [0.748, 1.3545, -0.0254],
  leftRingFingerMiddle: [0.7861, 1.3403, -0.0198],
  leftRingFingerTip: [0.8079, 1.3245, -0.018],
  leftLittleFinger: [0.7459, 1.3589, -0.0483],
  leftLittleFingerMiddle: [0.7766, 1.3469, -0.0463],
  leftLittleFingerTip: [0.794, 1.3334, -0.0464],
  leftThumb: [0.6678, 1.3582, -0.0156],
  leftThumbMiddle: [0.6865, 1.3352, 0.018],
  leftThumbTip: [0.7058, 1.3134, 0.0362],
  leftUpperLeg: [0.095, 0.855, -0.015],
  leftLowerLeg: [0.125, 0.49, -0.005],
  leftFoot: [0.15, 0.095, -0.06],
  leftToes: [0.16, 0.01, 0.08],
};

/** Where every bone of the body is that all animations are made on, fingers too. Models with other sizes can use them as well, but their hands and feet end up a little beside what they touch. */
export const PLACES: Readonly<Record<string, Triple>> = Object.fromEntries(Object.entries(LEFT).flatMap(([name, place]) => {
  const [x, y, z] = place;
  return name.startsWith("left") ? [[name, place], [name.replace("left", "right"), [-x, y, z]]] : [[name, place]];
}));
