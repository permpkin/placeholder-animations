import { Euler, type Object3D, Quaternion, Vector3 } from "three";
import { HAND_NUMBERS, type Triple } from "../animation";
import { fingerBones, FINGERS, type BodySide } from "../skeleton";

const RADIANS = Math.PI / 180;
/** How far the three bones of a finger bend, as shares of what its hand pose says. */
const BENDS = [1, 1.15, 0.7];
/** Degrees that the outer fingers close up when they are bent this far. */
const CLOSES = { by: 4, at: 80 };

const turnOf = (m: 1 | -1, [x, y, z]: Triple): Quaternion => new Quaternion().setFromEuler(new Euler(x * RADIANS, m * y * RADIANS, m * z * RADIANS));
const thumbTurns = (...all: readonly Triple[]): Readonly<Record<BodySide, readonly Quaternion[]>> => ({ left: all.map((turn) => turnOf(1, turn)), right: all.map((turn) => turnOf(-1, turn)) });
/** How the bones of a left thumb are turned from the T-pose when it lies over a fist, and when it stands up from one, in degrees. */
const FOLDED = thumbTurns([21, 2, -10], [26, 34, -10], [-1, 50, 18]);
const RAISED = thumbTurns([-16, -9, 2], [-25, -22, -12], [-17, -16, -11]);

const UP = new Vector3(0, 1, 0);
const spreads = new Quaternion();

interface Hand {
  readonly side: BodySide;
  /** 1 for left and -1 for right. */
  readonly m: 1 | -1;
  /** All fingers bend around this. It goes from the little finger to the one beside the thumb. */
  readonly hinge: Vector3;
  readonly fingers: readonly (readonly Object3D[])[];
  readonly thumb: readonly Object3D[];
}

/** Turns the finger bones of a figure. How its hands are is twelve numbers: a `HandPose` for the left one, and then one for the right one. */
export class Hands {
  private readonly hands: readonly Hand[];
  private readonly shown = new Float32Array(2 * HAND_NUMBERS).fill(NaN);

  constructor(find: (name: string) => Object3D) {
    this.hands = (["left", "right"] as const).map((side) => {
      const [index, middle, ring, little, thumb] = FINGERS.map((finger) => fingerBones(side, finger).map(find));
      return { side, m: side === "left" ? 1 : -1, hinge: index[0].position.clone().sub(little[0].position).normalize(), fingers: [index, middle, ring, little], thumb };
    });
  }

  /** Does nothing for a hand that is like this already. */
  show(poses: Float32Array): void {
    for (let i = 0; i < this.hands.length; i++) {
      const at = i * HAND_NUMBERS;
      let isSame = true;
      for (let k = at; k < at + HAND_NUMBERS; k++) {
        if (this.shown[k] === poses[k]) continue;
        this.shown[k] = poses[k];
        isSame = false;
      }
      if (!isSame) this.turn(this.hands[i], poses, at);
    }
  }

  private turn({ side, m, hinge, fingers, thumb }: Hand, poses: Float32Array, at: number): void {
    const folds = poses[at + 4];
    const spread = poses[at + 5];
    for (let i = 0; i < fingers.length; i++) {
      const bent = poses[at + i];
      const closes = CLOSES.by * Math.max(0, Math.min(1, bent / CLOSES.at));
      for (let k = 0; k < BENDS.length; k++) fingers[i][k].quaternion.setFromAxisAngle(hinge, -m * bent * BENDS[k] * RADIANS);
      fingers[i][0].quaternion.multiply(spreads.setFromAxisAngle(UP, -m * (spread - closes) * (1.5 - i) * RADIANS));
    }
    const to = (folds > 0 ? FOLDED : RAISED)[side];
    for (let k = 0; k < thumb.length; k++) thumb[k].quaternion.identity().slerp(to[k], Math.min(1, Math.abs(folds)));
  }
}
