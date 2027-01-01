import { Bone as Joint, type BufferGeometry, Float32BufferAttribute, Group, type Material, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { BONES, type BodySide, fingerBones, FINGERS, parentOf, PLACES, type Triple } from "../src";

/** Xbot comes from Mixamo, whose terms don't let others hand out the file. So it isn't in this repository, and the page loads it from the examples of Three.js. */
const MODEL = "https://raw.githubusercontent.com/mrdoob/three.js/r188/examples/models/gltf/Xbot.glb";
const PREFIX = "mixamorig";

/** How much smaller it gets across its limbs. Along them, each part gets as long as the animations need it. */
const SCALE = 0.9;
/** Its back: metres above the ground in the model and here. The head sits a little above its joint, so that there is a neck. */
const BACK: readonly (readonly [from: number, to: number])[] = [[0.972, 0.855], [1.439, 1.365], [1.5, 1.43], [1.597, 1.495]];
const SHOULDERS = 1.08;

const SIDES = ["left", "right"] satisfies BodySide[];
const PARENTS = new Map<string, string>([
  ...BONES.flatMap((bone) => { const parent = parentOf(bone); return parent ? [[bone, parent] as const] : []; }),
  ...SIDES.flatMap((side) => FINGERS.flatMap((finger) => fingerBones(side, finger).map((name, i, all) => [name, i === 0 ? `${side}Hand` : all[i - 1]] as const))),
]);
const NAMES = ["hips", ...PARENTS.keys()];

/** The bone here for each one of the model. */
const OURS = new Map<string, string>([
  ["Hips", "hips"], ["Spine", "spine"], ["Spine1", "chest"], ["Spine2", "chest"], ["Neck", "neck"], ["Head", "head"], ["HeadTop_End", "head"], ["LeftEye", "head"], ["RightEye", "head"],
  ...SIDES.flatMap((side) => {
    const Side = side === "left" ? "Left" : "Right";
    return [
      ...([["Shoulder", "Shoulder"], ["Arm", "UpperArm"], ["ForeArm", "LowerArm"], ["Hand", "Hand"], ["UpLeg", "UpperLeg"], ["Leg", "LowerLeg"], ["Foot", "Foot"], ["ToeBase", "Toes"], ["Toe_End", "Toes"]] as const)
        .map(([theirs, ours]) => [Side + theirs, side + ours] as const),
      ...FINGERS.flatMap((finger, i) => {
        const [first, middle, tip] = fingerBones(side, finger);
        return [first, middle, tip, tip].map((name, k) => [`${Side}Hand${["Index", "Middle", "Ring", "Pinky", "Thumb"][i]}${k + 1}`, name] as const);
      }),
    ];
  }),
]);
/** The bone that a limb leads to. */
const LEADS_TO = new Map<string, string>([
  ...[...PARENTS].filter(([name]) => /Arm$|Leg$|Foot$|Toes$|FingerMiddle$|FingerTip$|ThumbMiddle$|ThumbTip$|(left|right)Hand$/.test(name)).map(([name, parent]) => [parent, name] as const),
  ...SIDES.map((side) => [`${side}Hand`, `${side}MiddleFinger`] as const),
]);

type Fit = (at: Vector3, out: Vector3) => Vector3;

/** How far up something of the back gets. */
function risen(y: number): number {
  const next = BACK.findIndex(([from]) => from > y);
  const i = next < 0 ? BACK.length - 1 : Math.max(1, next);
  const [[a, toA], [b, toB]] = [BACK[i - 1], BACK[i]];
  return next === 0 || next < 0 ? (next === 0 ? toA + (y - a) * SCALE : toB + (y - b) * SCALE) : toA + ((y - a) / (b - a)) * (toB - toA);
}

/** Moves the skin around a bone of the model to where that bone is here, and makes the part as long as it is here. */
function fitOf(name: string, theirs: ReadonlyMap<string, Vector3>, sole: number): Fit {
  if (["hips", "spine", "chest", "neck", "head"].includes(name)) {
    const wide = name === "chest" ? SHOULDERS : SCALE;
    return ({ x, y, z }, out) => out.set(x * (name === "spine" ? (SCALE + SHOULDERS) / 2 : wide), risen(y), z * SCALE - 0.004);
  }
  const from = theirs.get(name)!;
  const to = new Vector3(...PLACES[name]);
  const end = LEADS_TO.get(name);
  const isToes = name.endsWith("Toes");
  // The last bones go on like the ones before them.
  const [a, b] = end ? [name, end] : [PARENTS.get(name)!, name];
  const way = theirs.get(b)!.clone().sub(theirs.get(a)!);
  const axis = (["x", "y", "z"] as const).reduce((most, it) => (Math.abs(way[it]) > Math.abs(way[most]) ? it : most));
  const more = new Vector3(...PLACES[b]).sub(new Vector3(...PLACES[a])).addScaledVector(way, -SCALE);
  const isFoot = isToes || name.endsWith("Foot");
  const ankle = `${name.startsWith("left") ? "left" : "right"}Foot`;
  const high = PLACES[ankle][1] / (theirs.get(ankle)!.y - sole);
  return (at, out) => {
    const share = isToes ? 0 : (at[axis] - from[axis]) / way[axis];
    out.copy(at).sub(from).multiplyScalar(SCALE).addScaledVector(more, share).add(to);
    // Soles are flat on the ground.
    if (isFoot) out.y = (at.y - sole) * high;
    return out;
  };
}

/** The shape of Xbot with the sizes that the animations are made for. Every body made of it shares it. */
export class Xbot {
  private constructor(private readonly parts: readonly { readonly geometry: BufferGeometry; readonly material: Material }[]) {}

  static async load(): Promise<Xbot> {
    const { scene } = await new GLTFLoader().loadAsync(MODEL);
    scene.updateMatrixWorld(true);
    const skins: SkinnedMesh[] = [];
    scene.traverse((part) => { if (part instanceof SkinnedMesh) skins.push(part); });
    const theirs = new Map<string, Vector3>();
    for (const bone of skins.flatMap(({ skeleton }) => skeleton.bones)) {
      const ours = oursOf(bone.name);
      // The chest begins at the upper one of its two.
      if (!theirs.has(ours) || bone.name.endsWith("Spine2")) theirs.set(ours, new Vector3().setFromMatrixPosition(bone.matrixWorld));
    }
    const places = skins.map((skin) => Array.from({ length: skin.geometry.attributes.position.count }, (_, i) => skin.getVertexPosition(i, new Vector3()).applyMatrix4(skin.matrixWorld)));
    const sole = places.flat().reduce((least, { y }) => Math.min(least, y), Infinity);
    const fits = new Map(NAMES.map((name) => [name, fitOf(name, theirs, sole)]));
    return new Xbot(skins.map((skin, n) => ({ geometry: fitted(skin, places[n], fits), material: skin.material as Material })));
  }

  /** A body of its own in the T-pose, whose bones can be found by name. `paint` changes a copy of each material. */
  body(paint: (material: Material) => void): Group {
    const bones = new Map(NAMES.map((name) => [name, Object.assign(new Joint(), { name })]));
    for (const [name, bone] of bones) {
      const parent = PARENTS.get(name);
      const [x, y, z]: Triple = PLACES[name];
      bone.position.set(x, y, z);
      if (!parent) continue;
      bone.position.sub(new Vector3(...PLACES[parent]));
      bones.get(parent)!.add(bone);
    }
    const root = new Group().add(bones.get("hips")!);
    root.updateMatrixWorld(true);
    const skeleton = new Skeleton([...bones.values()]);
    for (const { geometry, material } of this.parts) {
      const own = material.clone();
      paint(own);
      const mesh = new SkinnedMesh(geometry, own);
      mesh.castShadow = mesh.receiveShadow = true;
      // Poses take it far from where its shape is.
      mesh.frustumCulled = false;
      root.add(mesh);
      mesh.bind(skeleton);
    }
    return root;
  }
}

function oursOf(name: string): string {
  const ours = OURS.get(name.replace(PREFIX, "").replace(":", ""));
  if (!ours) throw new Error(`Xbot has a bone that isn't known: ${name}`);
  return ours;
}

/** The same shape, with each corner moved by all bones that it belongs to, as much as it belongs to them. */
function fitted({ geometry, skeleton }: SkinnedMesh, places: readonly Vector3[], fits: ReadonlyMap<string, Fit>): BufferGeometry {
  const { skinIndex, skinWeight } = geometry.attributes;
  const names = skeleton.bones.map((bone) => oursOf(bone.name));
  const position = new Float32Array(places.length * 3);
  const indices = new Uint16Array(places.length * 4);
  const moved = new Vector3();
  const sum = new Vector3();
  places.forEach((place, i) => {
    sum.set(0, 0, 0);
    let all = 0;
    for (let k = 0; k < 4; k++) {
      const name = names[skinIndex.getComponent(i, k)];
      const weight = skinWeight.getComponent(i, k);
      indices[i * 4 + k] = NAMES.indexOf(name);
      sum.addScaledVector(fits.get(name)!(place, moved), weight);
      all += weight;
    }
    sum.divideScalar(all).toArray(position, i * 3);
  });
  const shape = geometry.clone();
  shape.setAttribute("position", new Float32BufferAttribute(position, 3));
  shape.setAttribute("skinIndex", new Uint16BufferAttribute(indices, 4));
  return shape;
}
