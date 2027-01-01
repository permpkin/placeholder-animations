import { Group, type Object3D } from "three";
import type { Triple } from "../src";
import { block, cut, DARK, GREY, group, rod } from "./shapes";

/** Something for the hands, and the animations of the torso that go with it. */
export interface Weapon {
  readonly model: Object3D;
  readonly hold: string;
  readonly aim: string;
}

// Grips are at the origin. Barrels look along +z with y up, and blades along +y, as `HOOKS` has them.
const grip = (): Object3D => cut([[-0.025, 0.03], [0.025, 0.03], [0.01, -0.08], [-0.045, -0.08]], -0.014, 0.014, DARK);
const pistol = (): Group => group(
  grip(), block([-0.014, 0.03, -0.05], [0.014, 0.075, 0.14]), rod([0, 0.06, 0.14], [0, 0.06, 0.15], 0.008, DARK),
  cut([[0.025, 0.03], [0.07, 0.03], [0.065, -0.005], [0.02, -0.005], [0.02, 0], [0.058, 0], [0.062, 0.024], [0.025, 0.024]], -0.005, 0.005, DARK),
);
const rifle = (): Group => group(
  grip(), block([-0.02, 0.03, -0.05], [0.02, 0.1, 0.18]), block([-0.022, 0.04, 0.18], [0.022, 0.09, 0.4], DARK), rod([0, 0.065, 0.4], [0, 0.065, 0.62], 0.01, DARK),
  cut([[-0.05, 0.09], [-0.28, 0.07], [-0.28, -0.05], [-0.05, 0.035]], -0.016, 0.016, DARK),
  cut([[0.1, 0.03], [0.16, 0.03], [0.2, -0.12], [0.14, -0.13]], -0.012, 0.012, DARK),
  block([-0.004, 0.1, 0.36], [0.004, 0.125, 0.37], DARK), block([-0.012, 0.1, -0.02], [0.012, 0.115, 0.06], DARK),
);
/** Like a rifle, with a heavy barrel, a box for the belt and two legs that are folded ahead. */
const machineGun = (): Group => group(
  grip(), block([-0.03, 0.03, -0.08], [0.03, 0.13, 0.26]), block([-0.026, 0.035, 0.26], [0.026, 0.09, 0.42], DARK), rod([0, 0.09, 0.26], [0, 0.09, 0.74], 0.015, DARK), rod([0, 0.09, 0.74], [0, 0.09, 0.8], 0.022, DARK),
  cut([[-0.08, 0.12], [-0.3, 0.1], [-0.3, -0.05], [-0.08, 0.035]], -0.018, 0.018, DARK),
  block([-0.055, -0.1, 0.07], [0.055, 0.03, 0.22], DARK),
  rod([0.01, 0.075, 0.68], [0.035, 0.05, 0.44], 0.007), rod([-0.01, 0.075, 0.68], [-0.035, 0.05, 0.44], 0.007),
);
const knife = (): Group => group(block([-0.011, -0.05, -0.014], [0.011, 0.07, 0.014], DARK), cut([[-0.014, 0.07], [0.014, 0.07], [0.014, 0.19], [-0.008, 0.24], [-0.014, 0.2]], -0.003, 0.003));
const hatchet = (): Group => group(rod([0, -0.07, 0], [0, 0.32, 0], 0.014, DARK), cut([[-0.03, 0.24], [0.05, 0.25], [0.11, 0.21], [0.11, 0.34], [0.05, 0.31], [-0.03, 0.31]], -0.01, 0.01));
const bat = (): Group => group(rod([0, -0.1, 0], [0, 0.62, 0], 0.014, GREY, 0.034), rod([0, -0.12, 0], [0, -0.1, 0], 0.024));
/** The middle of its tube is at the origin. */
export const launcher = (): Group => group(
  rod([0, 0, -0.44], [0, 0, 0.52], 0.034), rod([0, 0, -0.53], [0, 0, -0.44], 0.07, GREY, 0.034), rod([0, 0, -0.27], [0, 0, 0.1], 0.047, DARK),
  cut([[0.01, -0.03], [0.05, -0.03], [0.03, -0.15], [-0.01, -0.15]], -0.016, 0.016, DARK), cut([[0.22, -0.03], [0.26, -0.03], [0.25, -0.145], [0.22, -0.145]], -0.016, 0.016, DARK),
  rod([0, 0, 0.52], [0, 0, 0.6], 0.045, DARK), rod([0, 0, 0.6], [0, 0, 0.86], 0.045, DARK, 0.008),
);
/** Where the right hand has its grip while the tube is on the shoulder, in radians. */
export const ON_SHOULDER = { at: [-0.058, -0.047, 0.119], turn: [-2.77, -0.81, 1.72] } as const satisfies Record<string, Triple>;

export const WEAPONS = {
  pistol: { model: pistol(), hold: "hold-pistol", aim: "aim-pistol" },
  rifle: { model: rifle(), hold: "hold-rifle", aim: "aim-rifle" },
  "machine-gun": { model: machineGun(), hold: "hold-rifle", aim: "aim-rifle" },
  knife: { model: knife(), hold: "hold-knife", aim: "ready-knife" },
  hatchet: { model: hatchet(), hold: "hold-one-handed", aim: "ready-one-handed" },
  bat: { model: bat(), hold: "hold-two-handed", aim: "ready-two-handed" },
} as const satisfies Record<string, Weapon>;
export type WeaponName = keyof typeof WEAPONS;

/** What an animation is about, by words in its name. */
const NEEDS: readonly (readonly [words: RegExp, weapon: WeaponName])[] = [
  [/one-handed/, "hatchet"], [/two-handed/, "bat"], [/knife|stab|cut-throat/, "knife"], [/pistol|silencer/, "pistol"],
  [/rifle|bullpup|shotgun|work-bolt|magazine|clear-jam|dry-fire|blind-fire|^aim-(?!launcher)|lower-gun|grab-gun|flinch-at-cover|throw-grenade/, "rifle"],
];
export const weaponFor = (animation: string): WeaponName | null => NEEDS.find(([words]) => words.test(animation))?.[1] ?? null;
