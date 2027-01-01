import { CapsuleGeometry, Group, Mesh, MeshLambertMaterial, Object3D, Quaternion, Vector3 } from "three";
import { type Bone, BONES, type BodySide, fingerBones, FINGERS, HAND_NUMBERS, isUpper, parentOf, PLACES } from "../src";
import type { Actor } from "../src/preview";
import { type Clip, Hands } from "../src/view";

/** Metres that each part is thick, and the bone that it ends at. */
const PARTS: readonly (readonly [from: string, to: string, thick: number])[] = [
  ["hips", "chest", 0.27], ["chest", "neck", 0.3], ["neck", "head", 0.11],
  ...(["left", "right"] as const).flatMap((side) => [
    [`${side}Shoulder`, `${side}UpperArm`, 0.13], [`${side}UpperArm`, `${side}LowerArm`, 0.095], [`${side}LowerArm`, `${side}Hand`, 0.075], [`${side}Hand`, `${side}MiddleFinger`, 0.06],
    [`${side}UpperLeg`, `${side}LowerLeg`, 0.145], [`${side}LowerLeg`, `${side}Foot`, 0.105], [`${side}Foot`, `${side}Toes`, 0.075],
    ...FINGERS.flatMap((finger) => {
      const [first, middle, tip] = fingerBones(side, finger);
      return [[first, middle, 0.019], [middle, tip, 0.017]] as const;
    }),
  ] as const),
];
/** Metres from the joint of the head up to its middle, how thick it is, and how long it is without its round ends. */
const HEAD = { up: 0.11, thick: 0.18, long: 0.07 };
/** Metres that a nose sticks out, so that one can see where somebody looks. */
const NOSE = { up: 0.1, ahead: 0.095, thick: 0.03 };
/** The torso turns these further than the legs do. It takes over the others. */
const ADDS: ReadonlySet<Bone> = new Set(["spine", "chest", "neck", "head"]);
const IDLE = "idle";

interface Playing {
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

/** A plain body with the sizes that the animations are made for. It plays one animation of the legs or the whole body, one of the torso and a hit, all at once. */
export class Mannequin implements Actor {
  readonly root = new Group();
  private readonly bones: readonly Object3D[];
  private readonly hands: Hands;
  private readonly rest: Vector3;
  private readonly hips = new Vector3();
  private body: Playing;
  private torso: Playing | null = null;
  private hit: Playing | null = null;
  /** What the torso goes on with after something that doesn't repeat. */
  private hold: string | null = null;
  /** How everything was when the last change began, and how many seconds ago that was. */
  private readonly before: { readonly turns: readonly Quaternion[]; readonly hips: Vector3; readonly fingers: Float32Array };
  private readonly fingers = new Float32Array(2 * HAND_NUMBERS);
  private since = 1;
  private blend = 1;

  constructor(private readonly clips: ReadonlyMap<string, Clip>, color: number) {
    const all = new Map(Object.keys(PLACES).map((name) => [name, Object.assign(new Object3D(), { name })]));
    const find = (name: string): Object3D => all.get(name)!;
    const attach = (name: string, to: string): void => {
      find(name).position.set(...PLACES[name]).sub(new Vector3(...PLACES[to]));
      find(to).add(find(name));
    };
    for (const bone of BONES) {
      const parent = parentOf(bone);
      if (parent) attach(bone, parent);
    }
    for (const side of ["left", "right"] satisfies BodySide[]) for (const finger of FINGERS) {
      const names = fingerBones(side, finger);
      names.forEach((name, i) => attach(name, i === 0 ? `${side}Hand` : names[i - 1]));
    }
    this.bones = BONES.map(find);
    const [hips] = this.bones;
    hips.position.set(...PLACES.hips);
    this.rest = hips.position.clone();
    this.root.add(hips);
    this.hands = new Hands(find);

    const paint = new MeshLambertMaterial({ color });
    const limb = (on: string, from: Vector3, to: Vector3, thick: number): void => {
      const way = to.clone().sub(from);
      const mesh = new Mesh(new CapsuleGeometry(thick / 2, way.length(), 4, 12), paint);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.position.copy(from).addScaledVector(way, 0.5);
      mesh.quaternion.setFromUnitVectors(Object3D.DEFAULT_UP, way.normalize());
      find(on).add(mesh);
    };
    for (const [from, to, thick] of PARTS) limb(from, new Vector3(), new Vector3(...PLACES[to]).sub(new Vector3(...PLACES[from])), thick);
    limb("head", new Vector3(0, HEAD.up - HEAD.long / 2, 0), new Vector3(0, HEAD.up + HEAD.long / 2, 0), HEAD.thick);
    limb("head", new Vector3(0, NOSE.up, NOSE.ahead - 0.02), new Vector3(0, NOSE.up, NOSE.ahead), NOSE.thick);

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
      return;
    }
    this.body = playing;
    // Some say what to do with a weapon in place of a name, and there is none here.
    if (torso !== null && this.clips.has(torso)) this.torso = this.start(torso);
  }

  /** Ends whatever the torso goes on with, so that the arms move along with the legs again. */
  relax(): void {
    this.remember(this.body.clip.animation.blend);
    this.hold = null;
    this.torso = null;
  }

  update(seconds: number): void {
    const { body, torso, hit } = this;
    this.since += seconds;
    for (const playing of [body, torso, hit]) if (playing) playing.seconds += seconds;
    this.pose();
    const isOver = ({ clip: { animation }, seconds }: Playing): boolean => !animation.repeats && seconds >= animation.seconds;
    if (hit && isOver(hit)) this.hit = null;
    if (torso && isOver(torso)) {
      this.remember(torso.clip.animation.blend);
      this.torso = this.hold === null ? null : this.start(this.hold);
    }
    const { next } = body.clip.animation;
    if (next !== null && isOver(body)) this.play(next);
  }

  private start(name: string): Playing {
    const clip = this.clips.get(name);
    if (!clip) throw new Error(`There is no animation called ${name}`);
    return { clip, seconds: 0 };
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
  }
}
