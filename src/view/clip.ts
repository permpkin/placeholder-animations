import { Euler, MathUtils, Quaternion, type Vector3 } from "three";
import { type Animation, type GunHolder, HAND_NUMBERS, type Triple } from "../animation";
import { BONES, type BodySide } from "../skeleton";

const { degToRad } = MathUtils;
const euler = new Euler();
const turn = new Quaternion();

const quaternionsOf = (poses: readonly Triple[]): Float32Array =>
  Float32Array.from(poses.flatMap(([x, y, z]) => turn.setFromEuler(euler.set(degToRad(x), degToRad(y), degToRad(z), "XYZ")).toArray()));

/** An animation that is ready to be read many times a frame. All figures share it. */
export class Clip {
  /** For each bone, four numbers a pose. Null for bones that it doesn't move. */
  private readonly turns: readonly (Float32Array | null)[];

  constructor(readonly name: string, readonly animation: Animation) {
    this.turns = BONES.map((bone) => {
      const poses = animation.turns[bone];
      return poses ? quaternionsOf(poses) : null;
    });
  }

  moves(bone: number): boolean {
    return this.turns[bone] !== null;
  }

  /** The pose before a time, as a number whose fraction says how far it is to the one after it. */
  private poseAt(seconds: number, poses: number): number {
    const part = seconds / this.animation.seconds;
    return this.animation.repeats ? (part % 1) * poses : Math.min(part, 1) * (poses - 1);
  }

  /** Writes how a bone is turned after some seconds to four numbers of `out`. The bone has to be one that it moves. */
  turnAt(seconds: number, bone: number, out: Float32Array, at: number): void {
    const all = this.turns[bone]!;
    const poses = all.length / 4;
    const pose = this.poseAt(seconds, poses);
    const before = Math.floor(pose) % poses;
    Quaternion.slerpFlat(out as unknown as number[], at, all as unknown as number[], before * 4, all as unknown as number[], ((before + 1) % poses) * 4, pose % 1);
  }

  /** Writes how a hand is after some seconds to `out`. Only for animations that say so. */
  handAt(seconds: number, side: BodySide, out: Float32Array, at: number): void {
    const poses = this.animation.hands![side];
    const pose = this.poseAt(seconds, poses.length);
    const before = poses[Math.floor(pose) % poses.length];
    const after = poses[(Math.floor(pose) + 1) % poses.length];
    const t = pose % 1;
    for (let i = 0; i < HAND_NUMBERS; i++) out[at + i] = before[i] + (after[i] - before[i]) * t;
  }

  /** Who has the gun after some seconds. */
  holderAt(seconds: number): GunHolder {
    const { gun } = this.animation;
    let now = gun[0][1];
    for (const [from, holder] of gun) if (from <= seconds) now = holder;
    return now;
  }

  /** How far the hips are from where they rest. */
  hipsAt(seconds: number, out: Vector3): Vector3 {
    const { hips } = this.animation;
    const pose = this.poseAt(seconds, hips.length);
    const before = hips[Math.floor(pose) % hips.length];
    const after = hips[(Math.floor(pose) + 1) % hips.length];
    const t = pose % 1;
    return out.set(before[0] + (after[0] - before[0]) * t, before[1] + (after[1] - before[1]) * t, before[2] + (after[2] - before[2]) * t);
  }
}
