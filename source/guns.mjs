// A machine gun on a low tripod. Its middle is on the ground, and the soldier stands behind it.
import { above, make, step, wave, world } from "./rig.mjs";

/** Metres that the middle of the gun is ahead. The previewer has the same gun. */
const AHEAD = 0.55;
/** Where its grips are: to the sides, up, and behind its middle. */
const GRIPS = { x: 0.1, height: 0.92, z: AHEAD - 0.15 };
const onGrip = (m) => ({ at: [m * (GRIPS.x + 0.03), GRIPS.height - 0.02, GRIPS.z - 0.09], fingers: [-m * 0.3, 0.2, 1], palm: [-m, 0, 0.2], elbow: [m * 0.9, -0.8, -0.3], fist: 58 });
/** Down on one knee, with the head just above the gun. */
const KNEELS = {
  place: above([0, 0.46, -0.06]), hips: [10, 0, 0], spine: [8, 0, 0], chest: [8, 0, 0], neck: [-8, 0, 0], head: [-10, 0, 0],
  leftFoot: { ...step(0.19, 0.22, 0, 0, 14), knee: [0.35, 0.3, 1] }, rightFoot: { at: [-0.16, 0.17, -0.42], turn: [62, -8], knee: [-0.35, -0.6, 1], toes: -50 },
};
make("man-gun", { part: "whole", seconds: 5, repeats: true, blend: 0.35, gun: [[0, "side"]] }, (time) => {
  const look = wave(time / 5);
  return { ...KNEELS, chest: [8 - wave(time / 2.5), 0, 0], neck: [-8, look * 3, 0], head: [-10, look * 5, 0], leftHand: world(onGrip(1)), rightHand: world(onGrip(-1)) };
});
