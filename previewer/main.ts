import { AmbientLight, Color, DirectionalLight, GridHelper, Group, Mesh, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, Timer, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { AnimationPart } from "../src";
import { advance, begin, type Choice, grouped, Panel, Props, titled } from "../src/preview";
import { blockBody, SKELETON } from "./body";
import { Collection } from "./collection";
import { Mannequin } from "./mannequin";
import { type Chosen, Playing } from "./playing";
import { heightOf, surroundingsOf } from "./surroundings";
import { weaponFor, type WeaponName, WEAPONS } from "./weapons";

const COLORS = { lead: 0xb4b4ba, others: [0x86a3bf, 0x9db58a], ground: 0x4b5158, sky: 0x2a2f36 };
/** Longest step in seconds, so that nothing jumps after the page was hidden. */
const LONGEST_STEP = 0.1;
const IDLE = "idle";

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
camera.layers.enable(SKELETON);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true;

const collection = await Collection.load();
const lead = new Mannequin(collection.clips, blockBody(COLORS.lead));
const others = COLORS.others.map((color) => new Mannequin(collection.clips, blockBody(color)));
const props = new Props(lead, surroundingsOf(lead.root));
scene.add(lead.root, props.root, ...others.map(({ root }) => root));

/** Seconds since the last movement of the body began. */
let since = 0;
/** A weapon that was chosen, none, or the one that the animation is about. */
let choice: WeaponName | "none" | "fitting" = "fitting";
let moves = IDLE;
let gestures = "";
let hit = "";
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
const isShown = { skeleton: true };
function drop(): void {
  gestures = "";
  arm();
  lead.relax();
  props.hold("");
}
function strike(name: string): void {
  hit = name;
  lead.play(name);
}
const weapons = (names: readonly WeaponName[]): Choice[] => names.map((name) => [titled(name), () => choose(name), () => choice === name]);
const WAYS: Readonly<Record<AnimationPart, { readonly run: (name: string) => void; readonly chosen: () => string }>> = {
  legs: { run: move, chosen: () => moves }, whole: { run: move, chosen: () => moves }, torso: { run: gesture, chosen: () => gestures }, hit: { run: strike, chosen: () => hit },
};
const { actions, reactions } = grouped(collection, (name, part) => [titled(name), () => WAYS[part].run(name), () => WAYS[part].chosen() === name]);
const menu = new Panel("Filter", "/");
menu.add({
  title: "Attachments",
  choices: [["The one that fits", () => choose("fitting"), () => choice === "fitting"], ["No weapon", () => choose("none"), () => choice === "none"]],
  branches: [{ title: "Guns", choices: weapons(["pistol", "rifle", "machine-gun"]) }, { title: "Blades and clubs", choices: weapons(["knife", "hatchet", "bat"]) }],
}, ...actions, { title: "View", choices: [["Skeleton", () => { isShown.skeleton = !isShown.skeleton; camera.layers[isShown.skeleton ? "enable" : "disable"](SKELETON); }, () => isShown.skeleton]] });
const happens = new Panel("Filter reactions");
happens.add(...reactions);
const heading = document.createElement("h2");
heading.textContent = "Reactions";
const right = happens.build([heading], []);
right.classList.add("right");
const playing = new Playing();
document.body.append(menu.build([], []), right, playing.root);
/** Shows what was chosen in the menus and above the view. */
function tell(): void {
  const { body, torso, hit: struck } = lead.playing;
  // After sitting down comes sitting, but whoever only stands again can still do the last thing once more.
  const does = body === IDLE ? moves : body;
  const chosen: Chosen[] = [{ part: "Body", animation: does, isSeen: body === does, again: () => move(does), clear: does === IDLE ? undefined : () => move(IDLE) }];
  if (gestures) chosen.push({ part: "Torso", animation: gestures, isSeen: torso === gestures, again: () => gesture(gestures), clear: drop });
  if (hit) chosen.push({ part: "Hit", animation: hit, isSeen: struck === hit, again: () => strike(hit), clear: () => { hit = ""; lead.recover(); } });
  if (playing.show(chosen)) for (const panel of [menu, happens]) panel.refresh();
}
help.textContent = "Drag to look around, right-drag to shift, scroll to zoom.";
move(IDLE);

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
  tell();
  controls.update();
  renderer.render(scene, camera);
});
