import { AmbientLight, Color, DirectionalLight, GridHelper, Group, Mesh, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, Timer, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { AnimationPart } from "../src";
import { advance, begin, type Choice, grouped, Panel, Props, titled } from "../src/preview";
import { blockBody, SKELETON } from "./body";
import type { Clip } from "../src/view";
import { answerAssistants } from "./assistant";
import { loadCollection } from "./files";
import { IDLE, Mannequin } from "./mannequin";
import { momentsOf } from "./moments";
import { heightOf, surroundingsOf } from "./surroundings";
import { type Controls, type Line, Timeline } from "./timeline";
import { weaponFor, type WeaponName, WEAPONS } from "./weapons";

const COLORS = { lead: 0xb4b4ba, others: [0x86a3bf, 0x9db58a], ground: 0x4b5158, sky: 0x2a2f36 };
/** Longest step in seconds, so that nothing jumps after the page was hidden. */
const LONGEST_STEP = 0.1;

const canvas = document.querySelector("canvas")!;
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

const collection = await loadCollection();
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
let isPlaying = true;
/** Does somebody have a handle of the timeline? */
let isHeld = false;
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
const { actions, reactions } = grouped(collection, (name, part) => [titled(name), () => { WAYS[part].run(name); isPlaying = true; }, () => WAYS[part].chosen() === name]);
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
/** What the line of the body shows: after sitting down comes sitting, but whoever only stands again can still do the last thing once more. */
const bodyOf = (): string => {
  const { name } = lead.playing.body.clip;
  return name === IDLE ? moves : name;
};
const does: Controls = {
  again(part) {
    isPlaying = true;
    if (part === "Body") move(bodyOf());
    else if (part === "Torso") gesture(gestures);
    else strike(hit);
  },
  clear(part) {
    if (part === "Body") move(IDLE);
    else if (part === "Torso") drop();
    else {
      hit = "";
      lead.recover();
    }
    if (!isPlaying) lead.settle();
  },
  seek(part, seconds) {
    if (part === "Body") {
      // Everybody in it begins again, and gets to the same moment.
      const { body } = lead.playing;
      since = (body.clip.name === bodyOf() ? Math.max(0, since - body.seconds) : 0) + seconds;
      begin(collection, moves, lead, others);
      for (const actor of [lead, ...others]) if (actor.root.visible) actor.seekBody(since);
    } else if (part === "Torso") {
      if (lead.playing.torso?.clip.name !== gestures) lead.play(gestures);
      lead.seek("torso", seconds);
    } else {
      if (!lead.playing.hit) lead.play(hit);
      lead.seek("hit", seconds);
    }
  },
  hold: (held) => { isHeld = held; },
  toggle: () => { isPlaying = !isPlaying; },
};
const timeline = new Timeline(does);
document.body.append(menu.build([], []), right, timeline.root);
const moments = new Map<string, readonly number[]>();
/** The line of an animation that was chosen. One that is over has its handle at the end. */
function line(part: string, animation: string, playing: { readonly clip: Clip; readonly seconds: number } | null): Line {
  const clip = collection.clips.get(animation)!;
  const { seconds, repeats } = clip.animation;
  const isSeen = playing?.clip === clip;
  let marks = moments.get(animation);
  if (!marks) moments.set(animation, (marks = momentsOf(clip)));
  return { part, animation, seconds, moments: marks, isSeen, now: !isSeen ? seconds : repeats ? playing.seconds % seconds : Math.min(playing.seconds, seconds), canClear: animation !== IDLE };
}
/** Shows what was chosen in the timeline and in the menus. */
function tell(): void {
  const { body, torso, hit: struck } = lead.playing;
  const lines = [line("Body", bodyOf(), body)];
  if (gestures) lines.push(line("Torso", gestures, torso));
  if (hit) lines.push(line("Hit", hit, struck));
  if (timeline.show(lines, isPlaying)) for (const panel of [menu, happens]) panel.refresh();
}
document.querySelector(".loading")!.remove();
move(IDLE);
answerAssistants({
  show({ body, torso, hit: struck, weapon, time, playing, camera: seen }) {
    if (weapon !== undefined) choose(weapon);
    if (body !== undefined) move(body);
    if (torso !== undefined) torso === "" ? drop() : gesture(torso);
    if (struck !== undefined) struck === "" ? does.clear("Hit") : strike(struck);
    if (time !== undefined) {
      does.seek("Body", time);
      if (gestures) does.seek("Torso", time);
      if (hit) does.seek("Hit", time);
    }
    if (playing !== undefined) isPlaying = playing;
    if (seen) {
      camera.position.set(...seen.position);
      controls.target.set(...seen.target);
      controls.update();
    }
    for (const panel of [menu, happens]) panel.refresh();
  },
  state() {
    const { body, torso, hit: struck } = lead.playing;
    const { seconds, repeats } = body.clip.animation;
    return {
      body: body.clip.name, bodyTime: repeats ? body.seconds % seconds : body.seconds,
      torso: gestures || null, torsoTime: gestures && torso ? torso.seconds : null, hit: hit || null, hitTime: struck?.seconds ?? null,
      weapon: choice, isPlaying, camera: { position: camera.position.toArray(), target: controls.target.toArray(), fov: camera.fov },
    };
  },
});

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
  if (isPlaying && !isHeld) {
    since += seconds;
    for (const actor of [lead, ...others]) if (actor.root.visible) advance(actor, seconds);
  }
  props.update(since);
  tell();
  controls.update();
  renderer.render(scene, camera);
});
