import { type Fields, hasOnly, parseList } from "./checks";
import { type Bone, isBone, type BodySide } from "./skeleton";

export type Triple = readonly [x: number, y: number, z: number];

/**
 * What an animation moves:
 * - `legs`: the whole body, but anything of the torso can play over it. Walking, for example.
 * - `whole`: the whole body, and nothing plays over it but hits. Crawling, for example, because it needs the arms.
 * - `torso`: everything above the hips, whatever the legs do. It takes over the arms, and turns spine and head further than the legs already do.
 * - `hit`: turns bones a little further than everything else does.
 */
export const PARTS = ["legs", "whole", "torso", "hit"] as const;
export type AnimationPart = (typeof PARTS)[number];

/** What can be hurt. An animation with one of these at the end of its name, such as `walk-left-upper-leg`, takes the place of `walk` for whoever is hurt there. */
export const ARM_INJURIES = ["left-arm", "right-arm"] as const;
export const LEG_INJURIES = ["left-upper-leg", "left-lower-leg", "right-upper-leg", "right-lower-leg"] as const;
export type ArmInjury = (typeof ARM_INJURIES)[number];
export type LegInjury = (typeof LEG_INJURIES)[number];

export const hurtName = (animation: string, injury: ArmInjury | LegInjury): string => `${animation}-${injury}`;
export const isForInjury = (animation: string): boolean => [...ARM_INJURIES, ...LEG_INJURIES].some((injury) => animation.endsWith(`-${injury}`));

/**
 * What has the gun, if there is one:
 * - `right` or `left`: that hand, by the grip.
 * - `side`: a sling at the right side, for whoever needs both hands.
 * - `left-as-is` or `chest-as-is`: the left hand or the chest, just where the gun is at that moment. The next one has to begin with the gun in the same place.
 */
export const GUN_HOLDERS = ["right", "left", "side", "left-as-is", "chest-as-is"] as const;
export type GunHolder = (typeof GUN_HOLDERS)[number];

/**
 * How a hand is: the degrees that each finger is bent, from the one beside the thumb on, then where the thumb is, from -1 (up, away from the fist)
 * over 0 (loose) to 1 (folded over the fist), and the degrees between two fingers.
 */
export type HandPose = readonly [index: number, middle: number, ring: number, little: number, thumb: number, spread: number];
export const HAND_NUMBERS = 6;

/** A list of poses, spread evenly over its time. */
export interface Animation {
  readonly part: AnimationPart;
  readonly seconds: number;
  /** Goes from the last pose back to the first. If not, the first pose is at the beginning and the last at the end. */
  readonly repeats: boolean;
  /** What the legs or the whole body go on with after an animation that doesn't repeat. */
  readonly next: string | null;
  /** Seconds in which whatever the body did before turns into this. */
  readonly blend: number;
  /** What the torso does during this one of the legs: the name of an animation, or a use of the weapon in hand, such as "aim". */
  readonly torso: string | null;
  /** What others do at the same time. The place is where each of them has to be when it begins, in metres to the left and ahead, and by how many degrees that soldier is turned to the left. */
  readonly partners: readonly { readonly animation: string; readonly at: readonly [left: number, ahead: number]; readonly turn: number }[];
  /** Metres that the body gets to the left, ahead and up in the time of the animation, at an even speed. The poses leave this out, so whatever moves a soldier has to match it. */
  readonly travel: readonly [left: number, ahead: number, up: number];
  /** Degrees that the body turns to the left in that time, evenly and also left out. If it travels too, both go on at once. */
  readonly turn: number;
  /** Who has the gun from which second on, in order. The first is at 0. */
  readonly gun: readonly (readonly [from: number, holder: GunHolder])[];
  /** Metres that the hips are away from where they rest, in each pose. */
  readonly hips: readonly Triple[];
  /** Both hands in each pose. Null for a hit, which leaves them as they are. */
  readonly hands: Readonly<Record<BodySide, readonly HandPose[]>> | null;
  /** Degrees that a bone is turned from the T-pose, in each pose. Around z first, then y, then x, along the axes of its parent. */
  readonly turns: Readonly<Partial<Record<Bone, readonly Triple[]>>>;
}

const LONGEST = 60;
const MOST_POSES = 1200;
const FARTHEST = 100;
const MOST_HOLDERS = 20;
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export const parseTriple = (v: unknown): Triple | null => (Array.isArray(v) && v.length === 3 && v.every(isNumber) ? (v as unknown as Triple) : null);
const isDistance = (v: unknown): v is number => isNumber(v) && Math.abs(v) <= FARTHEST;
const MOST_PARTNERS = 4;
const parsePlace = (v: unknown): [number, number] | null => (Array.isArray(v) && v.length === 2 && v.every(isDistance) ? [v[0], v[1]] : null);
const parseTravel = (v: unknown): Animation["travel"] | null => (Array.isArray(v) && v.length === 3 && v.every(isDistance) ? [v[0], v[1], v[2]] : null);
function parsePartner(v: unknown): Animation["partners"][number] | null {
  if (!hasOnly(v, "animation", "at", "turn") || typeof v.animation !== "string" || !isNumber(v.turn)) return null;
  const at = parsePlace(v.at);
  return at && { animation: v.animation, at, turn: v.turn };
}
const parseHolder = (v: unknown): [number, GunHolder] | null =>
  Array.isArray(v) && v.length === 2 && isNumber(v[0]) && (GUN_HOLDERS as readonly unknown[]).includes(v[1]) ? [v[0], v[1] as GunHolder] : null;
const isPart = (v: unknown): v is AnimationPart => (PARTS as readonly unknown[]).includes(v);

const parseHand = (v: unknown): HandPose | null => (Array.isArray(v) && v.length === HAND_NUMBERS && v.every(isNumber) ? (v as unknown as HandPose) : null);
function parseHands(v: unknown): NonNullable<Animation["hands"]> | null {
  if (!hasOnly(v, "left", "right")) return null;
  const [left, right] = [v.left, v.right].map((all) => parseList(all, parseHand, MOST_POSES));
  return left && right && left.length > 0 && right.length > 0 ? { left, right } : null;
}

function parsePoses(v: unknown): Triple[] | null {
  const poses = parseList(v, parseTriple, MOST_POSES);
  return poses && poses.length > 0 ? poses : null;
}

/** Checks untrusted data. Null unless all of it is exactly right. */
export function parseAnimation(v: unknown): Animation | null {
  if (!hasOnly(v, "part", "seconds", "repeats", "next", "travel", "turn", "blend", "torso", "partners", "gun", "hips", "hands", "turns")) return null;
  const { part, seconds, repeats, next, turn, blend, torso } = v;
  const travel = parseTravel(v.travel);
  const partners = parseList(v.partners, parsePartner, MOST_PARTNERS);
  const gun = parseList(v.gun, parseHolder, MOST_HOLDERS);
  const hips = parsePoses(v.hips);
  const hands = parseHands(v.hands);
  if (part === "hit" ? v.hands !== null : hands === null) return null;
  if (!isPart(part) || !isNumber(seconds) || seconds <= 0 || seconds > LONGEST || typeof repeats !== "boolean" || !hips) return null;
  if (!travel || !isNumber(turn)) return null;
  if (!isNumber(blend) || blend < 0 || blend > seconds || (torso !== null && (typeof torso !== "string" || part !== "legs")) || !partners) return null;
  if (!gun || gun[0]?.[0] !== 0 || gun.some(([from], i) => i > 0 && from <= gun[i - 1][0])) return null;
  // Legs always have to do something.
  const needsNext = !repeats && (part === "legs" || part === "whole");
  if (needsNext ? typeof next !== "string" : next !== null) return null;
  if (!(v.turns instanceof Object) || Array.isArray(v.turns)) return null;
  const turns: Partial<Record<Bone, Triple[]>> = {};
  for (const [bone, value] of Object.entries(v.turns as Fields)) {
    const poses = parsePoses(value);
    if (!isBone(bone) || !poses) return null;
    turns[bone] = poses;
  }
  return { part, seconds, repeats, next: next as string | null, travel, turn, blend, torso, partners, gun, hips, hands, turns };
}
