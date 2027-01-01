import { type BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, type Material, Mesh, MeshLambertMaterial, type Object3D, Quaternion, Shape, TorusGeometry, Vector3 } from "three";
import type { Triple } from "../src";

/** What the plain grey models are made of. All of them are in metres, with +x to the left, +y up and +z ahead. */
export const GREY = new MeshLambertMaterial({ color: 0x9a9da1 });
export const DARK = new MeshLambertMaterial({ color: 0x54585d });
/** For what would hide somebody inside. */
export const CLEAR = new MeshLambertMaterial({ color: 0x9a9da1, transparent: true, opacity: 0.35, depthWrite: false, side: DoubleSide });

const SIDES = 14;
const a = new Vector3();

function part(geometry: BufferGeometry, material: Material): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = material !== CLEAR;
  mesh.receiveShadow = true;
  return mesh;
}

/** A round bar from one place to another. It may get thinner. */
export function rod(from: Triple, to: Triple, radius: number, material: Material = GREY, end = radius): Mesh {
  const way = new Vector3(...to).sub(a.set(...from));
  const mesh = part(new CylinderGeometry(end, radius, way.length(), SIDES), material);
  mesh.position.set(...from).addScaledVector(way, 0.5);
  mesh.quaternion.copy(new Quaternion().setFromUnitVectors(a.set(0, 1, 0), way.normalize()));
  return mesh;
}
/** An outline from the side, ahead and up, from one place on the left-right axis to another. */
export function cut(outline: readonly (readonly [ahead: number, up: number])[], from: number, to: number, material: Material = GREY): Mesh {
  const shape = new Shape();
  outline.forEach(([ahead, up], i) => (i === 0 ? shape.moveTo(ahead, up) : shape.lineTo(ahead, up)));
  const geometry = new ExtrudeGeometry(shape, { depth: to - from, bevelEnabled: false });
  return part(geometry.rotateY(-Math.PI / 2).translate(to, 0, 0), material);
}
/** A block between its lowest corner on the right at the back and the opposite one. */
export const block = ([x, y, z]: Triple, [toX, toY, toZ]: Triple, material: Material = GREY): Mesh => cut([[z, y], [toZ, y], [toZ, toY], [z, toY]], x, toX, material);
/** A wheel across the vehicle. */
export const wheel = (at: Triple, radius: number, wide: number): Group => group(
  rod([at[0] - wide / 2, at[1], at[2]], [at[0] + wide / 2, at[1], at[2]], radius, DARK),
  rod([at[0] - wide / 2 - 0.01, at[1], at[2]], [at[0] + wide / 2 + 0.01, at[1], at[2]], radius * 0.55, GREY),
);
/** A ring around the line that looks back and up from it, by some degrees from lying flat. */
export function ring(at: Triple, radius: number, thick: number, degrees: number, material: Material = DARK): Mesh {
  const mesh = part(new TorusGeometry(radius, thick, 6, 20).rotateX(Math.PI / 2 - degrees * (Math.PI / 180)), material);
  mesh.position.set(...at);
  return mesh;
}
export const group = (...parts: readonly Object3D[]): Group => new Group().add(...parts);
/** The same on both sides. */
export const both = (of: (m: 1 | -1) => Object3D): Group => group(of(1), of(-1));
/** A part that turns around `at`, in which everything else is given from the middle of the vehicle. */
export function hinged(name: string, at: Triple, ...parts: readonly Object3D[]): Group {
  const inner = group(...parts);
  inner.position.set(-at[0], -at[1], -at[2]);
  const outer = group(inner);
  outer.name = name;
  outer.position.set(...at);
  return outer;
}
