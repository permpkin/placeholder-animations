import { type Object3D, Quaternion, Vector3 } from "three";
import { type ArmInjury, type Bone, BONES, HAND_NUMBERS, hurtName, isUpper, type LegInjury } from "../src";
import { type Actor, travel } from "../src/preview";
import { type Clip, Hands, HOOKS, isHook, KEEPERS } from "../src/view";
import type { Limp } from "../src/physics";
import type { Weapon } from "./weapons";

/** The torso turns these further than the legs do. It takes over the others. */
const ADDS: ReadonlySet<Bone> = new Set(["spine", "chest", "neck", "head"]);
export const IDLE = "idle";
/** What arms do that hold nothing, when one of them is hurt. There are only the variations for that. */
export const EMPTY_HANDS = "hold-nothing";
/** Seconds of each step in which somebody gets to where they are at some moment. */
const STEP = 1 / 60;
const JUST_BEFORE = 0.001;

interface Playing {
  /** Without the injury that `clip` may be for. */
  readonly name: string;
  readonly clip: Clip;
  seconds: number;
}
/** How much of a change is done, beginning and ending slowly. */
function part(since: number, seconds: number): number {
  const t = since < seconds ? since / seconds : 1;
  return t * t * (3 - 2 * t);
}
const a = new Quaternion();
const place = new Vector3();
const numbers = new Float32Array(4);
const turnOf = ({ clip, seconds }: Playing, bone: number, out: Quaternion): Quaternion => {
  clip.turnAt(seconds, bone, numbers, 0);
  return out.fromArray(numbers);
};

/** A body that moves. It plays one animation of the legs or the whole body, one of the torso and a hit, all at once. */
export class Mannequin implements Actor, Limp {
  private readonly bones: readonly Object3D[];
  private readonly hands: Hands;
  private readonly rest: Vector3;
  private readonly hips = new Vector3();
  private body: Playing;
  private torso: Playing | null = null;
  private hit: Playing | null = null;
  private weapon: Weapon | null = null;
  /** Whether the torso does what the legs want it to. */
  private goesAlong = false;
  /** What the torso goes on with after something that doesn't repeat. */
  private hold: string | null = null;
  /** How everything was when the last change began, and how many seconds ago that was. */
  private readonly before: { readonly turns: readonly Quaternion[]; readonly hips: Vector3; readonly fingers: Float32Array };
  private readonly fingers = new Float32Array(2 * HAND_NUMBERS);
  /** Where it stood when the body began what it does. */
  private readonly origin = { place: new Vector3(), yaw: 0 };
  private since = 1;
  private blend = 1;
  private isLimp = false;
  private arm: ArmInjury | null = null;
  private leg: LegInjury | null = null;

  /** `root` has the bones of `src/skeleton.ts` in it, by their names. */
  constructor(private readonly clips: ReadonlyMap<string, Clip>, readonly root: Object3D) {
    const find = (name: string): Object3D => root.getObjectByName(name)!;
    this.bones = BONES.map(find);
    this.rest = this.bones[0].position.clone();
    this.hands = new Hands(find);
    this.before = { turns: BONES.map(() => new Quaternion()), hips: new Vector3(), fingers: new Float32Array(this.fingers.length) };
    this.body = this.start(IDLE);
    this.pose();
  }

  get speed(): Actor["speed"] {
    const { travel: [left, ahead, up], seconds } = this.body.clip.animation;
    return [left / seconds, ahead / seconds, up / seconds];
  }
  get turning(): number {
    const { turn, seconds } = this.body.clip.animation;
    return turn / seconds;
  }
  get isBusy(): boolean {
    return !this.body.clip.animation.repeats;
  }

  /** What can be seen of each part, and for how long it has been there. The torso has nothing of its own while the whole body moves. */
  get playing(): { readonly body: Readonly<Playing>; readonly torso: Readonly<Playing> | null; readonly hit: Readonly<Playing> | null } {
    const { body, torso, hit } = this;
    return { body, torso: body.clip.animation.part === "whole" ? null : torso, hit };
  }

  /** Is as it will be some seconds after the body began what it does now, and maybe something after that. */
  seekBody(seconds: number): void {
    const { animation } = this.body.clip;
    const isOver = animation.next !== null && seconds >= animation.seconds;
    const until = isOver ? animation.seconds : seconds;
    this.root.position.copy(this.origin.place);
    this.root.rotation.y = this.origin.yaw;
    if (this.isBusy || this.turning !== 0) for (let now = 0; now < until; now += STEP) travel(this, Math.min(STEP, until - now));
    if (isOver) {
      this.play(animation.next!);
      this.seekBody(seconds - until);
      return;
    }
    this.goTo(this.body, seconds);
    if (this.goesAlong && this.torso) this.goTo(this.torso, seconds);
    this.settle();
  }
  /** The same for a gesture or a hit that it has. */
  seek(part: "torso" | "hit", seconds: number): void {
    const playing = this[part];
    if (playing) this.goTo(playing, seconds);
    this.settle();
  }
  /** Goes to some seconds. A weapon that stays just as it was at some moment has to be seen there first. */
  private goTo(playing: Playing, seconds: number): void {
    for (const [from, holder] of this.weapon ? playing.clip.animation.gun : []) {
      if (from > seconds) break;
      if (isHook(holder) || from === 0) continue;
      for (const moment of [from - JUST_BEFORE, from]) {
        playing.seconds = moment;
        this.settle();
      }
    }
    playing.seconds = seconds;
  }
  /** Ends a change from one animation to another at once. */
  settle(): void {
    this.since = this.blend;
    this.pose();
  }

  bone(name: Bone): Object3D {
    return this.bones[BONES.indexOf(name)];
  }
  /** Moves no bones until `wake`. */
  goLimp(): void {
    this.isLimp = true;
  }
  wake(): void {
    this.isLimp = false;
  }
  /** The model of its weapon. */
  get held(): Object3D | null {
    return this.weapon?.model ?? null;
  }
  drop(): Object3D | null {
    const model = this.held;
    if (model) this.root.parent!.attach(model);
    this.weapon = null;
    return model;
  }
  /** Only one hand holds things here. */
  regrip(): void {}

  /** Ends a hit before it is over. */
  recover(): void {
    if (!this.hit) return;
    this.remember(this.hit.clip.animation.blend);
    this.hit = null;
  }

  play(name: string): void {
    const playing = this.start(name);
    const { part, repeats, torso } = playing.clip.animation;
    if (part === "hit") {
      this.hit = playing;
      return;
    }
    this.remember(playing.clip.animation.blend);
    if (part === "torso") {
      if (repeats) this.hold = name;
      this.torso = playing;
      this.goesAlong = false;
      return;
    }
    this.body = playing;
    this.origin.place.copy(this.root.position);
    this.origin.yaw = this.root.rotation.y;
    // "aim" is for whatever weapon there is, and nothing without one.
    const along = torso === "aim" ? (this.weapon?.aim ?? null) : torso;
    if (along !== null) this.torso = this.start(along);
    else if (this.goesAlong) this.torso = this.startHold();
    this.goesAlong = along !== null;
  }

  /** Takes a weapon in place of the one before, or none. */
  take(weapon: Weapon | null): void {
    if (weapon === this.weapon) return;
    this.weapon?.model.removeFromParent();
    this.weapon = weapon;
    this.relax();
  }

  /** Ends whatever the torso goes on with. The arms hold the weapon again, or move along with the legs. */
  relax(): void {
    this.remember(this.body.clip.animation.blend);
    this.hold = this.weapon?.hold ?? null;
    this.torso = this.startHold();
  }
  private startHold(): Playing | null {
    return this.hold !== null || this.arm !== null ? this.start(this.hold ?? EMPTY_HANDS) : null;
  }

  update(seconds: number): void {
    if (this.isLimp) return;
    const { body, torso, hit } = this;
    this.since += seconds;
    for (const playing of [body, torso, hit]) if (playing) playing.seconds += seconds;
    this.pose();
    const isOver = ({ clip: { animation }, seconds }: Playing): boolean => !animation.repeats && seconds >= animation.seconds;
    if (hit && isOver(hit)) this.hit = null;
    if (torso && isOver(torso)) {
      this.remember(torso.clip.animation.blend);
      this.torso = this.startHold();
    }
    const { next } = body.clip.animation;
    if (next !== null && isOver(body)) this.play(next);
  }

  /** The variation of an animation for whoever is hurt, if there is one. */
  clipOf(name: string): Clip {
    const hurt = (injury: ArmInjury | LegInjury | null): Clip | undefined => (injury ? this.clips.get(hurtName(name, injury)) : undefined);
    const clip = hurt(this.arm) ?? hurt(this.leg) ?? this.clips.get(name);
    if (!clip) throw new Error(`There is no animation called ${name}`);
    return clip;
  }
  private start(name: string): Playing {
    return { name, clip: this.clipOf(name), seconds: 0 };
  }

  /** From now on it uses the variations for these injuries. Something that ends by itself is finished first. */
  injure(arm: ArmInjury | null, leg: LegInjury | null): void {
    this.arm = arm;
    this.leg = leg;
    this.remember(this.body.clip.animation.blend);
    if (!this.isBusy && this.clipOf(this.body.name) !== this.body.clip) this.body = this.start(this.body.name);
    if (this.torso?.clip.animation.repeats ?? true) this.torso = this.goesAlong && this.torso ? this.start(this.torso.name) : this.startHold();
  }

  /** Whatever comes next begins from how the body is now. */
  private remember(blend: number): void {
    this.bones.forEach((bone, i) => this.before.turns[i].copy(bone.quaternion));
    this.before.hips.copy(this.hips);
    this.before.fingers.set(this.fingers);
    this.since = 0;
    this.blend = blend;
  }

  private pose(): void {
    const { body, hit, before, fingers } = this;
    // The whole body needs the arms itself.
    const torso = body.clip.animation.part === "whole" ? null : this.torso;
    const done = part(this.since, this.blend);
    BONES.forEach((name, i) => {
      const { quaternion } = this.bones[i];
      const isTorso = torso !== null && isUpper(name) && torso.clip.moves(i);
      if (isTorso && !ADDS.has(name)) turnOf(torso, i, quaternion);
      else if (body.clip.moves(i)) turnOf(body, i, quaternion);
      else quaternion.identity();
      if (isTorso && ADDS.has(name)) quaternion.premultiply(turnOf(torso, i, a));
      if (done < 1) quaternion.copy(a.copy(before.turns[i]).slerp(quaternion, done));
      if (hit?.clip.moves(i)) quaternion.premultiply(turnOf(hit, i, a));
    });
    const { clip, seconds } = torso ?? body;
    clip.handAt(seconds, "left", fingers, 0);
    clip.handAt(seconds, "right", fingers, HAND_NUMBERS);
    if (done < 1) for (let i = 0; i < fingers.length; i++) fingers[i] = before.fingers[i] + (fingers[i] - before.fingers[i]) * done;
    this.hands.show(fingers);
    body.clip.hipsAt(body.seconds, this.hips);
    if (done < 1) this.hips.copy(place.copy(before.hips).lerp(this.hips, done));
    this.bones[0].position.copy(this.rest).add(this.hips);
    if (this.weapon) this.hang(this.weapon.model, torso ?? body);
  }

  /** Puts the weapon where the animation that has the arms says. */
  private hang(model: Object3D, { clip, seconds }: Playing): void {
    const holder = clip.holderAt(seconds);
    const bone = this.root.getObjectByName(isHook(holder) ? HOOKS[holder].bone : KEEPERS[holder])!;
    if (isHook(holder)) {
      const { grip, turn } = HOOKS[holder];
      bone.add(model);
      model.position.copy(grip);
      model.quaternion.copy(turn);
    } else if (model.parent !== bone) {
      this.root.updateWorldMatrix(true, true);
      // It stays as it is.
      if (model.parent) bone.attach(model);
      else bone.add(model);
    }
  }
}
