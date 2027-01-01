import { type Camera, MathUtils, Matrix4, OrthographicCamera, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { z } from "zod";
import { type Spot, spot, type Stage, triple } from "./stage";

const { degToRad } = MathUtils;
/** Degrees round the body from its front to its left, and degrees up. */
const VIEWS = {
  front: [0, 5], back: [180, 5], left: [90, 5], right: [-90, 5], "front-left": [45, 20], "front-right": [-45, 20], "back-left": [135, 20], "back-right": [-135, 20], above: [0, 89], below: [0, -89],
} as const satisfies Record<string, readonly [yaw: number, pitch: number]>;
/** Metres from what it looks at: the body, or a part of it. */
const USUAL = { body: 3.4, part: 1.1 };
const FAR = 200;

export const camera = z.object({
  name: z.string().optional().describe("What to call it in the answer"),
  view: z.enum(Object.keys(VIEWS) as [keyof typeof VIEWS]).default("front-left").describe("The side on which the camera is, as the body sees it: `left` shows its left side"),
  yaw: z.number().optional().describe("Instead of `view`: degrees around what it looks at. 0 is in front of it, 90 on its left, 180 behind"),
  pitch: z.number().min(-90).max(90).optional().describe("Instead of `view`: degrees above it"),
  focus: spot.default("body").describe("What the camera looks at and goes around, such as `rightHand`"),
  distance: z.number().min(0.05).max(100).optional().describe(`Metres from it. Without it, ${USUAL.body} from the body and ${USUAL.part} from a bone. Vehicles need about 8`),
  turns_along: z.boolean().default(false).describe("Goes round with a body that turns"),
  follows: z.boolean().default(true).describe("Goes along with what it looks at. Without that it stays where it is at the first moment"),
  position: spot.optional().describe("Puts the camera exactly here, instead of around `focus`. With a bone it is carried by that bone: {bone: \"head\", offset: [0, 0.1, 0.12]} sees what the eyes see"),
  look_at: spot.optional().describe("With `position`: what to look at"),
  look: triple.optional().describe("With `position`: the direction to look in. Along the axes of the bone if it is on one, and of the world otherwise. [0, 0, 1] is ahead, and without `look_at` also the usual one"),
  roll: z.number().default(0).describe("Degrees that the camera is turned around its own direction"),
  fov: z.number().min(5).max(150).default(40).describe("Degrees from the top to the bottom of the picture"),
  height: z.number().min(0.02).max(100).optional().describe("Without perspective, and this many metres high. Good for comparing and measuring"),
  near: z.number().min(0.001).max(50).default(0.02).describe("Metres before which nothing is seen. A larger one cuts away what is in front"),
});
export type CameraWish = z.infer<typeof camera>;

const isOnBone = (where: Spot): where is Extract<Spot, { bone: string }> | string => (typeof where === "string" ? where !== "body" : !Array.isArray(where));

/** Where a camera is at the moment that the stage shows. */
export function cameraFor(stage: Stage, wish: CameraWish, aspect: number): { readonly camera: Camera; readonly position: Vector3; readonly target: Vector3 } {
  const { position, focus, roll, fov, height, near } = wish;
  const eye = new Vector3();
  const target = new Vector3();
  const up = new Vector3(0, 1, 0);
  if (position !== undefined) {
    eye.copy(stage.placeOf(position));
    if (wish.look_at !== undefined) target.copy(stage.placeOf(wish.look_at));
    else {
      const turn = new Quaternion();
      if (isOnBone(position)) {
        const [bone, who] = typeof position === "string" ? [position, 0] : [position.bone, position.who];
        stage.boneOf(bone, who).getWorldQuaternion(turn);
      }
      target.set(...(wish.look ?? [0, 0, 1])).normalize().applyQuaternion(turn).add(eye);
      up.applyQuaternion(turn);
    }
  } else {
    const [yaw, pitch] = [degToRad(wish.yaw ?? VIEWS[wish.view][0]) + (wish.turns_along ? stage.people[0].root.rotation.y : 0), degToRad(wish.pitch ?? VIEWS[wish.view][1])];
    target.copy(stage.placeOf(focus));
    eye.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(wish.distance ?? (isOnBone(focus) ? USUAL.part : USUAL.body)).add(target);
  }
  const ahead = target.clone().sub(eye).normalize();
  // Straight up or down, the top of the picture is where the body looks.
  if (Math.abs(ahead.dot(up)) > 0.999) up.set(0, 0, 1);
  const camera = height === undefined ? new PerspectiveCamera(fov, aspect, near, FAR) : new OrthographicCamera((-height * aspect) / 2, (height * aspect) / 2, height / 2, -height / 2, near, FAR);
  camera.position.copy(eye);
  camera.quaternion.setFromRotationMatrix(new Matrix4().lookAt(eye, target, up));
  camera.rotateZ(degToRad(-roll));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  return { camera, position: eye, target };
}
