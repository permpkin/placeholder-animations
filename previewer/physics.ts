import type { RigidBody, World } from "@dimforge/rapier3d-compat";
import { type Mesh, type Object3D, Quaternion, Vector3 } from "three";
import { type Bone, CAR_HIT, type Triple } from "../src";
import { advance } from "../src/preview";
import { type PhysicsWorld, Ragdoll, type Rapier, Reflex } from "../src/physics";
import type { Mannequin } from "./mannequin";

/**
 * What the physics do with somebody:
 * - `ragdoll`: falls without any muscles, and stays there.
 * - `fall`: falls, lies for a moment and gets up again. An animation goes on underneath, and muscles pull the body towards it.
 * - `flinch`: stays on its feet, and only gives way above the hips.
 * - `toss`: is thrown by a car. Half of it is the animation.
 */
export type Kind = "ragdoll" | "fall" | "flinch" | "toss";

const STEP = 1 / 60;
const MOST_STEPS = 6;
/** Metres. */
const GROUND = { size: 60, depth: 1 };
/** Member of the first group, and touches everything. */
const LOOSE = 0x0001_ffff;
const SOLID = 0x0010_ffff;
/** Things smaller than this, in metres, are in somebody's hands or not worth falling on, and what is fainter than this is light. */
const SMALL = 0.25;
const FAINT = 0.3;
/** Seconds after the last push until somebody moves on the ground, and until it gets up from there. */
const TURNS = 2.2;
const LIES = 3.8;
/** Metres that the hips are over the ground at most when somebody lies there, and how far up or down the front of them looks, from 0 to 1. */
const LOW = 0.4;
const FLAT = 0.6;
/** What goes on under a fall, by where the push sends the body, what it does on the ground after that, and how it gets up from there. */
const FALLS = {
  back: ["lying-on-back", "fetal-right", "fetal-get-up-right"], ahead: ["fall-flat", "lying-on-front", "trip-get-up"],
  left: ["shot-shoulder-right-fall", "fetal-right", "fetal-get-up-right"], right: ["shot-shoulder-left-fall", "fetal-left", "fetal-get-up-left"],
} as const;

const [place, other] = [new Vector3(), new Vector3()];
const [turn, before] = [new Quaternion(), new Quaternion()];

/** The ground and the grey things on it, and whoever falls there. */
class Room implements PhysicsWorld {
  readonly loose = LOOSE;
  readonly world: World;
  private late = 0;

  constructor(readonly rapier: Rapier, height: number, things: Object3D) {
    this.world = new rapier.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = STEP;
    const { size, depth } = GROUND;
    this.world.createCollider(rapier.ColliderDesc.cuboid(size, depth, size).setTranslation(0, height - depth, 0).setCollisionGroups(SOLID));
    this.furnish(things);
  }
  /** Things are solid where they are right now, and don't move. */
  private furnish(things: Object3D): void {
    things.updateWorldMatrix(true, true);
    things.traverseVisible((thing) => {
      const { isMesh, geometry, material, matrixWorld } = thing as Mesh;
      if (!isMesh || Array.isArray(material) || material.opacity < FAINT) return;
      const at = geometry.clone().applyMatrix4(matrixWorld);
      at.computeBoundingBox();
      const { x, y, z } = at.boundingBox!.getSize(place);
      const { position } = at.attributes;
      const places = Float32Array.from({ length: position.count * 3 }, (_, i) => position.getComponent(Math.floor(i / 3), i % 3));
      const corners = Uint32Array.from(at.index?.array ?? Array.from({ length: position.count }, (_, i) => i));
      at.dispose();
      if (Math.max(x, y, z) >= SMALL) this.world.createCollider(this.rapier.ColliderDesc.trimesh(places, corners).setCollisionGroups(SOLID));
    });
  }

  step(seconds: number): void {
    this.late += seconds;
    const steps = Math.floor(this.late / STEP);
    this.late -= steps * STEP;
    for (let i = 0; i < Math.min(steps, MOST_STEPS); i++) this.world.step();
  }
  hold(bodies: readonly RigidBody[]): void {
    for (const body of bodies) body.setBodyType(this.rapier.RigidBodyType.Fixed, false);
  }
  letGo(bodies: readonly RigidBody[]): void {
    for (const body of bodies) {
      if (!body.isFixed()) continue;
      body.setBodyType(this.rapier.RigidBodyType.Dynamic, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  }
  dismiss(bodies: readonly RigidBody[]): void {
    for (const body of bodies) this.world.removeRigidBody(body);
  }
  // It steps for as long as there is anybody in it.
  join(): void {}
  stir(): void {}
}

interface Falling {
  readonly kind: Kind;
  readonly body: Ragdoll | Reflex;
  /** What fell out of its hands. */
  readonly gun: Object3D | null;
  /** What it will do on the ground, and how it will get up, until it does. */
  rises: readonly [lies: string, up: string] | null;
  /** Seconds since it was pushed for the last time. */
  since: number;
}

let loading: Promise<Rapier> | null = null;
/** It is large, so it is loaded when it is needed for the first time. */
const loadRapier = (): Promise<Rapier> => loading ??= import("@dimforge/rapier3d-compat").then(async (rapier) => {
  await rapier.init();
  return rapier;
});

/** Lets the physics have people of the previewer, and give them back to the animations. */
export class Physics {
  private room: Room | null = null;
  private rapier: Rapier | null = null;
  private readonly falling = new Map<Mannequin, Falling>();

  /** `things` are solid, and `height` is that of the ground. */
  constructor(private readonly things: Object3D, private readonly height: () => number) {}

  async load(): Promise<void> {
    this.rapier = await loadRapier();
  }
  get isOn(): boolean {
    return this.falling.size > 0;
  }
  /** What fell out of their hands. */
  get dropped(): readonly Object3D[] {
    return [...this.falling.values()].flatMap(({ gun }) => gun ?? []);
  }
  kindOf(who: Mannequin): Kind | null {
    return this.falling.get(who)?.kind ?? null;
  }

  /** Seconds since it was pushed for the last time. */
  secondsOf(who: Mannequin): number {
    return this.falling.get(who)?.since ?? 0;
  }

  /** `push` is in metres a second, in the world, and goes to what hangs on that bone, or all of the body with null. Call `load` before. */
  push(who: Mannequin, kind: Kind, push: Triple, bone: Bone | null, at: Vector3 | null = null): void {
    const now = this.falling.get(who);
    // Whoever falls already goes on falling.
    if (now && (now.kind === kind || (now.kind !== "flinch" && kind !== "ragdoll")) && !(now.kind === "fall" && !now.rises)) {
      now.since = 0;
      now.body.push(push, bone, at);
      return;
    }
    if (now) this.end(who);
    this.room ??= new Room(this.rapier!, this.height(), this.things);
    let rises: Falling["rises"] = null;
    if (kind === "fall") {
      const low = this.lyingOf(who);
      const [fall, ...then] = FALLS[low ?? wayOf(who, push)];
      // Whoever lies there already doesn't turn over.
      who.play(low === "ahead" ? then[0] : fall);
      rises = then;
    }
    who.root.updateWorldMatrix(true, true);
    const held = kind === "ragdoll" ? who.held : null;
    const body = kind === "ragdoll" ? new Ragdoll(this.room, who, new Vector3()) : new Reflex(this.room, who, kind);
    body.push(push, bone, at);
    this.falling.set(who, { kind, body, gun: held, rises, since: 0 });
  }

  /** The animations have everybody again at once. */
  clear(): void {
    for (const who of [...this.falling.keys()]) this.end(who);
  }
  private end(who: Mannequin): void {
    const it = this.falling.get(who)!;
    it.body.dispose();
    it.gun?.removeFromParent();
    this.falling.delete(who);
    who.wake();
    if (this.isOn) return;
    this.room?.world.free();
    this.room = null;
  }

  /** Moves everybody on, whether the physics have them or not. */
  update(people: readonly Mannequin[], seconds: number): void {
    // Muscles that only work once in a long frame are too weak.
    const parts = this.isOn ? Math.ceil(seconds / STEP) : 1;
    for (let i = 0; i < parts; i++) this.advance(people, seconds / parts);
  }
  private advance(people: readonly Mannequin[], seconds: number): void {
    for (const who of people) {
      const it = this.falling.get(who);
      if (it) it.since += seconds;
      if (!it || it.body instanceof Ragdoll) {
        if (!it) advance(who, seconds);
        continue;
      }
      // Where the body was seen last.
      const hips = who.bone("hips");
      hips.getWorldPosition(other);
      hips.getWorldQuaternion(before);
      advance(who, seconds);
      if (it.rises && it.since > TURNS && who.playing.body.clip.name !== it.rises[0]) who.play(it.rises[0]);
      if (it.rises && it.since > LIES) {
        who.play(it.rises[1]);
        it.rises = null;
        this.bringTo(who, other, before);
      }
      if (!it.body.update(seconds, this.isDown(who, it))) this.end(who);
    }
    if (!this.room) return;
    this.room.step(seconds);
    for (const { body } of this.falling.values()) {
      if (body instanceof Ragdoll) body.show(seconds);
      else body.drive(seconds);
    }
  }
  /** Whether somebody lies on the back or the front, or null for anybody else. */
  private lyingOf(who: Mannequin): "back" | "ahead" | null {
    const hips = who.bone("hips");
    if (hips.getWorldPosition(place).y - this.height() > LOW) return null;
    const { y } = place.set(0, 0, 1).applyQuaternion(hips.getWorldQuaternion(turn));
    return Math.abs(y) < FLAT ? null : y > 0 ? "back" : "ahead";
  }
  private isDown(who: Mannequin, { kind, rises }: Falling): boolean {
    const { clip, seconds } = who.playing.body;
    return kind === "toss" ? /^(car-hit|run-down)-/.test(clip.name) && seconds < CAR_HIT.rises : rises !== null;
  }
  /** Moves the animation to where the body lies, so that it gets up there. */
  private bringTo(who: Mannequin, at: Vector3, lies: Quaternion): void {
    const { root } = who;
    const hips = who.bone("hips");
    turn.copy(hips.getWorldQuaternion(turn)).invert().premultiply(lies);
    root.rotation.y += 2 * Math.atan2(turn.y, turn.w);
    root.updateWorldMatrix(true, true);
    hips.getWorldPosition(place);
    root.position.x += at.x - place.x;
    root.position.z += at.z - place.z;
  }
}

/** Where a push sends somebody, as they see it. */
function wayOf({ root }: Mannequin, [x, , z]: Triple): keyof typeof FALLS {
  const [sin, cos] = [Math.sin(root.rotation.y), Math.cos(root.rotation.y)];
  const [left, ahead] = [x * cos - z * sin, x * sin + z * cos];
  return Math.abs(ahead) >= Math.abs(left) ? (ahead < 0 ? "back" : "ahead") : left > 0 ? "left" : "right";
}
