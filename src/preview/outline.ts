import { type BufferGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, type Material, Mesh, type Object3D } from "three";

/** How opaque what only stands around is, so that people stand out. */
const OPACITY = 0.9;
/** Degrees between two faces from which on the edge between them has a line. */
const SHARP = 15;
const WHITE = new LineBasicMaterial({ color: 0xffffff });
const faint = new WeakMap<Material, Material>();
const edges = new WeakMap<BufferGeometry, EdgesGeometry>();

/** A copy that everything with the same material shares. What can already be looked through stays as it is. */
function faintOf(material: Material): Material {
  if (material.transparent) return material;
  let copy = faint.get(material);
  // Faces are a little behind their lines.
  if (!copy) faint.set(material, (copy = Object.assign(material.clone(), { transparent: true, opacity: OPACITY, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
  return copy;
}
function edgesOf(shape: BufferGeometry): EdgesGeometry {
  let lines = edges.get(shape);
  if (!lines) edges.set(shape, (lines = new EdgesGeometry(shape, SHARP)));
  return lines;
}

/** Draws a placeholder a little see-through, with white lines along its edges. */
export function outlined<T extends Object3D>(placeholder: T): T {
  const meshes: Mesh[] = [];
  placeholder.traverse((part) => { if (part instanceof Mesh) meshes.push(part); });
  for (const mesh of meshes) {
    mesh.material = faintOf(mesh.material as Material);
    mesh.add(new LineSegments(edgesOf(mesh.geometry as BufferGeometry), WHITE));
  }
  return placeholder;
}
