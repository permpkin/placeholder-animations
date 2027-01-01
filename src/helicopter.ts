import type { Triple } from "./animation";

/**
 * The transport helicopter: where its people, ropes and guns are, as the poses in
 * source/helicopter.mjs need them. Everything is in metres from the middle
 * of its foot, to its left, up and ahead.
 */
export type Flank = "left" | "right";
export const FLANKS: readonly Flank[] = ["left", "right"];
/** Where the feet of somebody are, and the degrees that they are turned to the left of where it flies. */
export interface Berth {
  readonly at: Triple;
  readonly turn: number;
}

/** Metres from the ground to the floor of the cabin while it stands, and from there to the top of a seat. */
export const FLOOR = 0.62;
export const SEAT = 0.38;
/** Metres from the ground to its wheels while it flies, hovers and lets people down on ropes. */
export const HOVERS = 12;
/** Metres that a door of the cabin slides back. */
export const DOOR_SLIDES = 1.75;
/** The middle of each rotor, and metres from there to the tip of a blade. */
export const ROTORS = { main: [0, 3.45, 0], tail: [-0.36, 3.63, -9.4], radius: 8.18, tailRadius: 1.68 } as const;

const sides = <T>(of: (m: 1 | -1) => T): Readonly<Record<Flank, T>> => ({ left: of(1), right: of(-1) });
/** The pilot sits on the right. */
export const PILOT: Berth = { at: [-0.52, FLOOR, 2.62], turn: 0 };
export const COPILOT: Berth = { at: [0.52, FLOOR, 2.62], turn: 0 };
/** Whoever kneels at the front of a door and has its rope. */
export const CHIEFS = sides<Berth>((m) => ({ at: [m * 0.95, FLOOR, 0.15], turn: m * 90 }));
/** Two sit on the floor behind each door and look out. */
export const TROOPS = sides<readonly Berth[]>((m) => [-0.4, -0.95].map((ahead) => ({ at: [m * 0.6, FLOOR, ahead], turn: m * 90 })));
/** The seat behind each gun. */
export const GUNNERS = sides<Berth>((m) => ({ at: [m * 0.5, FLOOR, 1.55], turn: m * 90 }));
/** What a gun turns around, metres from there to its muzzle, and the degrees that it turns to each side. */
export const GUNS = sides<Triple>((m) => [m * 1.2, 1.27, 1.55]);
export const GUN = { muzzle: 1, most: 50, sinks: 55 } as const;
/** Where a rope hangs from. */
export const ROPES = sides<Triple>((m) => [m * 1.5, 2, -0.28]);
/** Metres ahead of somebody on a rope that it hangs, as in `slide-rope`, and from their feet up to the hand above the other. */
export const ON_ROPE = { ahead: 0.2, hands: 1.76 } as const;
