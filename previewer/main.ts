import { AmbientLight, Color, DirectionalLight, GridHelper, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Timer, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { advance, begin, offered, Panel, Props, titled } from "../src/preview";
import { Collection } from "./collection";
import { Mannequin } from "./mannequin";
import { heightOf, surroundingsOf } from "./surroundings";
import { weaponFor, type WeaponName, WEAPONS } from "./weapons";
import { Xbot } from "./xbot";

const COLORS = { others: [0x6fa8dc, 0x9ccc65], ground: 0x4b5158, sky: 0x2a2f36 };
/** Longest step in seconds, so that nothing jumps after the page was hidden. */
const LONGEST_STEP = 0.1;

const canvas = document.querySelector("canvas")!;
const help = document.querySelector<HTMLElement>(".help")!;
const renderer = new WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
const scene = new Scene();
scene.background = new Color(COLORS.sky);
const ground = new Mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2).translate(0, -0.005, 0), new MeshLambertMaterial({ color: COLORS.ground }));
ground.receiveShadow = true;
const sun = new DirectionalLight(0xffffff, 2.6);
sun.position.set(4, 8, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
const floor = new Group().add(ground, new GridHelper(40, 40, 0x6a717a, 0x5a6068));
scene.add(floor, new AmbientLight(0xffffff, 1.3), sun);
const camera = new PerspectiveCamera(40, 1, 0.05, 200);
camera.position.set(3, 2.2, 4.5);
const controls = new OrbitControls(camera, canvas);
controls.target.set(-0.5, 0.95, 0);
controls.enableDamping = true;

const [collection, xbot] = await Promise.all([Collection.load(), Xbot.load()]).catch((error: unknown) => {
  help.textContent = "The animations or the model of the body couldn't be loaded. The model comes from the internet.";
  throw error;
});
const lead = new Mannequin(collection.clips, xbot.body(() => {}));
const others = COLORS.others.map((color) => new Mannequin(collection.clips, xbot.body((material) => { if (material instanceof MeshStandardMaterial) material.color.set(color); })));
const props = new Props(lead, surroundingsOf(lead.root));
scene.add(lead.root, props.root, ...others.map(({ root }) => root));

/** Seconds since the last movement of the body began. */
let since = 0;
/** A weapon that was chosen, none, or the one that the animation is about. */
let choice: WeaponName | "none" | "fitting" = "fitting";
let moves = "idle";
let gestures = "";
function arm(): void {
  const fits = weaponFor(gestures) ?? weaponFor(moves);
  const name = choice === "fitting" ? fits : choice === "none" ? null : choice;
  lead.take(name === null ? null : WEAPONS[name]);
}
function move(name: string): void {
  since = 0;
  moves = name;
  arm();
  begin(collection, name, lead, others);
  props.show(name);
  floor.position.y = -heightOf(name);
}
function gesture(name: string): void {
  gestures = name;
  arm();
  lead.play(name);
  // A launcher is in the hands for as long as it is used.
  if (collection.repeats(name) || name.endsWith("-launcher")) props.hold(name);
}
function choose(weapon: typeof choice): void {
  choice = weapon;
  arm();
  // What the legs do may need another use of the arms with it.
  move(moves);
}
const panel = new Panel();
panel.group("Weapon", true, [["The one that fits", () => choose("fitting")], ["No weapon", () => choose("none")], ...(Object.keys(WEAPONS) as WeaponName[]).map((name) => [titled(name), () => choose(name)] as const)]);
const all = offered(collection);
const choices = (names: readonly string[], run: (name: string) => void) => names.map((name) => [titled(name), () => run(name)] as const);
panel.group("Legs, with any of the torso", true, choices(all("legs"), move));
panel.group("Whole body", true, choices(all("whole"), move));
panel.group("Torso", false, [["Nothing", () => { gestures = ""; arm(); lead.relax(); props.hold(""); }], ...choices(all("torso"), gesture)]);
panel.group("Hits", false, choices(all("hit"), (name) => lead.play(name)));
document.body.append(panel.build([], []));
help.textContent = "Drag to look around, right-drag to shift, scroll to zoom.";
move("idle");

const timer = new Timer();
timer.connect(document);
renderer.setAnimationLoop((time) => {
  timer.update(time);
  const seconds = Math.min(timer.getDelta(), LONGEST_STEP);
  const { clientWidth: wide, clientHeight: high } = canvas;
  if (canvas.width !== Math.floor(wide * renderer.getPixelRatio()) || canvas.height !== Math.floor(high * renderer.getPixelRatio())) {
    renderer.setSize(wide, high, false);
    camera.aspect = wide / high;
    camera.updateProjectionMatrix();
  }
  since += seconds;
  for (const actor of [lead, ...others]) if (actor.root.visible) advance(actor, seconds);
  props.update(since);
  controls.update();
  renderer.render(scene, camera);
});
