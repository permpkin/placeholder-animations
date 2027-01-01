// Pictures of animations without a browser: a row for each, with moments from left to right, and with its props, vehicles and partners.
// npm run stills -- <out.png> [--view=side] [--moments=8] [--weapon=rifle|none] [--legs=idle] [--size=150] [--wide=1.8] [--tall=2.2] <animation>...
// Also prints how fast hands, feet and head get at most, which shows jumps, and the lowest point of the body, which shows feet in the ground.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { crc32, deflateSync } from "node:zlib";
import { BoxGeometry, Box3, DoubleSide, Group, Layers, Mesh, MeshLambertMaterial, OrthographicCamera, Scene, Vector3 } from "three";
import { createServer } from "vite";

const ROOT = new URL("../", import.meta.url);
/** Where the camera is, as seen from the body: left, up and ahead. */
const VIEWS = { side: [10, 0, 1], "other-side": [-10, 0, 1], front: [0, 0.6, 10], above: [0.01, 10, 3], left: [7, 4, 7], right: [-7, 4, 7], back: [-7, 4, -7] };
/** Seconds between two updates, and metres per second that look like a jump. */
const STEP = 1 / 60;
const JUMP = 10;
const COLOURS = { lead: 0xb4b4ba, partner: 0x86a3bf, floor: 0x70767d };

const { values, positionals: [out, ...names] } = parseArgs({
  allowPositionals: true,
  options: Object.fromEntries(Object.entries({ view: "side", moments: "8", weapon: "", legs: "idle", size: "150", wide: "1.8", tall: "2.2" }).map(([name, value]) => [name, { type: "string", default: value }])),
});
if (!out?.endsWith(".png") || names.length === 0 || !VIEWS[values.view]) throw new Error(`Give a .png file and some animations. Views: ${Object.keys(VIEWS).join(", ")}`);
const [moments, size, wide, tall] = [values.moments, values.size, values.wide, values.tall].map(Number);

const vite = await createServer({ root: ROOT.pathname, configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
const load = (path) => vite.ssrLoadModule(`/${path}`);
const { parseAnimation } = await load("src/index.ts");
const { Clip } = await load("src/view/index.ts");
const { advance, Props } = await load("src/preview/index.ts");
const { blockBody, SKELETON } = await load("previewer/body.ts");
const { Mannequin } = await load("previewer/mannequin.ts");
const { heightOf, surroundingsOf } = await load("previewer/surroundings.ts");
const { weaponFor, WEAPONS } = await load("previewer/weapons.ts");

const folder = new URL("animations/", ROOT);
const files = (await readdir(folder)).filter((file) => file.endsWith(".json") && file !== "animations.json");
const clips = new Map(await Promise.all(files.map(async (file) => {
  const name = file.slice(0, -".json".length);
  return [name, new Clip(name, parseAnimation(JSON.parse(await readFile(new URL(file, folder), "utf8"))))];
})));
const unknown = [...names, values.legs].filter((name) => !clips.has(name));
if (unknown.length > 0) throw new Error(`There is no animation called ${unknown.join(", ")}`);
const isWeapon = (name) => Object.hasOwn(WEAPONS, name);
if (values.weapon && values.weapon !== "none" && !isWeapon(values.weapon)) throw new Error(`Weapons: none, ${Object.keys(WEAPONS).join(", ")}`);

const scene = new Scene();
const away = new Vector3(...VIEWS[values.view]).normalize();
const right = new Vector3(0, 1, 0).cross(away).normalize();
const up = away.clone().cross(right);
const floor = new BoxGeometry(1, 0.01, 1).translate(0, -0.006, 0);
const grey = new MeshLambertMaterial({ color: COLOURS.floor });
const point = new Vector3();

for (const [row, name] of names.entries()) {
  const { animation } = clips.get(name);
  const weapon = values.weapon || weaponFor(name) || "none";
  let [fastest, lowest] = [{ speed: 0 }, Infinity];
  for (let i = 0; i < moments; i++) {
    // What repeats is shown in its second round, when nothing of the pose before is left.
    const time = animation.repeats ? animation.seconds * (1 + i / moments) : (animation.seconds * i) / (moments - 1);
    const lead = new Mannequin(clips, blockBody(COLOURS.lead));
    if (weapon !== "none") lead.take({ ...WEAPONS[weapon], model: WEAPONS[weapon].model.clone() });
    lead.play(values.legs);
    lead.update(1);
    lead.play(name);
    const props = new Props(lead, surroundingsOf(lead.root));
    if (animation.part === "torso") {
      props.show(values.legs);
      props.hold(name);
    } else props.show(name);
    await props.ready;
    const ground = new Mesh(floor, grey);
    ground.position.y = -heightOf(name);
    const cell = new Group().add(lead.root, props.root, ground);
    const partners = animation.partners.map((partner) => {
      const other = new Mannequin(clips, blockBody(COLOURS.partner));
      other.root.position.set(partner.at[0], 0, partner.at[1]);
      other.root.rotation.y = partner.turn * (Math.PI / 180);
      other.play(partner.animation);
      other.update(STEP);
      cell.add(other.root);
      return other;
    });
    const ends = ["rightHand", "leftHand", "rightFoot", "leftFoot", "head"].map((bone) => lead.root.getObjectByName(bone));
    const places = () => {
      lead.root.updateMatrixWorld(true);
      return ends.map((end) => new Vector3().setFromMatrixPosition(end.matrixWorld));
    };
    let before = places();
    for (let now = STEP; now <= time; now += STEP) {
      for (const each of [lead, ...partners]) advance(each, STEP);
      if (i < moments - 1) continue;
      const after = places();
      after.forEach((place, k) => {
        const speed = place.distanceTo(before[k]) / STEP;
        if (speed > fastest.speed) fastest = { speed, end: ends[k].name, now };
      });
      before = after;
    }
    props.update(animation.repeats ? time % animation.seconds : time);
    cell.updateMatrixWorld(true);
    for (const end of ends) for (const block of end.children) if (block.isMesh && block.layers.isEnabled(0)) lowest = Math.min(lowest, new Box3().setFromObject(block, true).min.y);
    // The picture follows whoever travels.
    cell.position.copy(right).multiplyScalar((i - (moments - 1) / 2) * wide).addScaledVector(up, ((names.length - 1) / 2 - row) * tall).sub(lead.root.position);
    scene.add(cell);
  }
  console.log(`${name}: ${animation.seconds} s, fastest ${fastest.end} at ${fastest.now?.toFixed(2)} s with ${fastest.speed.toFixed(1)} m/s${fastest.speed > JUMP ? ", MAYBE A JUMP" : ""}, lowest point ${lowest.toFixed(2)} m`);
}

// -- Drawing ------------------------------------------------------------------

const [W, H] = [Math.round(moments * wide * size), Math.round(names.length * tall * size)];
const camera = new OrthographicCamera(-W / 2 / size, W / 2 / size, H / 2 / size, -H / 2 / size, 0.1, 200);
const middle = new Vector3(0, 0.9, 0);
camera.position.copy(middle).addScaledVector(away, 100);
camera.lookAt(middle);
camera.updateMatrixWorld();
scene.updateMatrixWorld(true);
const light = new Vector3(3, 5, 1).normalize();
const pixels = Buffer.alloc(W * H * 3, 95);
const depth = new Float32Array(W * H).fill(Infinity);
const skeleton = new Layers();
skeleton.set(SKELETON);

/** What is around is drawn solid, except for what can hardly be seen anyway. Vehicles are larger than the picture of one moment, so each is cut off at its edges. */
scene.children.forEach((cell, n) => cell.traverseVisible((mesh) => {
  if (!mesh.isMesh || mesh.layers.test(skeleton) || mesh.material.opacity < 0.5) return;
  const [column, row] = [n % moments, Math.floor(n / moments)];
  const [fromX, toX, fromY, toY] = [(column * W) / moments, ((column + 1) * W) / moments - 2, (row * H) / names.length, ((row + 1) * H) / names.length - 2].map(Math.round);
  const { attributes: { position }, index } = mesh.geometry;
  const points = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld));
  const seen = points.map((corner) => point.copy(corner).project(camera).toArray()).map(([x, y, z]) => [((x + 1) / 2) * W, ((1 - y) / 2) * H, z]);
  const colour = mesh.material.color.clone().convertLinearToSRGB().toArray().map((share) => share * 255);
  const count = index?.count ?? position.count;
  for (let t = 0; t < count; t += 3) {
    const [a, b, c] = [t, t + 1, t + 2].map((i) => index?.getX(i) ?? i);
    const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = [seen[a], seen[b], seen[c]];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0 || (area > 0 && mesh.material.side !== DoubleSide)) continue;
    const shade = 0.55 + 0.6 * Math.max(0, points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a])).normalize().dot(light));
    for (let y = Math.max(fromY, Math.floor(Math.min(ay, by, cy))); y <= Math.min(toY, Math.max(ay, by, cy)); y++) {
      for (let x = Math.max(fromX, Math.floor(Math.min(ax, bx, cx))); x <= Math.min(toX, Math.max(ax, bx, cx)); x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        const ofC = ((bx - ax) * (py - ay) - (px - ax) * (by - ay)) / area;
        const ofA = ((cx - bx) * (py - by) - (px - bx) * (cy - by)) / area;
        const ofB = 1 - ofA - ofC;
        const z = ofA * az + ofB * bz + ofC * cz;
        const i = y * W + x;
        if (ofA < 0 || ofB < 0 || ofC < 0 || z >= depth[i]) continue;
        depth[i] = z;
        colour.forEach((v, k) => { pixels[i * 3 + k] = Math.min(255, v * shade); });
      }
    }
  }
}));

/** A part of a PNG: its length, name, data and checksum. */
function chunk(name, data) {
  const [length, sum, body] = [Buffer.alloc(4), Buffer.alloc(4), Buffer.concat([Buffer.from(name, "latin1"), data])];
  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, sum]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(W, 0);
header.writeUInt32BE(H, 4);
header.set([8, 2, 0, 0, 0], 8);
const rows = Array.from({ length: H }, (_, y) => Buffer.concat([Buffer.alloc(1), pixels.subarray(y * W * 3, (y + 1) * W * 3)]));
await writeFile(out, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", header), chunk("IDAT", deflateSync(Buffer.concat(rows))), chunk("IEND", Buffer.alloc(0))]));
await vite.close();
