import type { ColliderDesc, ImpulseJoint, RigidBody } from "@dimforge/rapier3d-compat";
import { Box3, MathUtils, type Object3D, Quaternion, Vector3 } from "three";
import type { Triple } from "../animation";
import { type Bone, parentOf } from "../skeleton";
import type { Limp, PhysicsWorld } from "./world";

type Range = readonly [least: number, most: number];
/** Something of a body that doesn't bend. The bones between it and the next one stay as they were. */
export interface Part {
  /** It lies as this one does. */
  readonly bone: Bone;
  readonly to: Bone | null;
  /** The middle line of its shape, in metres from its bone while the arms are held out to the sides. */
  readonly line: readonly [from: Triple, to: Triple];
  /** How thick it is around that: a capsule, or a box that ends where the line does. */
  readonly shape: { readonly radius: number } | { readonly side: number; readonly front: number };
  /** Kilograms. */
  readonly mass: number;
  /** Degrees that it can turn on the part before it. Null without any limits. */
  readonly bends: readonly [x: Range, y: Range, z: Range] | null;
}
/** What a body is made of. */
export interface Build {
  readonly parts: readonly Part[];
  /** How much it slows down by itself. */
  readonly damping: { readonly moves: number; readonly turns: number };
  readonly friction: number;
  /** Whether parts that are joined can push each other. */
  readonly neighboursTouch: boolean;
  /** Whether it is kept from going through thin things. */
  readonly isFast: boolean;
}

/** Those on the right are the mirror image of those on the left. */
const LEFT: readonly (Omit<Part, "bone" | "to" | "bends"> & { bends: NonNullable<Part["bends"]>; bone: `left${string}` & Bone; to: Bone })[] = [
  { bone: "leftUpperArm", to: "spine", line: [[0.05, 0, 0], [0.24, 0, 0]], shape: { radius: 0.05 }, mass: 2.5, bends: [[-70, 70], [-120, 40], [-85, 70]] },
  { bone: "leftLowerArm", to: "leftUpperArm", line: [[0.03, 0, 0], [0.34, 0, 0.02]], shape: { radius: 0.042 }, mass: 2, bends: [[-70, 70], [-140, 3], [-8, 8]] },
  { bone: "leftUpperLeg", to: "hips", line: [[0, -0.06, 0], [0.03, -0.35, 0.01]], shape: { radius: 0.075 }, mass: 9, bends: [[-110, 20], [-35, 35], [-12, 45]] },
  { bone: "leftLowerLeg", to: "leftUpperLeg", line: [[0, -0.04, 0], [0.02, -0.36, -0.05]], shape: { radius: 0.055 }, mass: 4, bends: [[-2, 135], [-8, 8], [-5, 5]] },
  { bone: "leftFoot", to: "leftLowerLeg", line: [[0, -0.05, -0.02], [0.01, -0.055, 0.15]], shape: { radius: 0.04 }, mass: 1.2, bends: [[-25, 45], [-15, 15], [-15, 15]] },
];
const PARTS: readonly Part[] = [
  { bone: "hips", to: null, line: [[-0.06, 0.02, 0], [0.06, 0.02, 0]], shape: { radius: 0.11 }, mass: 13, bends: null },
  { bone: "spine", to: "hips", line: [[0, 0.16, 0], [0, 0.35, -0.01]], shape: { radius: 0.14 }, mass: 26, bends: [[-25, 50], [-30, 30], [-25, 25]] },
  { bone: "neck", to: "spine", line: [[0, 0.16, 0.01], [0, 0.2, 0.01]], shape: { radius: 0.1 }, mass: 5.5, bends: [[-40, 40], [-50, 50], [-30, 30]] },
  ...LEFT,
  ...LEFT.map(({ bone, to, line, bends: [x, y, z], ...rest }): Part => {
    const other = (name: Bone): Bone => name.replace("left", "right") as Bone;
    const mirrored = ([a, b, c]: Triple): Triple => [-a, b, c];
    const back = ([least, most]: Range): Range => [-most, -least];
    return { ...rest, bone: other(bone), to: other(to), line: [mirrored(line[0]), mirrored(line[1])], bends: [x, back(y), back(z)] };
  }),
];
/** Share of a push that the rest of the body gets when only one part was hit. */
const ALONG = 0.45;
/** Radians a second that a push of 1 m/s gives a limb for each metre that it is beside its middle, and the most of it. */
const SPINS = 12;
const FASTEST = 12;
/** Metres from the middle of a limb in which a bullet hits it. */
const STRUCK = 0.22;
/** A blast comes from below, so what is a metre lower gets this much more of its push, and what is higher less. That makes it tumble. */
const TUMBLE = 0.9;
/** Doors weigh a share of a tonne, and this has to count the same. */
const TONNES = 0.001;
/** For bodies that touch nothing. */
const NOTHING = 0;
/** For guns, and for bodies of ours. Muscles and joints aren't loose, and without this they would flap around. */
const DAMPING = { moves: 0.1, turns: 1.6 };
const FRICTION = 0.9;
/** A body that falls as if it had no muscles left. */
export const BODY: Build = { parts: PARTS, damping: DAMPING, friction: FRICTION, neighboursTouch: false, isFast: true };
/** Seconds after which it stays as it is, even if it still trembles. A push, or something below it that goes, sets it free. */
const LONGEST = 4;
const GUN = { mass: 3.5, thinnest: 0.02 };
/** Metres that the root of the figure is below its hips, so that it is drawn whenever it is in view. */
const ROOT = 0.85;

const UP = new Vector3(0, 1, 0);
const v = new Vector3();
const w = new Vector3();
const q = new Quaternion();
const p = new Quaternion();

export interface Limb {
  readonly part: Part;
  readonly body: RigidBody;
  readonly bone: Object3D;
  /** How its bone lies on the part before it, without what the joint does. Null for the first. */
  readonly on: { readonly body: RigidBody; readonly turn: Quaternion } | null;
}

function start({ rapier, world }: PhysicsWorld, at: Object3D, velocity: Vector3, { damping, isFast }: Pick<Build, "damping" | "isFast"> = BODY): RigidBody {
  const { x, y, z } = at.getWorldPosition(v);
  return world.createRigidBody(rapier.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(at.getWorldQuaternion(q))
    .setLinvel(velocity.x, velocity.y, velocity.z).setLinearDamping(damping.moves).setAngularDamping(damping.turns).setCcdEnabled(isFast));
}
function give({ world, loose }: PhysicsWorld, body: RigidBody, shape: ColliderDesc, kilograms: number, groups: number = loose, friction = FRICTION): void {
  world.createCollider(shape.setMass(kilograms * TONNES).setFriction(friction).setRestitution(0).setCollisionGroups(groups), body);
}

function embody(world: PhysicsWorld, build: Build, { line: [from, to], shape, mass }: Part, bone: Object3D, velocity: Vector3, groups: number): RigidBody {
  const body = start(world, bone, velocity, build);
  const along = v.set(...to).sub(w.set(...from));
  const half = along.length() / 2;
  const { x, y, z } = w.addScaledVector(along, 0.5);
  const { ColliderDesc } = world.rapier;
  const solid = "radius" in shape ? ColliderDesc.capsule(half, shape.radius) : ColliderDesc.cuboid(shape.side / 2, half, shape.front / 2);
  give(world, body, solid.setTranslation(x, y, z).setRotation(q.setFromUnitVectors(UP, along.normalize())), mass, groups, build.friction);
  return body;
}

function join({ rapier, world }: PhysicsWorld, { neighboursTouch }: Build, { bends }: Part, before: RigidBody, body: RigidBody, turn: Quaternion, bone: Object3D): void {
  const at = bone.getWorldPosition(v).sub(before.translation() as Vector3).applyQuaternion(p.copy(before.rotation() as Quaternion).invert());
  const joint: ImpulseJoint = world.createImpulseJoint(rapier.JointData.spherical(at, { x: 0, y: 0, z: 0 }), before, body, true);
  joint.setContactsEnabled(neighboursTouch);
  if (!bends) return;
  joint.setFrameX1(turn);
  // Rapier measures bends by these numbers. An animation may go further than the joint, and it isn't torn out of that.
  const { x, y, z, w: side } = bone.quaternion;
  const now = [x, y, z].map((part) => 2 * Math.asin(MathUtils.clamp(side < 0 ? -part : part, -1, 1)));
  const { JointAxis } = rapier;
  [JointAxis.AngX, JointAxis.AngY, JointAxis.AngZ].forEach((axis, i) => {
    const [least, most] = bends[i].map(MathUtils.degToRad);
    world.impulseJoints.raw.jointSetLimits(joint.handle, axis as number, Math.min(least, now[i]), Math.max(most, now[i]));
  });
}

/** Makes a body for each of these parts where it is right now, and joins them. `isSolid` says whether they touch what is around. */
export function buildLimbs(world: PhysicsWorld, figure: Limp, build: Build, velocity: Vector3, isSolid: boolean): Limb[] {
  figure.root.updateWorldMatrix(true, true);
  const made = new Map<Bone, RigidBody>();
  return build.parts.map((part) => {
    const bone = figure.bone(part.bone);
    const body = embody(world, build, part, bone, velocity, isSolid ? world.loose : NOTHING);
    made.set(part.bone, body);
    const before = part.to === null ? undefined : made.get(part.to);
    if (!before) return { part, body, bone, on: null };
    const turn = q.copy(before.rotation() as Quaternion).invert().multiply(bone.parent!.getWorldQuaternion(p)).clone();
    join(world, build, part, before, body, turn, bone);
    return { part, body, bone, on: { body: before, turn } };
  });
}

/** The limb that a shot at this part of the body hits, or null when none of them has that bone. */
export function limbAt(limbs: readonly Limb[], hit: Bone): Limb | null {
  for (let bone: Bone | null = hit; bone !== null; bone = parentOf(bone)) {
    const limb = limbs.find(({ part }) => part.bone === bone);
    if (limb) return limb;
  }
  return null;
}

/** Metres a second. `along` is the share that everything else gets when one part was hit. `at` is the place of the hit in the world: away from the middle of that part, it also turns it. */
export function pushLimbs(limbs: readonly Limb[], [x, y, z]: Triple, hit: Limb | null, along = ALONG, at: Vector3 | null = null): void {
  const middle = limbs[0].body.translation().y;
  for (const limb of limbs) {
    const { body } = limb;
    if (body.isKinematic()) continue;
    const share = !hit ? 1 + (middle - body.translation().y) * TUMBLE : hit === limb ? 1 : along;
    const { x: a, y: b, z: c } = body.linvel();
    body.setLinvel({ x: a + x * share, y: b + (hit ? y * share : y), z: c + z * share }, true);
    if (hit !== limb || !at) continue;
    const { x: i, y: j, z: k } = body.angvel();
    const spin = v.copy(at).sub(body.collider(0).translation() as Vector3).cross(w.set(x, y, z)).multiplyScalar(SPINS).clampLength(0, FASTEST);
    body.setAngvel({ x: i + spin.x, y: j + spin.y, z: k + spin.z }, true);
  }
}

/**
 * The body of somebody dead, which falls in a world. It takes the pose that a figure has when it is made, and moves
 * the bones of that from then on. Only for show, as rubble is.
 */
export class Ragdoll {
  private readonly limbs: readonly Limb[];
  private readonly gun: { readonly body: RigidBody; readonly model: Object3D } | null;
  private readonly bodies: readonly RigidBody[];
  /** Seconds that it has moved since it last rested or was pushed. */
  private moved = 0;

  /** `velocity` is how fast the figure moves, in metres a second. Call `sync` of a world that has it first. */
  constructor(private readonly world: PhysicsWorld, private readonly figure: Limp, velocity: Vector3, build: Build = BODY) {
    figure.goLimp();
    this.limbs = buildLimbs(world, figure, build, velocity, true);
    const model = figure.drop();
    this.gun = model && { model, body: this.embodyGun(model, velocity) };
    this.bodies = [...this.limbs.map(({ body }) => body), ...(this.gun ? [this.gun.body] : [])];
    world.join(this.bodies);
  }

  private embodyGun(model: Object3D, velocity: Vector3): RigidBody {
    const { position, quaternion } = model;
    const [at, turn] = [position.clone(), quaternion.clone()];
    // Its box is along its own axes.
    position.set(0, 0, 0);
    quaternion.identity();
    model.updateMatrixWorld(true);
    const box = new Box3().setFromObject(model);
    position.copy(at);
    quaternion.copy(turn);
    model.updateMatrixWorld(true);
    const body = start(this.world, model, velocity);
    const { x, y, z } = box.getSize(v).multiplyScalar(0.5);
    const middle = box.getCenter(w);
    give(this.world, body, this.world.rapier.ColliderDesc.cuboid(Math.max(x, GUN.thinnest), Math.max(y, GUN.thinnest), Math.max(z, GUN.thinnest)).setTranslation(middle.x, middle.y, middle.z), GUN.mass);
    return body;
  }

  /** Metres a second. It goes to all of it, or most of it to one part. */
  push(push: Triple, part: Bone | null, at: Vector3 | null = null): void {
    this.shove(push, part && limbAt(this.limbs, part), at);
  }

  /** The limb closest to a line within reach of a bullet, and the share of the line up to there. */
  onLine(from: Vector3, way: Vector3): { limb: Limb; share: number } | null {
    let best: { limb: Limb; share: number } | null = null;
    let least = STRUCK;
    for (const limb of this.limbs) {
      const middle = v.copy(limb.body.collider(0).translation() as Vector3).sub(from);
      const share = Math.max(0, Math.min(1, middle.dot(way) / (way.lengthSq() || 1)));
      const off = middle.addScaledVector(way, -share).length();
      if (off >= least) continue;
      least = off;
      best = { limb, share };
    }
    return best;
  }

  /** The same for one limb, or all of it with null. */
  shove(push: Triple, hit: Limb | null, at: Vector3 | null = null): void {
    this.world.letGo(this.bodies);
    this.moved = 0;
    pushLimbs(this.limbs, push, hit, ALONG, at);
    this.world.join(this.bodies);
  }

  /** Puts the figure where its body is now. */
  show(seconds: number): void {
    if (this.bodies.every((body) => body.isFixed() || body.isSleeping())) return void (this.moved = 0);
    this.moved += seconds;
    if (this.moved > LONGEST) this.world.hold(this.bodies);
    const { root } = this.figure;
    const [hips] = this.limbs;
    const { x, y, z } = hips.body.translation();
    root.position.set(x, y - ROOT, z);
    root.rotation.y = 0;
    root.updateWorldMatrix(true, false);
    hips.bone.position.copy(hips.bone.parent!.worldToLocal(v.set(x, y, z)));
    for (const { body, bone, on } of this.limbs) {
      bone.quaternion.copy(body.rotation() as Quaternion);
      if (on) bone.quaternion.premultiply(q.copy(on.body.rotation() as Quaternion).multiply(on.turn).invert());
    }
    if (!this.gun) return;
    this.gun.model.position.copy(this.gun.body.translation() as Vector3);
    this.gun.model.quaternion.copy(this.gun.body.rotation() as Quaternion);
  }

  /** Takes it out of the physics. The gun stays where it lies. */
  dispose(): void {
    this.world.dismiss(this.bodies);
  }
}
