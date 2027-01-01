import type { RigidBody, World } from "@dimforge/rapier3d-compat";
import type { Object3D } from "three";
import type { Bone } from "../skeleton";

export type Rapier = typeof import("@dimforge/rapier3d-compat");

/** What a body falls in. A game has one for everything that it lets fall. */
export interface PhysicsWorld {
  readonly rapier: Rapier;
  readonly world: World;
  /** The collision groups of what falls onto everything. */
  readonly loose: number;
  /** Takes bodies into account that were made in its world, or that were pushed. */
  join(bodies: readonly RigidBody[]): void;
  /** Keeps bodies just where they are. Don't use `sleep` for that: Rapier throws those away at hundreds of metres a second that something awake touches. */
  hold(bodies: readonly RigidBody[]): void;
  /** Lets them move again. */
  letGo(bodies: readonly RigidBody[]): void;
  /** Something in it was set in motion. */
  stir(): void;
  /** Takes bodies out of it. */
  dismiss(bodies: readonly RigidBody[]): void;
}

/** Somebody whose bones the physics can move. */
export interface Limp {
  readonly root: Object3D;
  bone(name: Bone): Object3D;
  /** Stops moving its bones, so that something else can. */
  goLimp(): void;
  /** Lets go of what is in its hands, and returns it. It is then a part of whatever the root is in. */
  drop(): Object3D | null;
  /** Another hand that holds the same thing has to be put back on it. */
  regrip(): void;
}
