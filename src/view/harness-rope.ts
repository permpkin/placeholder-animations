import { CylinderGeometry, Group, Mesh, MeshLambertMaterial, type Object3D, Vector3 } from "three";

/** Metres across the rope. */
const WIDE = 0.022;
/** From a wrist to what the fist is around, for the left hand, and from the hips to the ring of the harness. */
const FIST = [0.085, -0.035, 0] as const;
const RING = [0, 0.02, 0.15] as const;
/** Animations with the rope in the hands, and the seconds between which it is there. */
const HOLDS: Readonly<Record<string, readonly [from: number, until: number]>> = { "abseil-begin": [0.8, Infinity], abseil: [0, Infinity], "abseil-land": [0, 0.9] };
export const holdsRope = (animation: string | null, seconds: number): boolean => {
  const [from, until] = (animation !== null && HOLDS[animation]) || [Infinity, 0];
  return seconds >= from && seconds < until;
};

// A metre long, and up from its lower end.
const shape = new CylinderGeometry(WIDE / 2, WIDE / 2, 1, 5).translate(0, 0.5, 0);
const paint = new MeshLambertMaterial({ color: 0xa08a5c });
const UP = new Vector3(0, 1, 0);
const way = new Vector3();

/** What is above somebody who abseils: where the rope is tied, the edge that it bends around, and the height down to which the rest of it hangs. All in the world. */
export interface Tied {
  readonly anchor: Vector3;
  readonly edge: Vector3;
  readonly low: number;
}

/** The rope of somebody who abseils: over the edge to the hand that leads it, through the harness to the hand that brakes, and loose from there. */
export class HarnessRope {
  readonly root = new Group();
  private readonly corners = Array.from({ length: 6 }, () => new Vector3());
  private readonly pieces = Array.from({ length: 5 }, () => new Mesh(shape, paint));
  private readonly bones: readonly Object3D[];

  constructor(body: Object3D) {
    this.bones = ["leftHand", "hips", "rightHand"].map((name) => {
      const bone = body.getObjectByName(name);
      if (!bone) throw new Error(`The body has no ${name}`);
      return bone;
    });
    this.root.add(...this.pieces);
  }

  /** Call after the body has moved. */
  update({ anchor, edge, low }: Tied): void {
    const [tied, bend, led, ring, brake, end] = this.corners;
    const [left, hips, right] = this.bones;
    for (const bone of this.bones) bone.updateWorldMatrix(true, false);
    left.localToWorld(led.set(...FIST));
    hips.localToWorld(ring.set(...RING));
    right.localToWorld(brake.set(-FIST[0], FIST[1], FIST[2]));
    tied.copy(anchor);
    // It is straight until the hand is so low that the edge is in between.
    const [near, far] = [edge, led].map(({ x, z }) => Math.hypot(x - anchor.x, z - anchor.z));
    const share = near / Math.max(far, near);
    bend.lerpVectors(anchor, led, share);
    if (far > near && bend.y < edge.y) bend.copy(edge);
    end.set(brake.x, Math.min(low, brake.y - 0.3), brake.z);
    this.root.updateWorldMatrix(true, false);
    for (const corner of this.corners) this.root.worldToLocal(corner);
    this.pieces.forEach((piece, i) => {
      piece.position.copy(this.corners[i]);
      way.subVectors(this.corners[i + 1], this.corners[i]);
      piece.scale.y = Math.max(way.length(), 1e-4);
      piece.quaternion.setFromUnitVectors(UP, way.normalize());
    });
  }
}
