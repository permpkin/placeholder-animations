// Pictures of animations without a browser: a row for each, with moments from left to right, and with its props, vehicles and partners.
// npm run stills -- <out.png> [--view=side] [--moments=8] [--weapon=rifle|none] [--legs=idle] [--size=150] [--wide=1.8] [--tall=2.2] <animation>...
// Also prints how fast hands, feet and head get at most, which shows jumps, and the lowest point of the body, which shows feet in the ground.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { Box3, BoxGeometry, Group, Mesh, MeshLambertMaterial, OrthographicCamera, Vector3 } from "three";
import { createServer } from "vite";

const ROOT = new URL("../", import.meta.url);
/** Where the camera is, as seen from the body: left, up and ahead. */
const VIEWS = { side: [10, 0, 1], "other-side": [-10, 0, 1], front: [0, 0.6, 10], above: [0.01, 10, 3], left: [7, 4, 7], right: [-7, 4, 7], back: [-7, 4, -7] };
/** Seconds between two updates, and metres per second that look like a jump. */
const STEP = 1 / 60;
const JUMP = 10;
const COLOURS = { lead: 0xb4b4ba, partner: 0x86a3bf, floor: 0x70767d };
const BACKGROUND = 0x5f5f5f;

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
const { blockBody } = await load("previewer/body.ts");
const { Mannequin } = await load("previewer/mannequin.ts");
const { heightOf, surroundingsOf } = await load("previewer/surroundings.ts");
const { weaponFor, WEAPONS } = await load("previewer/weapons.ts");
const { draw, png, sheet } = await load("mcp/draw.ts");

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

const away = new Vector3(...VIEWS[values.view]).normalize();
const camera = new OrthographicCamera(-wide / 2, wide / 2, tall / 2, -tall / 2, 0.1, 200);
const rows = [];
const floor = new BoxGeometry(1, 0.01, 1).translate(0, -0.006, 0);
const grey = new MeshLambertMaterial({ color: COLOURS.floor });

for (const name of names) {
  const row = [];
  rows.push(row);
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
    const middle = lead.root.position.clone().add(new Vector3(0, 0.9, 0));
    camera.position.copy(middle).addScaledVector(away, 100);
    camera.lookAt(middle);
    camera.updateMatrixWorld();
    row.push(draw(cell, camera, Math.round(wide * size), Math.round(tall * size), { background: BACKGROUND }));
  }
  console.log(`${name}: ${animation.seconds} s, fastest ${fastest.end} at ${fastest.now?.toFixed(2)} s with ${fastest.speed.toFixed(1)} m/s${fastest.speed > JUMP ? ", MAYBE A JUMP" : ""}, lowest point ${lowest.toFixed(2)} m`);
}

await writeFile(out, png(sheet(rows)));
await vite.close();
