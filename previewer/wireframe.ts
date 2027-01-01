import { type Material, Mesh, type Object3D } from "three";

type Wired = Material & { wireframe: boolean };

/** Draws people and things as the edges of their triangles. */
export class Wireframe {
  isOn = false;
  /** Those that it changed. Some are of things that aren't there any more, but may come back. */
  private readonly changed = new Set<Wired>();

  /** Call it before each picture, because an animation can bring new things at any time. */
  update(things: readonly Object3D[]): void {
    if (!this.isOn) {
      for (const material of this.changed) material.wireframe = false;
      this.changed.clear();
      return;
    }
    for (const thing of things) thing.traverseVisible((part) => {
      // The joints of the skeleton are on a layer of their own.
      if (!(part instanceof Mesh) || !part.layers.isEnabled(0)) return;
      const material = part.material as Wired;
      if (material.wireframe) return;
      material.wireframe = true;
      this.changed.add(material);
    });
  }
}
