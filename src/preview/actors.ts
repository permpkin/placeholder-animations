import type { Object3D } from "three";
import type { Animation, AnimationPart } from "../animation";

const RADIANS = Math.PI / 180;

/** Somebody who can play the animations. */
export interface Actor {
  readonly root: Object3D;
  /** Metres a second to the left, ahead and up that the body has to move, so that its feet don't slide. */
  readonly speed: readonly [left: number, ahead: number, up: number];
  /** Degrees a second that it has to turn to the left. */
  readonly turning: number;
  /** Is it in the middle of something that ends by itself? */
  readonly isBusy: boolean;
  play(animation: string): void;
  update(seconds: number): void;
}

/** What has to be known of all animations to offer them. */
export interface Library {
  /** The names of those that move this part, without the variations for injuries. */
  animationsOf(part: AnimationPart): readonly string[];
  partnersOf(animation: string): Animation["partners"];
  repeats(animation: string): boolean;
}

/** What to offer of a part. What only partners do is left out, because it is shown with the one that they join. */
export function offered(library: Library): (part: AnimationPart) => string[] {
  const bodies = (["legs", "whole"] as const).flatMap((part) => library.animationsOf(part));
  const partnersOnly = new Set(bodies.flatMap((name) => library.partnersOf(name)).map(({ animation }) => animation));
  // Some just stand there, and so can anybody.
  partnersOnly.delete("idle");
  return (part) => library.animationsOf(part).filter((name) => !partnersOnly.has(name));
}

/** Begins an animation of the body in the middle, with partners where they have to be. The others are hidden. */
export function begin(library: Library, name: string, lead: Actor, others: readonly Actor[]): void {
  const partners = library.partnersOf(name);
  lead.root.position.set(0, 0, 0);
  lead.root.rotation.y = 0;
  lead.play(name);
  others.forEach((other, i) => {
    const partner = partners.at(i);
    other.root.visible = partner !== undefined;
    if (!partner) return;
    other.root.position.set(partner.at[0], 0, partner.at[1]);
    other.root.rotation.y = partner.turn * RADIANS;
    other.play(partner.animation);
  });
}

/** What repeats stays on the spot, but turns there, and what doesn't goes where it leads. */
export function advance(actor: Actor, seconds: number): void {
  travel(actor, seconds);
  actor.update(seconds);
}
/** Moves somebody like that, without going on with the animation. */
export function travel(actor: Actor, seconds: number): void {
  if (actor.isBusy || actor.turning !== 0) {
    const { position, rotation } = actor.root;
    const [left, ahead, up] = actor.speed;
    const [sin, cos] = [Math.sin(rotation.y), Math.cos(rotation.y)];
    position.x += (left * cos + ahead * sin) * seconds;
    position.y += up * seconds;
    position.z += (ahead * cos - left * sin) * seconds;
    rotation.y += actor.turning * RADIANS * seconds;
  }
}
