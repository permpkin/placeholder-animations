import { BoxGeometry, BufferGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, SphereGeometry, Vector3 } from "three";
import { type Bone, BONES, type BodySide, fingerBones, FINGERS, parentOf, PLACES, type Triple } from "../src";

/** The layer of cameras that see the skeletons. */
export const SKELETON = 1;

/** Blocks of the middle of the body in the T-pose: the lowest corner on the right at the back, and the opposite one. */
const MIDDLE = {
  hips: [[-0.155, 0.8, -0.105], [0.155, 0.95, 0.075]],
  spine: [[-0.125, 0.975, -0.095], [0.125, 1.11, 0.07]],
  chest: [[-0.16, 1.135, -0.125], [0.16, 1.385, 0.08]],
  neck: [[-0.05, 1.385, -0.08], [0.05, 1.475, 0.02]],
  head: [[-0.11, 1.49, -0.115], [0.11, 1.72, 0.115]],
} as const satisfies Partial<Record<Bone, readonly [Triple, Triple]>>;
/** The same for what is on the left. */
const LEFT = {
  Shoulder: [[0.115, 1.335, -0.1], [0.2, 1.42, -0.01]],
  Hand: [[0.66, 1.345, -0.08], [0.742, 1.38, 0.012]],
  Foot: [[0.095, 0, -0.115], [0.215, 0.09, 0.075]],
  Toes: [[0.095, 0, 0.08], [0.215, 0.05, 0.155]],
} as const satisfies Record<string, readonly [Triple, Triple]>;
/** Blocks from one joint to the next, and metres that they are thick. */
const LIMBS = { UpperArm: ["LowerArm", 0.09], LowerArm: ["Hand", 0.078], UpperLeg: ["LowerLeg", 0.135], LowerLeg: ["Foot", 0.11] } as const;
/** Metres between two blocks at a joint. */
const GAP = 0.008;
const FINGER = { thick: 0.016, tip: 0.022 };

/** Colours of joints, and of the lines that lead to them. */
const COLOURS = { yellow: 0xe8d45a, cyan: 0x7fd6de, green: 0x8fd79a, pink: 0xe79be8 } as const;
const COLOURED: Readonly<Record<string, keyof typeof COLOURS>> = {
  chest: "cyan", neck: "cyan", head: "cyan", rightUpperLeg: "cyan", rightLowerLeg: "cyan", rightFoot: "cyan", rightToes: "cyan", leftHand: "green", rightHand: "green", leftShoulder: "pink",
};
const JOINT = 0.014;
const FINGER_JOINT = 0.006;

const SIDES = ["left", "right"] satisfies BodySide[];
const FINGER_PARENTS = new Map(SIDES.flatMap((side) => FINGERS.flatMap((finger) => fingerBones(side, finger).map((name, i, all) => [name, i === 0 ? `${side}Hand` : all[i - 1]] as const))));
const PARENTS = new Map<string, string | null>([...BONES.map((bone) => [bone, parentOf(bone)] as const), ...FINGER_PARENTS]);

const cube = new BoxGeometry();
const ball = new SphereGeometry(1, 10, 8);
const UP = new Vector3(0, 1, 0);
/** Seen through everything, and drawn last. */
const inFront = { depthTest: false, depthWrite: false, transparent: true };
const dots = Object.fromEntries(Object.entries(COLOURS).map(([name, color]) => [name, new MeshBasicMaterial({ color, ...inFront })]));
const lines = Object.fromEntries(Object.entries(COLOURS).map(([name, color]) => [name, new LineBasicMaterial({ color, ...inFront })]));
const at = (name: string): Vector3 => new Vector3(...PLACES[name]);

/** A body of plain blocks in the T-pose, with the sizes that the animations are made for. Its bones can be found by name, and its joints are drawn over it. */
export function blockBody(color: number): Group {
  const material = new MeshLambertMaterial({ color });
  const bones = new Map([...PARENTS.keys()].map((name) => [name, Object.assign(new Object3D(), { name })]));
  const root = new Group();
  for (const [name, parent] of PARENTS) {
    const bone = bones.get(name)!;
    bone.position.copy(at(name));
    if (parent) bones.get(parent)!.add(bone);
    else root.add(bone);
    if (parent) bone.position.sub(at(parent));
  }
  /** Everything is given from between the feet, and hangs on its bone. */
  const put = (name: string, size: Vector3, middle: Vector3, along = UP): void => {
    const block = new Mesh(cube, material);
    block.castShadow = block.receiveShadow = true;
    block.scale.copy(size);
    block.position.copy(middle).sub(at(name));
    block.quaternion.setFromUnitVectors(UP, along);
    bones.get(name)!.add(block);
  };
  const between = (name: string, from: Vector3, to: Vector3, thick: number): void => {
    const way = to.clone().sub(from);
    put(name, new Vector3(thick, way.length() - GAP, thick), from.clone().add(to).divideScalar(2), way.normalize());
  };
  const fill = (name: string, [low, high]: readonly [Triple, Triple], m = 1): void => {
    const [a, b] = [new Vector3(...low), new Vector3(...high)];
    const middle = a.clone().add(b).divideScalar(2);
    put(name, b.sub(a), middle.setX(middle.x * m));
  };
  for (const [name, corners] of Object.entries(MIDDLE)) fill(name, corners);
  for (const side of SIDES) {
    for (const [name, corners] of Object.entries(LEFT)) fill(side + name, corners, side === "left" ? 1 : -1);
    for (const [name, [next, thick]] of Object.entries(LIMBS)) between(side + name, at(side + name), at(side + next), thick);
    for (const finger of FINGERS) {
      const [first, middle, tip] = fingerBones(side, finger);
      between(first, at(first), at(middle), FINGER.thick);
      between(middle, at(middle), at(tip), FINGER.thick);
      between(tip, at(tip), at(tip).addScaledVector(at(tip).sub(at(middle)).normalize(), FINGER.tip + GAP), FINGER.thick);
    }
  }
  for (const [name, parent] of PARENTS) {
    if (!parent) continue;
    const colour = COLOURED[name] ?? "yellow";
    const dot = new Mesh(ball, dots[colour]);
    dot.scale.setScalar(FINGER_PARENTS.has(name) ? FINGER_JOINT : JOINT);
    const line = new LineSegments(new BufferGeometry().setFromPoints([new Vector3(), bones.get(name)!.position]), lines[colour]);
    bones.get(name)!.add(dot);
    bones.get(parent)!.add(line);
    line.renderOrder = 1;
    dot.renderOrder = 2;
    for (const mark of [line, dot]) mark.layers.set(SKELETON);
  }
  return root;
}
