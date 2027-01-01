import { crc32, deflateSync } from "node:zlib";
import { type BufferGeometry, type Camera, Color, DoubleSide, type LineBasicMaterial, type LineSegments, type Material, Matrix4, type Mesh, type MeshLambertMaterial, type Object3D, type OrthographicCamera, type PerspectiveCamera, Vector3 } from "three";

/** Rows of red, green and blue, from the top left on. */
export interface Picture {
  readonly wide: number;
  readonly high: number;
  readonly pixels: Uint8Array;
}
export interface Look {
  /** Another colour for some meshes, or null for what isn't drawn. */
  readonly paint?: (mesh: Mesh) => Color | null | undefined;
  readonly background?: number;
}

/** Every pixel is the middle of this many across and down. */
const FINER = 2;
/** What can hardly be seen, such as glass and light, isn't drawn, and everything else is solid. The grey things of `outlined` are only a little over this. */
export const FAINT = 0.38;
/** How much nearer lines are than the faces that they lie on. */
const NEARER = 0.004;
const SUN = new Vector3(3, 5, 1).normalize();
/** How light faces are at least, and how much more when they face the sun or the camera. */
const SHADE = { least: 0.4, sun: 0.5, camera: 0.25 };

type Point = readonly [x: number, y: number, z: number];
const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shares = (color: Color): number[] => color.clone().convertLinearToSRGB().toArray().map((share) => share * 255);

/** Draws what a camera sees, without a browser or a graphics card. The world matrices have to be right. */
export function draw(root: Object3D, camera: Camera, wide: number, high: number, { paint, background = 0x2a2f36 }: Look = {}): Picture {
  const [W, H] = [wide * FINER, high * FINER];
  const near = -(camera as PerspectiveCamera | OrthographicCamera).near;
  const isFlat = (camera as OrthographicCamera).isOrthographicCamera === true;
  const project = camera.projectionMatrix.elements;
  const fine = new Uint8ClampedArray(W * H * 3);
  const back = shares(new Color(background));
  for (let i = 0; i < fine.length; i++) fine[i] = back[i % 3];
  const depth = new Float32Array(W * H).fill(Infinity);
  const toView = new Matrix4();
  const corner = new Vector3();
  /** From what the camera sees to the picture. */
  const place = ([x, y, z]: Point): Point => {
    const w = project[3] * x + project[7] * y + project[11] * z + project[15];
    return [
      (((project[0] * x + project[4] * y + project[8] * z + project[12]) / w + 1) / 2) * W,
      ((1 - (project[1] * x + project[5] * y + project[9] * z + project[13]) / w) / 2) * H,
      (project[2] * x + project[6] * y + project[10] * z + project[14]) / w,
    ];
  };
  const pointsOf = (thing: Object3D, shape: BufferGeometry): Point[] => {
    toView.multiplyMatrices(camera.matrixWorldInverse, thing.matrixWorld);
    const { position } = shape.attributes;
    return Array.from({ length: position.count }, (_, i) => corner.fromBufferAttribute(position, i).applyMatrix4(toView).toArray());
  };
  const sun = SUN.clone().transformDirection(camera.matrixWorldInverse);

  function triangle([a, b, c]: readonly Point[], colour: readonly number[], isBothSides: boolean, isInFront: boolean): void {
    const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = [a, b, c].map(place);
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0 || Number.isNaN(area) || (area > 0 && !isBothSides)) return;
    const normal = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize();
    if (area > 0) normal.negate();
    const shade = SHADE.least + SHADE.sun * Math.max(0, normal.dot(sun)) + SHADE.camera * Math.max(0, normal.z);
    const [fromX, toX] = [Math.max(0, Math.floor(Math.min(ax, bx, cx))), Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)))];
    const [fromY, toY] = [Math.max(0, Math.floor(Math.min(ay, by, cy))), Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)))];
    for (let y = fromY; y <= toY; y++) {
      for (let x = fromX; x <= toX; x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        const ofC = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / area;
        const ofB = ((px - ax) * (cy - ay) - (cx - ax) * (py - ay)) / area;
        const ofA = 1 - ofB - ofC;
        if (ofA < 0 || ofB < 0 || ofC < 0) continue;
        const z = ofA * az + ofB * bz + ofC * cz;
        const i = y * W + x;
        if (!isInFront) {
          if (z >= depth[i]) continue;
          depth[i] = z;
        }
        for (let k = 0; k < 3; k++) fine[i * 3 + k] = colour[k] * shade;
      }
    }
  }

  function line(from: Point, to: Point, colour: readonly number[], isInFront: boolean): void {
    if (from[2] > near && to[2] > near) return;
    if (from[2] > near) from = between(from, to, (near - from[2]) / (to[2] - from[2]));
    if (to[2] > near) to = between(to, from, (near - to[2]) / (from[2] - to[2]));
    const nearer = ([x, y, z]: Point): Point => (isFlat ? [x, y, z + NEARER] : [x * (1 - NEARER), y * (1 - NEARER), z * (1 - NEARER)]);
    const [a, b] = [place(nearer(from)), place(nearer(to))];
    // Only the part within the picture, or one that goes past the camera would take forever.
    let [start, end] = [0, 1];
    for (const [v, way, most] of [[a[0], b[0] - a[0], W], [a[1], b[1] - a[1], H]]) {
      if (way === 0) {
        if (v < 0 || v > most) return;
        continue;
      }
      const [one, other] = [-v / way, (most - v) / way];
      start = Math.max(start, Math.min(one, other));
      end = Math.min(end, Math.max(one, other));
    }
    if (start > end) return;
    const steps = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * (end - start)) + 1;
    for (let s = 0; s <= steps; s++) {
      const [x, y, z] = between(a, b, start + ((end - start) * s) / steps);
      for (let n = 0; n < FINER * FINER; n++) {
        const [px, py] = [Math.floor(x) + (n % FINER), Math.floor(y) + Math.floor(n / FINER)];
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        const i = py * W + px;
        if (!isInFront && z >= depth[i]) continue;
        for (let k = 0; k < 3; k++) fine[i * 3 + k] = colour[k];
        if (!isInFront) depth[i] = z;
      }
    }
  }

  const things: Object3D[] = [];
  root.traverseVisible((thing) => {
    const { material } = thing as Mesh;
    if (material && thing.layers.test(camera.layers) && (material as Material).opacity >= FAINT) things.push(thing);
  });
  const isInFront = (thing: Object3D): boolean => !((thing as Mesh).material as Material).depthTest;
  // What is seen through everything comes last, in its own order.
  things.sort((a, b) => Number(isInFront(a)) - Number(isInFront(b)) || a.renderOrder - b.renderOrder);
  for (const thing of things) {
    const shape = (thing as Mesh).geometry;
    const count = shape.index?.count ?? shape.attributes.position.count;
    const at = (i: number): number => shape.index?.getX(i) ?? i;
    if ((thing as Mesh).isMesh) {
      const mesh = thing as Mesh;
      const painted = paint?.(mesh);
      if (painted === null) continue;
      const material = mesh.material as MeshLambertMaterial;
      const colour = shares(painted ?? material.color);
      const points = pointsOf(mesh, shape);
      for (let t = 0; t < count; t += 3) {
        const [a, b, c] = [points[at(t)], points[at(t + 1)], points[at(t + 2)]];
        const seen = [a, b, c].filter((point) => point[2] <= near).length;
        if (seen === 0) continue;
        const isBothSides = material.side === DoubleSide;
        if (seen === 3) {
          triangle([a, b, c], colour, isBothSides, isInFront(mesh));
          continue;
        }
        const cut: Point[] = [];
        [a, b, c].forEach((point, i, all) => {
          const next = all[(i + 1) % 3];
          if (point[2] <= near) cut.push(point);
          if (point[2] <= near !== next[2] <= near) cut.push(between(point, next, (near - point[2]) / (next[2] - point[2])));
        });
        for (let i = 2; i < cut.length; i++) triangle([cut[0], cut[i - 1], cut[i]], colour, isBothSides, isInFront(mesh));
      }
    } else if ((thing as LineSegments).isLineSegments) {
      const colour = shares(((thing as LineSegments).material as LineBasicMaterial).color);
      const points = pointsOf(thing, shape);
      for (let i = 0; i < count; i += 2) line(points[at(i)], points[at(i + 1)], colour, isInFront(thing));
    }
  }

  const pixels = new Uint8Array(wide * high * 3);
  for (let y = 0; y < high; y++) {
    for (let x = 0; x < wide; x++) {
      for (let k = 0; k < 3; k++) {
        let sum = 0;
        for (let n = 0; n < FINER * FINER; n++) sum += fine[((y * FINER + Math.floor(n / FINER)) * W + x * FINER + (n % FINER)) * 3 + k];
        pixels[(y * wide + x) * 3 + k] = sum / (FINER * FINER);
      }
    }
  }
  return { wide, high, pixels };
}

/** Puts pictures of the same size into rows, with a thin line between them. */
export function sheet(rows: readonly (readonly Picture[])[], gap = 2): Picture {
  const [{ wide, high }] = rows[0];
  const columns = Math.max(...rows.map((row) => row.length));
  const [W, H] = [columns * (wide + gap) - gap, rows.length * (high + gap) - gap];
  const pixels = new Uint8Array(W * H * 3).fill(255);
  rows.forEach((row, r) => row.forEach((picture, c) => {
    for (let y = 0; y < high; y++) pixels.set(picture.pixels.subarray(y * wide * 3, (y + 1) * wide * 3), ((r * (high + gap) + y) * W + c * (wide + gap)) * 3);
  }));
  return { wide: W, high: H, pixels };
}

/** A part of a PNG: its length, name, data and checksum. */
function chunk(name: string, data: Buffer): Buffer {
  const [length, sum, body] = [Buffer.alloc(4), Buffer.alloc(4), Buffer.concat([Buffer.from(name, "latin1"), data])];
  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, sum]);
}
export function png({ wide, high, pixels }: Picture): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(wide, 0);
  header.writeUInt32BE(high, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const rows = Buffer.alloc(high * (wide * 3 + 1));
  for (let y = 0; y < high; y++) rows.set(pixels.subarray(y * wide * 3, (y + 1) * wide * 3), y * (wide * 3 + 1) + 1);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}
