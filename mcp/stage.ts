import { Euler, Group, MathUtils, type Mesh, type Object3D, Quaternion, Vector3 } from "three";
import { z } from "zod";
import { BONES, fingerBones, FINGERS, type Triple } from "../src";
import { begin, Props } from "../src/preview";
import { blockBody } from "../previewer/body";
import type { Collection } from "../previewer/collection";
import { IDLE, Mannequin } from "../previewer/mannequin";
import { heightOf, surroundingsOf } from "../previewer/surroundings";
import { weaponFor, type WeaponName, WEAPONS } from "../previewer/weapons";

const { degToRad, radToDeg, clamp } = MathUtils;
/** The same colours as on the page. */
const COLOURS = { lead: 0xb4b4ba, partners: [0x86a3bf, 0x9db58a] };
/** Seconds before the end at which something that doesn't repeat is still itself, and not what comes next. */
const BEFORE_END = 0.0001;
/** Seconds that somebody can ask for. */
const LONGEST = 600;

export const FINGER_BONES = (["left", "right"] as const).flatMap((side) => FINGERS.flatMap((finger) => fingerBones(side, finger)));
const ALL_BONES: ReadonlySet<string> = new Set([...BONES, ...FINGER_BONES]);
/** Only its description tells the names, or every tool would list all of them several times. */
export const bone = z.string().refine((name) => ALL_BONES.has(name), { error: "There is no such bone. read_skeleton lists them all" }).describe("Such as head, chest, hips, rightUpperArm, leftLowerArm, rightHand, leftUpperLeg, rightLowerLeg, leftFoot, rightToes or leftIndexFingerTip");
export const triple = z.tuple([z.number(), z.number(), z.number()]);
export const who = z.number().int().min(0).max(2).default(0).describe("0 is who the animation is about, 1 and 2 are the partners");
const name = z.string().describe("The exact name of an animation, as list_animations gives it");

const adjustment = z.object({
  bone,
  who,
  turn: triple.optional().describe("Degrees around x, y and z. To turn only around x by 15: [15, 0, 0]"),
  axes: z.enum(["file", "parent", "bone", "world"]).default("file").describe("What `turn` is about. `file`: it is added to the three numbers that the JSON files have for this bone, so the result can be used in them. `parent`, `bone` or `world`: it turns around the axes of the parent, of the bone itself as it is now, or of the world"),
  set: z.boolean().default(false).describe("With axes `file`: take `turn` as the numbers themselves, instead of adding it"),
  move: triple.optional().describe("Metres that it is moved along the axes of its parent. Good for hips. Other bones come off their joint"),
  from: z.number().optional().describe("Seconds from which it counts. Without it, from the beginning"),
  to: z.number().optional().describe("Seconds until which it counts"),
  ease: z.number().min(0).default(0.1).describe("Seconds before `from` and after `to` in which it comes and goes"),
});
export type Adjustment = z.infer<typeof adjustment>;

/** What plays. Every tool that looks at a moment takes this. */
export const SCENE = {
  body: name.optional().describe("An animation with part `legs` or `whole`. Without it, `idle`"),
  torso: name.optional().describe("An animation with part `torso` to play over the legs"),
  hit: name.optional().describe("An animation with part `hit` to play over everything"),
  torso_delay: z.number().default(0).describe("Seconds after the body that the torso begins"),
  hit_delay: z.number().default(0).describe("Seconds after the body that the hit begins"),
  weapon: z.enum(["fitting", "none", ...(Object.keys(WEAPONS) as WeaponName[])]).default("fitting").describe("`fitting` is the one that the animation is about, if any"),
  adjust: z.array(adjustment).max(40).default([]).describe("Turns or moves bones after the animation has, to try a change without writing anything. In this order"),
};
export const TIMES = {
  times: z.array(z.number().min(0).max(LONGEST)).min(1).max(240).optional().describe("Exact seconds"),
  key_moments: z.boolean().default(false).describe("The moments at which one movement ends and the next begins, instead of `times`"),
  from: z.number().min(0).max(LONGEST).optional().describe("Without `times`: where the evenly spread moments begin"),
  to: z.number().min(0).max(LONGEST).optional().describe("Where they end. Without it, the end of the animation"),
  count: z.number().int().min(1).max(240).optional().describe("How many of them"),
};
const scene = z.object(SCENE);
const times = z.object(TIMES);
export type SceneWish = z.infer<typeof scene>;
export type TimesWish = z.infer<typeof times>;

/** Something on the stage: a bone of somebody, or a place. */
export const spot = z.union([
  bone,
  z.literal("body"),
  triple,
  z.object({ bone, who, offset: triple.default([0, 0, 0]).describe("Metres from the joint along the axes of the bone. In the T-pose, +x is to the left of the body, +y up and +z ahead") }),
]).describe("A bone such as `rightHand`, `body` for the middle of the body, a place [x, y, z] in metres, or a bone with an offset and maybe of a partner");
export type Spot = z.infer<typeof spot>;

const round = (v: number, digits: number): number => Number(v.toFixed(digits)) + 0;
export const rounded = (v: Vector3 | readonly number[], digits = 3): number[] => (Array.isArray(v) ? v : (v as Vector3).toArray()).map((it) => round(it, digits));
const euler = new Euler();
/** The three numbers that the files have for how a bone is turned. */
export const numbersOf = (q: Quaternion): Triple => {
  const { x, y, z } = euler.setFromQuaternion(q, "XYZ");
  return [radToDeg(x), radToDeg(y), radToDeg(z)];
};
const turnOf = ([x, y, z]: Triple): Quaternion => new Quaternion().setFromEuler(euler.set(degToRad(x), degToRad(y), degToRad(z), "XYZ"));

function find(all: Collection, name: string, ...parts: string[]): string {
  const clip = all.clips.get(name);
  if (!clip) {
    const like = [...all.clips.keys()].filter((it) => name.split("-").some((word) => word.length > 2 && it.includes(word))).slice(0, 12);
    throw new Error(`There is no animation called "${name}".${like.length > 0 ? ` Maybe: ${like.join(", ")}` : ""}`);
  }
  if (!parts.includes(clip.animation.part)) throw new Error(`"${name}" has part "${clip.animation.part}", so it can't be used as ${parts.join(" or ")}. Give it as ${clip.animation.part === "legs" || clip.animation.part === "whole" ? "body" : clip.animation.part}`);
  return name;
}

/** Everybody and everything of some animations, at whatever moment is asked for. */
export class Stage {
  readonly root = new Group();
  readonly people: readonly Mannequin[];
  readonly props: Props;
  readonly weapon: Object3D | null;
  /** Metres. */
  readonly floor: number;
  /** Seconds that are worth looking at. */
  readonly seconds: number;
  readonly repeats: boolean;
  private readonly body: string;

  private constructor(private readonly all: Collection, private readonly wish: SceneWish) {
    const { torso, hit, weapon } = wish;
    this.body = find(all, wish.body ?? IDLE, "legs", "whole");
    if (torso !== undefined) {
      find(all, torso, "torso");
      if (all.clips.get(this.body)!.animation.part === "whole") throw new Error(`"${this.body}" needs the whole body, so no torso can play over it`);
    }
    if (hit !== undefined) find(all, hit, "hit");
    const delays = { body: 0, torso: wish.torso_delay, hit: wish.hit_delay };
    const given = (["body", "torso", "hit"] as const).filter((part) => wish[part] !== undefined).map((part) => ({ ...all.clips.get(wish[part]!)!.animation, delay: delays[part] }));
    const once = given.filter(({ repeats }) => !repeats);
    this.repeats = once.length === 0;
    this.seconds = Math.max(...(this.repeats ? (given.length > 0 ? given : [{ ...all.clips.get(IDLE)!.animation, delay: 0 }]) : once).map(({ seconds, delay }) => seconds + delay));

    const lead = new Mannequin(all.clips, blockBody(COLOURS.lead));
    this.people = [lead, ...all.partnersOf(this.body).map((_, i) => new Mannequin(all.clips, blockBody(COLOURS.partners[i % COLOURS.partners.length])))];
    const taken = weapon === "fitting" ? (weaponFor(torso ?? "") ?? weaponFor(this.body)) : weapon === "none" ? null : weapon;
    this.weapon = taken && WEAPONS[taken].model.clone();
    if (taken) lead.take({ ...WEAPONS[taken], model: this.weapon! });
    this.props = new Props(lead, surroundingsOf(lead.root));
    this.props.show(this.body);
    if (torso !== undefined) this.props.hold(torso);
    this.floor = -heightOf(this.body);
    this.root.add(this.props.root, ...this.people.map(({ root }) => root));
  }

  static async of(all: Collection, wish: SceneWish): Promise<Stage> {
    const stage = new Stage(all, wish);
    await stage.props.ready;
    return stage;
  }

  /** The moments that somebody wants. */
  momentsOf({ times, key_moments, from = 0, to, count }: TimesWish, usual: number, keys: (name: string) => readonly number[]): number[] {
    if (times) return times;
    const until = to ?? this.seconds;
    if (until < from) throw new Error(`\`to\` (${until}) is before \`from\` (${from})`);
    if (key_moments) {
      const { torso, hit, torso_delay, hit_delay } = this.wish;
      const all = [...keys(this.body), ...(torso ? keys(torso).map((time) => time + torso_delay) : []), ...(hit ? keys(hit).map((time) => time + hit_delay) : [])];
      const found = [...new Set(all.map((time) => round(time, 3)))].filter((time) => time >= from && time <= until).sort((a, b) => a - b);
      if (found.length > 0) return found;
    }
    const many = count ?? usual;
    // The end of what repeats is its beginning.
    const parts = this.repeats && to === undefined ? many : Math.max(1, many - 1);
    return Array.from({ length: many }, (_, i) => round(from + ((until - from) * i) / parts, 4));
  }

  /** Puts everybody where they are at some moment. */
  show(seconds: number): void {
    const { all, body, people, wish: { torso, hit, torso_delay, hit_delay, adjust } } = this;
    const [lead, ...others] = people;
    const { animation } = all.clips.get(body)!;
    const time = animation.repeats ? seconds : Math.min(seconds, animation.seconds - BEFORE_END);
    begin(all, body, lead, others);
    const isTorso = torso !== undefined && seconds >= torso_delay;
    if (isTorso) lead.play(torso);
    lead.recover();
    const isHit = hit !== undefined && seconds >= hit_delay;
    if (isHit) lead.play(hit);
    for (const person of people) {
      const playing = person.playing.body.clip.animation;
      person.seekBody(playing.repeats ? time : Math.min(time, playing.seconds - BEFORE_END));
    }
    lead.seek("torso", isTorso ? seconds - torso_delay : time);
    if (isHit) lead.seek("hit", seconds - hit_delay);
    for (const change of adjust) this.adjust(change, seconds);
    this.props.update(time);
    this.root.updateMatrixWorld(true);
  }

  private adjust({ bone, who, turn, axes, set, move, from = -Infinity, to = Infinity, ease }: Adjustment, seconds: number): void {
    const away = Math.max(from - seconds, seconds - to, 0);
    const share = away === 0 ? 1 : ease === 0 ? 0 : clamp(1 - away / ease, 0, 1);
    if (share === 0) return;
    const part = this.boneOf(bone, who);
    if (move) part.position.addScaledVector(new Vector3(...move), share);
    if (!turn) return;
    const { quaternion } = part;
    const scaled = turn.map((v) => v * share) as unknown as Triple;
    if (axes === "file") {
      if (set) quaternion.slerp(turnOf(turn), share);
      else quaternion.copy(turnOf(numbersOf(quaternion).map((v, i) => v + scaled[i]) as unknown as Triple));
    } else if (axes === "parent") quaternion.premultiply(turnOf(scaled));
    else if (axes === "bone") quaternion.multiply(turnOf(scaled));
    else {
      part.parent!.updateWorldMatrix(true, false);
      const parent = part.parent!.getWorldQuaternion(new Quaternion());
      quaternion.premultiply(parent.clone().invert().multiply(turnOf(scaled)).multiply(parent));
    }
  }

  person(who: number): Mannequin {
    const person = this.people[who];
    if (!person) throw new Error(`There is no person ${who} in "${this.body}". It has ${this.people.length - 1} partners`);
    return person;
  }
  boneOf(name: string, who = 0): Object3D {
    return this.person(who).root.getObjectByName(name)!;
  }
  /** Where something is now, in the world. */
  placeOf(where: Spot): Vector3 {
    if (where === "body") return this.people[0].root.position.clone().add(new Vector3(0, MIDDLE, 0));
    if (typeof where === "string") return new Vector3().setFromMatrixPosition(this.boneOf(where).matrixWorld);
    if (Array.isArray(where)) return new Vector3(...where);
    return new Vector3(...where.offset).applyMatrix4(this.boneOf(where.bone, where.who).matrixWorld);
  }
  /** What the numbers of the adjusted bones are now. */
  adjusted(): Record<string, number[]> {
    return Object.fromEntries(this.wish.adjust.map(({ bone, who }) => [who === 0 ? bone : `${bone} of partner ${who}`, rounded(numbersOf(this.boneOf(bone, who).quaternion), 1)]));
  }
  get isAdjusted(): boolean {
    return this.wish.adjust.length > 0;
  }
}
/** Metres from the feet to the middle of a body that stands. */
const MIDDLE = 0.9;

/** The blocks of somebody, and the bone that each hangs on. */
export function blocksOf(person: Mannequin, weapon: Object3D | null): { readonly bone: string; readonly block: Mesh }[] {
  const found: { bone: string; block: Mesh }[] = [];
  for (const name of [...BONES, ...FINGER_BONES]) {
    for (const child of person.root.getObjectByName(name)!.children) if ((child as Mesh).isMesh && child.layers.isEnabled(0) && child !== weapon) found.push({ bone: name, block: child as Mesh });
  }
  return found;
}
