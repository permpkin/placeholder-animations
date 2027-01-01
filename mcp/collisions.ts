import { Box3, type BufferGeometry, type Matrix4, type Mesh, type Object3D, Vector3 } from "three";
import { type Bone, FINGERS, isBone, parentOf } from "../src";
import { FAINT } from "./draw";
import { blocksOf, rounded, type Stage } from "./stage";

/** What a body can go into. */
export const OTHERS = ["self", "partners", "props", "weapon", "ground"] as const;
export type Other = (typeof OTHERS)[number];

/** A box that can be turned, or a triangle: some points, and the directions in which it could be kept apart from others. */
interface Solid {
  readonly name: string;
  /** Null for what isn't of a body. */
  readonly part: { readonly who: number; readonly bone: Bone } | null;
  readonly points: readonly Vector3[];
  readonly faces: readonly Vector3[];
  readonly edges: readonly Vector3[];
  readonly bounds: Box3;
}
export interface Touch {
  readonly a: string;
  readonly b: string;
  /** Metres that one of them would have to move to get out. */
  readonly depth: number;
  readonly at: Vector3;
  /** The bones of it, with who has them. */
  readonly bones: readonly string[];
}

const size = new Vector3();
/** How many bones are between two, or how many joints. */
function joints(a: Bone, b: Bone): number {
  const above = (bone: Bone): Bone[] => {
    const all: Bone[] = [];
    for (let now: Bone | null = bone; now; now = parentOf(now)) all.push(now);
    return all;
  };
  const [ofA, ofB] = [above(a), above(b)];
  const common = ofA.findIndex((bone) => ofB.includes(bone));
  return common + ofB.indexOf(ofA[common]);
}
/** Fingers count as the hand. */
const handOf = (bone: string): Bone => (isBone(bone) ? bone : (`${bone.startsWith("left") ? "left" : "right"}Hand` as Bone));
export const isFinger = (bone: string): boolean => FINGERS.some((finger) => bone.includes(finger));

function boxOf(name: string, part: Solid["part"], shape: BufferGeometry, world: Matrix4): Solid {
  if (!shape.boundingBox) shape.computeBoundingBox();
  const { min, max } = shape.boundingBox!;
  const points = Array.from({ length: 8 }, (_, i) => new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(world));
  const ways = [1, 2, 4].map((i) => points[i].clone().sub(points[0]).normalize());
  return { name, part, points, faces: ways, edges: ways, bounds: new Box3().setFromPoints(points) };
}
function trianglesOf(name: string, shape: BufferGeometry, world: Matrix4): Solid[] {
  const { attributes: { position }, index } = shape;
  const all = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(world));
  return Array.from({ length: (index?.count ?? position.count) / 3 }, (_, t) => {
    const points = [0, 1, 2].map((i) => all[index?.getX(t * 3 + i) ?? t * 3 + i]);
    const edges = points.map((point, i) => points[(i + 1) % 3].clone().sub(point).normalize());
    return { name, part: null, points, faces: [edges[0].clone().cross(edges[1]).normalize()], edges, bounds: new Box3().setFromPoints(points) };
  });
}

/** How deep two are in each other, or 0. */
function depthOf(a: Solid, b: Solid): number {
  if (!a.bounds.intersectsBox(b.bounds)) return 0;
  let least = Infinity;
  const way = new Vector3();
  const apart = (): boolean => {
    const length = way.length();
    if (length < 1e-6) return false;
    way.divideScalar(length);
    let [lowA, highA, lowB, highB] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const point of a.points) {
      const v = point.dot(way);
      lowA = Math.min(lowA, v);
      highA = Math.max(highA, v);
    }
    for (const point of b.points) {
      const v = point.dot(way);
      lowB = Math.min(lowB, v);
      highB = Math.max(highB, v);
    }
    least = Math.min(least, highA - lowB, highB - lowA);
    return least <= 0;
  };
  for (const face of [...a.faces, ...b.faces]) {
    way.copy(face);
    if (apart()) return 0;
  }
  for (const one of a.edges) {
    for (const other of b.edges) {
      way.crossVectors(one, other);
      if (apart()) return 0;
    }
  }
  return least;
}

/** Everything that is solid in some parts of the stage. What is hidden or can hardly be seen isn't. */
function solidsOf(root: Object3D, called: string): Solid[] {
  const found: Solid[] = [];
  let count = 0;
  root.traverseVisible((thing) => {
    const mesh = thing as Mesh;
    if (!mesh.isMesh || (mesh.material as { opacity: number }).opacity < FAINT) return;
    const { geometry, matrixWorld } = mesh;
    const box = new Box3().setFromObject(mesh, false);
    const middle = box.getCenter(new Vector3());
    const named = mesh.name || mesh.parent?.name;
    const name = `${called} ${++count}${named ? ` "${named}"` : ""} of ${rounded(box.getSize(size), 2).join(" x ")} m at ${JSON.stringify(rounded(middle, 2))}`;
    if (geometry.type === "BoxGeometry") found.push(boxOf(name, null, geometry, matrixWorld));
    else found.push(...trianglesOf(name, geometry, matrixWorld));
  });
  return found;
}

const nameOf = (who: number, bone: string): string => (who === 0 ? bone : `${bone} of partner ${who}`);

/** What of the people goes into something at the moment that the stage shows. Bones that are joined, or that share a third one, always touch and don't count. */
export function touches(stage: Stage, others: ReadonlySet<Other>, least: number): Touch[] {
  const people = stage.people.map((person, who) => blocksOf(person, stage.weapon).map(({ bone, block }) => ({ bone, solid: boxOf(nameOf(who, bone), { who, bone: handOf(bone) }, block.geometry, block.matrixWorld) })));
  const found = new Map<string, Touch>();
  const note = (a: Solid, b: Solid, depth: number, bones: string[], at = a.bounds.clone().intersect(b.bounds).getCenter(new Vector3())): void => {
    // A prop that moves is still the same one.
    const key = `${a.name}|${b.name.replace(/ of [\d.]+ x .*$/, "")}`;
    if (depth >= least && depth > (found.get(key)?.depth ?? 0)) found.set(key, { a: a.name, b: b.name, depth, at, bones });
  };
  people.forEach((one, i) => {
    if (others.has("self")) {
      one.forEach((a, n) => {
        for (const b of one.slice(n + 1)) if (joints(a.solid.part!.bone, b.solid.part!.bone) > 2) note(a.solid, b.solid, depthOf(a.solid, b.solid), [a.solid.name, b.solid.name]);
      });
    }
    if (others.has("partners")) for (const other of people.slice(i + 1)) for (const a of one) for (const b of other) note(a.solid, b.solid, depthOf(a.solid, b.solid), [a.solid.name, b.solid.name]);
    if (others.has("ground")) {
      for (const { solid } of one) {
        const low = solid.points.reduce((lowest, point) => (point.y < lowest.y ? point : lowest));
        if (stage.floor - low.y >= least) found.set(`${solid.name}|ground`, { a: solid.name, b: "ground", depth: stage.floor - low.y, at: low.clone(), bones: [solid.name] });
      }
    }
  });
  const things = others.has("props") ? solidsOf(stage.props.root, "prop") : [];
  for (const thing of things) for (const one of people) for (const { solid } of one) note(solid, thing, depthOf(solid, thing), [solid.name]);
  if (others.has("weapon") && stage.weapon) {
    // Hands hold it.
    const weapon = solidsOf(stage.weapon, "weapon part");
    people.forEach((one, who) => {
      for (const { solid } of one) if (who > 0 || !/Hand|LowerArm/.test(solid.part!.bone)) for (const thing of weapon) note(solid, thing, depthOf(solid, thing), [solid.name]);
    });
  }
  return [...found.values()].sort((a, b) => b.depth - a.depth);
}
