import type { RigidBody } from "@dimforge/rapier3d-compat";
import { Quaternion, Vector3 } from "three";
import type { Triple } from "../animation";
import { type Bone, isUpper } from "../skeleton";
import { BODY, type Build, buildLimbs, type Limb, limbAt, pushLimbs } from "./ragdoll";
import type { Limp, PhysicsWorld } from "./world";

/**
 * How the physics take part in a movement:
 * - `flinch`: for a moment, only above the hips. Those follow the animation, and nothing gets in the way of the arms.
 * - `fall`: all of the body, until it gets up again.
 * - `toss`: all of the body from the first moment on, but never more than half of it. The animation says where it goes, because
 *   the car that carries it isn't part of these physics.
 */
export type ReflexKind = "flinch" | "fall" | "toss";

/** The most that a flinch counts against the animation, from 0 to 1, and seconds until it goes back. */
const FLINCH = { most: 0.85, lasts: 0.16 };
/** The same for a toss: half of what is seen is physics. */
const TOSSED = 0.5;
/** How strongly a tossed body follows the places of the animation, as `again` below, and seconds in which it would be there. */
const CARRIED = { pull: 12, soon: 0.15 };
/** Radians that a flinch gets a limb away from the animation at most. */
const FARTHEST = 0.9;
/** How much more the physics count each second when they take over, and how much less when they give the body back. */
const TAKES = { flinch: 14, fall: 4, toss: 14 };
const GIVES = { flinch: 2.6, fall: 1.25, toss: 1.25 };
/** Seconds in which muscles would bring a limb back to the animation. */
const SOON = { flinch: 0.1, fall: 0.22, toss: 0.16 };
/** How strongly they do, as the share of the difference in speed that goes each second: right after a hit, and again after some seconds. */
const MUSCLES = { flinch: { struck: 5, again: 26, after: 0.22 }, fall: { struck: 3, again: 7, after: 0.5 }, toss: { struck: 3, again: 9, after: 0.4 } };
/** Seconds in which somebody who is thrown off its feet reels before it goes limp, and how strong its muscles are meanwhile. The figure has to go on with its last animation for as long. */
export const REELS = 0.3;
const REELING = 14;
/** The hips of somebody who falls only try to land on the same side as in the animation. */
const HIPS = 0.7;
/** Radians a second that muscles turn a limb at most. */
const FASTEST = 9;
/** Seconds that somebody moves on the ground after the fall. Then it lies still, and only breathes. */
const SETTLES = 3;
/** Seconds of that which somebody gets again who is hit on the ground. */
const WRITHES = 1;
/** Share of the animation that is seen above the hips of somebody who lies still: breath, and pain. */
const BREATHES = 0.45;
/** How much faster than it begins that ends after another hit. */
const CALMS = 4;
/** Share of a jolt that goes to the rest of the body. */
const ALONG = 0.35;

/** Only what is above the hips, and those to hang on. */
const FLINCHES: Build = { ...BODY, parts: BODY.parts.filter(({ bone }) => bone === "hips" || isUpper(bone)) };

const v = new Vector3();
const hips = new Vector3();
const [q, p, off, turn] = Array.from({ length: 4 }, () => new Quaternion());
const smooth = (t: number): number => t * t * (3 - 2 * t);
/** The turn from one to another as an axis times radians, the short way round. */
function between(from: Quaternion, to: Quaternion, out: Vector3): Vector3 {
  turn.copy(from).invert().premultiply(to);
  if (turn.w < 0) turn.set(-turn.x, -turn.y, -turn.z, -turn.w);
  const sin = Math.hypot(turn.x, turn.y, turn.z);
  return out.set(turn.x, turn.y, turn.z).multiplyScalar(sin < 1e-6 ? 2 : (2 * Math.atan2(sin, turn.w)) / sin);
}

interface Muscle extends Limb {
  /** Where the animation has it in this frame. */
  readonly at: Vector3;
  readonly turn: Quaternion;
  /** Metres a second that the animation moves it. */
  readonly speed: Vector3;
  readonly isUpper: boolean;
}

/**
 * The body of somebody alive while a hit or a fall moves it. The animation goes on underneath, muscles pull the body towards it, and
 * how much of each is seen changes smoothly, so both can take over from each other at any time. Only for show, like a `Ragdoll`.
 */
export class Reflex {
  private readonly muscles: readonly Muscle[];
  private readonly bodies: readonly RigidBody[];
  /** From 0 for the animation alone to 1 for the physics alone. */
  private share = 0;
  private readonly most: number;
  /** Until the second frame, which tells how fast the animation moves each limb. */
  private isNew = true;
  private jolt: { readonly push: Triple; readonly part: Bone | null; readonly at: Vector3 | null } | null = null;
  /** Seconds since the last jolt or the beginning, and since it has been down. */
  private since = 0;
  private lies = 0;
  /** Seconds that it still reels from the hit that took it off its feet. */
  private reels = 0;
  /** From 0 to 1, how much it only breathes. */
  private calm = 0;

  /**
   * Call it while the figure is as an animation has just put it. For a fall, call `sync` of a world that has it first. With a `velocity`, in metres a second,
   * the physics have all of the body at once, and its muscles follow the animation of the hit for `REELS` seconds before it goes limp.
   */
  constructor(private readonly world: PhysicsWorld, private readonly figure: Limp, readonly kind: ReflexKind, body: Build = BODY, velocity: Vector3 | null = null) {
    const isFall = kind !== "flinch";
    const build: Build = isFall ? body : FLINCHES;
    this.muscles = buildLimbs(world, figure, build, velocity ?? v.set(0, 0, 0), isFall).map((limb) => ({ ...limb, at: new Vector3(), turn: new Quaternion(), speed: new Vector3(), isUpper: isUpper(limb.part.bone) }));
    this.bodies = this.muscles.map(({ body }) => body);
    this.most = kind === "fall" ? 1 : kind === "toss" ? TOSSED : FLINCH.most;
    if (!isFall) {
      for (const body of this.bodies) body.setGravityScale(0, true);
      this.bodies[0].setBodyType(world.rapier.RigidBodyType.KinematicPositionBased, true);
    }
    if (velocity) {
      this.isNew = false;
      this.share = 1;
      this.reels = REELS;
    }
    this.read();
    if (isFall) world.join(this.bodies);
    else world.stir();
  }

  /** Whether nothing of the animation is seen. */
  get isLimp(): boolean {
    return this.kind === "fall" && this.share === 1;
  }

  /** Metres a second. It goes on from however it moves right now. */
  push(push: Triple, part: Bone | null, at: Vector3 | null = null): void {
    this.since = 0;
    // It moves again if it lay still.
    if (this.kind !== "flinch") this.world.letGo(this.bodies);
    this.lies = Math.min(this.lies, SETTLES - WRITHES);
    this.jolt = { push, part, at };
    this.world.stir();
  }

  private read(seconds = 0): void {
    this.figure.root.updateWorldMatrix(true, true);
    for (const { bone, at, turn, speed } of this.muscles) {
      speed.copy(at);
      at.setFromMatrixPosition(bone.matrixWorld);
      if (seconds > 0) speed.subVectors(at, speed).divideScalar(seconds);
      else speed.set(0, 0, 0);
      bone.getWorldQuaternion(turn);
    }
  }

  /** The bodies begin as fast as the animation is. */
  private release(seconds: number): void {
    this.isNew = false;
    for (const { body, at, turn } of this.muscles) {
      const { x, y, z } = v.copy(at).sub(body.translation() as Vector3).divideScalar(seconds);
      const spin = between(body.rotation() as Quaternion, turn, hips).divideScalar(seconds).clampLength(0, FASTEST * 2);
      body.setTranslation(at, true);
      body.setRotation(turn, true);
      if (body.isKinematic()) continue;
      body.setLinvel({ x, y, z }, true);
      body.setAngvel(spin, true);
    }
  }

  /**
   * Call it after each update of the figure, and it moves the bones on from there. `isWanted` says whether the body is still down, for a fall.
   * Returns false when the animation has the whole body again.
   */
  update(seconds: number, isWanted: boolean): boolean {
    this.read(seconds);
    if (this.isNew && seconds > 0) this.release(seconds);
    if (this.jolt && !this.isNew) {
      pushLimbs(this.muscles, this.jolt.push, this.jolt.part && limbAt(this.muscles, this.jolt.part), ALONG, this.jolt.at);
      this.jolt = null;
    }
    this.since = this.reels > 0 ? 0 : this.since + seconds;
    this.reels -= seconds;
    this.calm = Math.max(0, Math.min(1, this.calm + (this.lies > SETTLES ? seconds : -seconds * CALMS)));
    const holds = this.kind === "flinch" ? this.since < FLINCH.lasts : isWanted;
    if (holds && this.kind === "fall" && !this.bodies[0].isFixed()) {
      // After another hit, or when a floor went, it moves for a moment more.
      if (this.lies > SETTLES) this.lies = SETTLES - WRITHES;
      this.lies += seconds;
      if (this.lies > SETTLES) this.world.hold(this.bodies);
    }
    this.share = Math.max(0, Math.min(1, this.share + (holds ? TAKES[this.kind] : -GIVES[this.kind]) * seconds));
    if (!holds && this.share === 0) return false;
    this.blend();
    return true;
  }

  /** Where the animation would have a limb if its hips lay as those of the body do. */
  private wishOf({ turn }: Muscle, out: Quaternion): Quaternion {
    return out.copy(off).multiply(turn);
  }
  private readHips(): void {
    const [first] = this.muscles;
    off.copy(first.body.rotation() as Quaternion).multiply(q.copy(first.turn).invert());
  }

  private blend(): void {
    const share = smooth(this.share) * this.most;
    const [first] = this.muscles;
    this.readHips();
    const breathes = BREATHES * smooth(this.calm);
    if (this.kind !== "flinch") {
      hips.copy(first.at).lerp(first.body.translation() as Vector3, share);
      first.bone.position.copy(first.bone.parent!.worldToLocal(hips));
    }
    for (const muscle of this.muscles) {
      const { bone, body, turn } = muscle;
      if (body.isKinematic()) continue;
      const now = p.copy(body.rotation() as Quaternion);
      if (muscle.isUpper && breathes > 0) now.slerp(this.wishOf(muscle, q), breathes);
      const most = this.kind !== "flinch" ? 1 : FARTHEST / Math.max(FARTHEST, turn.angleTo(now));
      const inWorld = q.copy(turn).slerp(now, share * most);
      bone.quaternion.copy(bone.parent!.getWorldQuaternion(p).invert().multiply(inWorld));
      bone.updateWorldMatrix(false, false);
    }
    this.figure.regrip();
  }

  /** Lets muscles work for the time of the next step of the physics. */
  drive(seconds: number): void {
    const { kind, muscles } = this;
    if (this.isNew || seconds === 0) return;
    const [first] = muscles;
    if (kind === "flinch") {
      first.body.setNextKinematicTranslation(first.at);
      first.body.setNextKinematicRotation(first.turn);
      off.identity();
      this.world.stir();
    } else {
      // What lies still costs nothing.
      if (this.lies > SETTLES) return;
      this.readHips();
    }
    const { struck, again, after } = MUSCLES[kind];
    const strength = this.reels > 0 ? REELING : struck + (again - struck) * smooth(Math.min(1, this.since / after));
    for (const muscle of muscles) {
      const { body } = muscle;
      if (body.isKinematic()) continue;
      const isHips = muscle === first;
      const wish = between(body.rotation() as Quaternion, isHips ? muscle.turn : this.wishOf(muscle, q), v).divideScalar(SOON[kind]).clampLength(0, FASTEST);
      const gone = 1 - Math.exp(-strength * (isHips ? HIPS : 1) * seconds);
      if (kind === "toss") this.carry(muscle, seconds);
      const { x, y, z } = body.angvel();
      body.setAngvel({ x: x + (wish.x - x) * gone, y: y + (wish.y - y) * gone, z: z + (wish.z - z) * gone }, true);
    }
  }

  /** Pulls a limb to where the animation has it, as loosely as something on a rubber band. */
  private carry({ body, at, speed }: Muscle, seconds: number): void {
    const gone = 1 - Math.exp(-CARRIED.pull * seconds);
    const { x, y, z } = body.translation();
    const { x: a, y: b, z: c } = body.linvel();
    body.setLinvel({ x: a + (speed.x + (at.x - x) / CARRIED.soon - a) * gone, y: b + (speed.y + (at.y - y) / CARRIED.soon - b) * gone, z: c + (speed.z + (at.z - z) / CARRIED.soon - c) * gone }, true);
  }

  /** Takes it out of the physics. The figure stays as it is until its next update. */
  dispose(): void {
    this.world.dismiss(this.bodies);
  }
}
