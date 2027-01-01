import { AmbientLight, Color, type Object3D, Raycaster, Vector2, DirectionalLight, GridHelper, Group, Mesh, MeshLambertMaterial, PerspectiveCamera, PlaneGeometry, Scene, Timer, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { ARM_INJURIES, type AnimationPart, type ArmInjury, type Bone, BONES, hurtName, LEG_INJURIES, type LegInjury, type Triple } from "../src";
import { begin, type Branch, type Choice, grouped, Panel, Props, titled } from "../src/preview";
import { blockBody, SKELETON } from "./body";
import type { Clip } from "../src/view";
import { answerAssistants } from "./assistant";
import { Files } from "./files";
import { Loading } from "./loading";
import { EMPTY_HANDS, IDLE, Mannequin } from "./mannequin";
import { momentsOf } from "./moments";
import { FALLING, type Kind, loadRapier, Physics } from "./physics";
import type { Rapier } from "../src/physics";
import { heightOf, surroundingsOf } from "./surroundings";
import { type Controls, type Line, Timeline } from "./timeline";
import { toolbar } from "./toolbar";
import { weaponFor, type WeaponName, WEAPONS } from "./weapons";
import { Wireframe } from "./wireframe";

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
const grid = new GridHelper(40, 40, 0x6a717a, 0x5a6068);
const floor = new Group().add(ground, grid);
scene.add(floor, new AmbientLight(0xffffff, 1.3), sun);
const camera = new PerspectiveCamera(40, 1, 0.05, 200);
camera.position.set(3, 2.2, 4.5);
camera.layers.enable(SKELETON);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true;

const collection = new Files();
const loading = new Loading();
/** What everything else needs: how everybody stands, and holds and aims each weapon. */
const BASICS = [IDLE, ...Object.values(WEAPONS).flatMap(({ hold, aim }) => [hold, aim])];
async function start(): Promise<Rapier> {
  const all = collection.missing([...BASICS, ...FALLING]).length + 1;
  let done = 0;
  const stage = (title: string): (() => void) => {
    loading.show(title, done, all);
    return () => loading.show(title, ++done, all);
  };
  await collection.load(collection.missing(BASICS), stage("Basic animations"));
  const tell = stage("Physics");
  const [rapier] = await Promise.all([loadRapier(), collection.load(collection.missing(FALLING), tell)]);
  tell();
  return rapier;
}
const rapier = await start().catch((reason: unknown) => {
  loading.fail("This couldn't be loaded", "Reload the page to try again.");
  throw reason;
});
const lead = new Mannequin(collection.clips, blockBody(COLORS.lead));
const others = COLORS.others.map((color) => new Mannequin(collection.clips, blockBody(color)));
const props = new Props(lead, surroundingsOf(lead.root));
scene.add(lead.root, props.root, ...others.map(({ root }) => root));
const physics = new Physics(rapier, props.root, () => floor.position.y);

/** What is hurt, which chooses variations of animations. */
let hurtArm: ArmInjury | null = null;
let hurtLeg: LegInjury | null = null;
/** Loads what isn't there yet of some animations. */
async function ready(title: string, names: Iterable<string>, hurt: readonly (ArmInjury | LegInjury | null)[] = [hurtArm, hurtLeg]): Promise<void> {
  const missing = collection.missing(names, hurt);
  if (missing.length === 0) return;
  let done = 0;
  const tell = (): void => loading.show(missing.length === 1 ? "1 animation" : `${done} of ${missing.length} animations`, done, missing.length);
  loading.begin(`Loading ${title}`);
  tell();
  await collection.load(missing, () => {
    done++;
    tell();
  });
}
let queue = Promise.resolve();
/** Does what was clicked after everything that was clicked before, because that may still be loading. */
function queued(job: () => Promise<void>): Promise<void> {
  queue = queue.then(job).then(() => loading.end(), (reason: unknown) => {
    console.error(reason);
    loading.fail("This couldn't be loaded", "Click it again to try once more.");
  }).then(() => {
    for (const panel of [menu, happens]) panel.refresh();
  });
  return queue;
}

/** Seconds since the last movement of the body began. */
let since = 0;
/** A weapon that was chosen, none, or the one that the animation is about. */
let choice: WeaponName | "none" | "fitting" = "fitting";
let moves = IDLE;
let gestures = "";
let hit = "";
/** The last thing that the physics did to the one in the middle. */
let variant = "";
let isPlaying = true;
/** Does somebody have a handle of the timeline? */
let isHeld = false;
function arm(): void {
  const fits = weaponFor(gestures) ?? weaponFor(moves);
  const name = choice === "fitting" ? fits : choice === "none" ? null : choice;
  lead.take(name === null ? null : WEAPONS[name]);
}
function move(name: string): void {
  const wasLimp = physics.kindOf(lead) === "ragdoll";
  physics.clear();
  variant = "";
  since = 0;
  moves = name;
  arm();
  begin(collection, name, lead, others);
  props.show(name);
  floor.position.y = -heightOf(name);
  // It let go of everything.
  if (wasLimp && gestures) lead.play(gestures);
}
/** Somebody limp can't do anything before it stands again. */
function stand(): void {
  if (physics.kindOf(lead) === "ragdoll") move(moves);
}
function gesture(name: string): void {
  stand();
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
async function hurt(arm: ArmInjury | null, leg: LegInjury | null): Promise<void> {
  // Anything that was loaded can play again without another look at what it needs.
  await ready("injuries", [...collection.clips.keys(), ...(arm ? [hurtName(EMPTY_HANDS, arm)] : [])], [arm, leg]);
  stand();
  const before = gestures && lead.clipOf(gestures);
  hurtArm = arm;
  hurtLeg = leg;
  timeline.hurt([arm, leg].filter((injury) => injury !== null));
  lead.injure(arm, leg);
  isPlaying = true;
  // Something that ends by itself begins again, or nobody would see what is different.
  if (gestures && lead.clipOf(gestures) !== before) gesture(gestures);
}
function drop(): void {
  gestures = "";
  arm();
  lead.relax();
  props.hold("");
}
function strike(name: string): void {
  stand();
  hit = name;
  lead.play(name);
}
const weapons = (names: readonly WeaponName[]): Choice[] => names.map((name) => [titled(name), () => choose(choice === name ? "fitting" : name), () => choice === name]);
/** What starts an animation, and the line of the timeline that it gets. */
const WAYS: Readonly<Record<AnimationPart, readonly [run: (name: string) => void, line: "Body" | "Torso" | "Hit"]>> = { legs: [move, "Body"], whole: [move, "Body"], torso: [gesture, "Torso"], hit: [strike, "Hit"] };
/** Is an animation going on? One that is over isn't, so that a click plays it again. */
function isActive(name: string, line: "Body" | "Torso" | "Hit"): boolean {
  const { body, torso, hit: struck } = lead.playing;
  if (line === "Body") return body.name === name;
  if (line === "Hit") return struck?.name === name;
  // It waits while the whole body does something.
  return gestures === name && (torso?.name === name || body.clip.animation.part === "whole");
}
const { actions, hits } = grouped(collection, (name, part) => {
  const [run, line] = WAYS[part];
  const toggle = async (): Promise<void> => {
    if (isActive(name, line)) return does.clear(line);
    await ready(titled(name), [name]);
    run(name);
    isPlaying = true;
  };
  return [titled(name), () => void queued(toggle), () => isActive(name, line)];
});
/** What the physics do: how, metres a second to the left, up and ahead, and the bone that they go to, or all of the body. */
const VARIANTS: Readonly<Record<string, Readonly<Record<string, readonly [kind: Kind, push: Triple, bone: Bone | null, animation?: string]>>>> = {
  Ragdoll: {
    "Shot from the front": ["ragdoll", [0, 0, -3], "chest"], "Shot from behind": ["ragdoll", [0, 0, 3], "chest"], "Shot in the head": ["ragdoll", [0, 0, -3], "head"],
    "Shot in the leg": ["ragdoll", [0, 0, -3], "leftLowerLeg"], "Blown away": ["ragdoll", [2, 2.5, -4], null], "Just goes limp": ["ragdoll", [0, 0, 0], null],
  },
  "Fall and get up": {
    "Knocked backwards": ["fall", [0, 0, -3], "chest"], "Knocked forwards": ["fall", [0, 0, 3], "chest"], "Knocked to the left": ["fall", [3, 0, 0], "chest"], "Knocked to the right": ["fall", [-3, 0, 0], "chest"], "Thrown by a blast": ["fall", [1, 2.5, -4], null],
  },
  "Hit by a vehicle": Object.fromEntries((["front", "behind", "left", "right"] as const).map((side) => [`Hit by a car, ${side}`, ["toss", [0, 0, 0], null, `car-hit-${side}`]])),
  Flinch: {
    "Flinch, chest": ["flinch", [0, 0, -3], "chest"], "Flinch, back": ["flinch", [0, 0, 3], "chest"], "Flinch, head": ["flinch", [0, 0, -3], "head"], "Flinch, left arm": ["flinch", [0, 0, -4], "leftUpperArm"], "Flinch, right arm": ["flinch", [0, 0, -4], "rightUpperArm"],
  },
};
const KINDS = Object.assign({}, ...Object.values(VARIANTS)) as (typeof VARIANTS)[string];
const physical = (title: string): Branch => ({
  title,
  choices: Object.keys(VARIANTS[title]).map((name): Choice => [name, () => void queued(async () => (variant === name ? does.clear("Physics") : happen(name))), () => variant === name]),
});
/** Puts what the physics do to somebody who isn't limp after it beside the animations of the same. */
function withPhysics(reactions: readonly Branch[]): Branch[] {
  const others = Object.keys(VARIANTS).filter((title) => title !== "Ragdoll").map(physical);
  const joined = reactions.map((branch) => ({ ...branch, choices: [...(branch.choices ?? []), ...others.filter(({ title }) => title === branch.title).flatMap(({ choices = [] }) => choices)] }));
  return [...joined, ...others.filter(({ title }) => !reactions.some((branch) => branch.title === title))];
}
const menu = new Panel("Filter", "/");
menu.add({
  title: "Attachments",
  choices: [["The one that fits", () => choose("fitting"), () => choice === "fitting"], ["No weapon", () => choose("none"), () => choice === "none"]],
  branches: [{ title: "Guns", choices: weapons(["pistol", "rifle", "machine-gun"]) }, { title: "Blades and clubs", choices: weapons(["knife", "hatchet", "bat"]) }],
}, ...actions.map((branch) => (branch.title === "Reactions" ? { ...branch, branches: withPhysics(branch.branches ?? []) } : branch)));
async function happen(name: string): Promise<void> {
  const [kind, [left, up, ahead], bone, animation] = KINDS[name];
  if (animation) await ready(name, [animation]);
  const before = physics.kindOf(lead);
  if (animation) move(animation);
  else if (before && (before !== "flinch" || kind !== "flinch")) move(moves);
  // Whoever fell is at once as the animation begins, so that nobody falls from how they lie there.
  if (before && before !== "flinch") for (const actor of [lead, ...others]) actor.settle();
  isPlaying = true;
  variant = name;
  const { y } = lead.root.rotation;
  const [sin, cos] = [Math.sin(y), Math.cos(y)];
  physics.push(lead, kind, [left * cos + ahead * sin, up, ahead * cos - left * sin], bone);
}
/** Metres a second that each tool gives to where the body was clicked, and what comes of it. */
const PUSHES = { "Nudge, stays standing": ["flinch", 3], "Push over": ["fall", 3.5], "Shove hard, goes limp": ["ragdoll", 6] } as const satisfies Record<string, readonly [Kind, number]>;
type Push = keyof typeof PUSHES;
let tool: Push | null = null;
function use(name: Push | null): void {
  tool = name;
  canvas.classList.toggle("pushes", tool !== null);
}
const happens = new Panel("Filter these");
happens.title("Physics");
happens.add({ ...physical("Ragdoll"), isOpen: true });
happens.title("Tools");
happens.add({ title: "Push", isOpen: true, choices: (Object.keys(PUSHES) as Push[]).map((name): Choice => [name, () => use(tool === name ? null : name), () => tool === name]) });
happens.title("Hits");
happens.add(...hits);
happens.title("Injuries");
happens.add(
  { title: "Arm", choices: [null, ...ARM_INJURIES].map((injury): Choice => [injury ? titled(injury) : "No arm hurt", () => void queued(() => hurt(hurtArm === injury ? null : injury, hurtLeg)), () => hurtArm === injury]) },
  { title: "Leg", choices: [null, ...LEG_INJURIES].map((injury): Choice => [injury ? titled(injury) : "No leg hurt", () => void queued(() => hurt(hurtArm, hurtLeg === injury ? null : injury)), () => hurtLeg === injury]) },
);
const right = happens.build([], []);
right.classList.add("right");
/** Clicks that don't turn the view push whoever is under them, away from the camera. */
const STILL = 5;
/** Share of a push that goes up or down. */
const LEVEL = 0.3;
const ray = new Raycaster();
const pointer = new Vector2();
const pressed = new Vector2();
const boneOf = (part: Object3D | null): Bone | null => (part === null ? null : (BONES as readonly string[]).includes(part.name) ? (part.name as Bone) : boneOf(part.parent));
function pushAt(x: number, y: number): void {
  if (!tool) return;
  const { left, top, width, height } = canvas.getBoundingClientRect();
  ray.setFromCamera(pointer.set(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2), camera);
  const people = [lead, ...others].filter(({ root }) => root.visible);
  const [first] = people.flatMap((who) => ray.intersectObject(who.root).map((met) => ({ who, met, bone: boneOf(met.object) }))).filter(({ bone }) => bone !== null).sort((a, b) => a.met.distance - b.met.distance);
  if (!first) return;
  const name = tool;
  const [kind, speed] = PUSHES[name];
  const way = ray.ray.direction.clone();
  way.y *= LEVEL;
  way.normalize().multiplyScalar(speed);
  isPlaying = true;
  if (first.who === lead) variant = name;
  physics.push(first.who, kind, way.toArray(), first.bone, first.met.point);
}
canvas.addEventListener("pointerdown", ({ clientX, clientY }) => pressed.set(clientX, clientY));
canvas.addEventListener("pointerup", ({ clientX, clientY, button }) => {
  if (button === 0 && pressed.distanceTo(pointer.set(clientX, clientY)) < STILL) pushAt(clientX, clientY);
});
/** What the line of the body shows: after sitting down comes sitting, but whoever only stands again can still do the last thing once more. */
const bodyOf = (): string => {
  const { name } = lead.playing.body;
  return name === IDLE ? moves : name;
};
const does: Controls = {
  again(part) {
    isPlaying = true;
    if (part === "Body") move(bodyOf());
    else if (part === "Torso") gesture(gestures);
    else if (part === "Hit") strike(hit);
    else if (variant in KINDS) void queued(() => happen(variant));
  },
  clear(part) {
    if (part === "Body") move(IDLE);
    else if (part === "Torso") drop();
    else if (part === "Physics") move(moves);
    else {
      hit = "";
      lead.recover();
    }
    if (!isPlaying) lead.settle();
  },
  seek(part, seconds) {
    // Nobody can go back in time in the physics.
    if (physics.isOn) move(moves);
    if (part === "Body") {
      // Everybody in it begins again, and gets to the same moment.
      const { body } = lead.playing;
      since = (body.name === bodyOf() ? Math.max(0, since - body.seconds) : 0) + seconds;
      begin(collection, moves, lead, others);
      for (const actor of [lead, ...others]) if (actor.root.visible) actor.seekBody(since);
    } else if (part === "Torso") {
      if (lead.playing.torso?.name !== gestures) lead.play(gestures);
      lead.seek("torso", seconds);
    } else {
      if (!lead.playing.hit) lead.play(hit);
      lead.seek("hit", seconds);
    }
  },
  hold: (held) => { isHeld = held; },
  toggle: () => { isPlaying = !isPlaying; },
  heal: (injury) => void queued(() => hurt(hurtArm === injury ? null : hurtArm, hurtLeg === injury ? null : hurtLeg)),
};
const timeline = new Timeline(does);
const wireframe = new Wireframe();
const view = toolbar([
  { title: "Skeleton", isOn: true, set: (isOn) => camera.layers[isOn ? "enable" : "disable"](SKELETON) },
  { title: "Floor", isOn: true, set: (isOn) => { ground.visible = isOn; } },
  { title: "Grid", isOn: true, set: (isOn) => { grid.visible = isOn; } },
  { title: "Wireframe", isOn: false, set: (isOn) => { wireframe.isOn = isOn; } },
]);
document.body.append(menu.build([], []), right, view, timeline.root);
const moments = new Map<string, readonly number[]>();
/** The line of an animation that was chosen. One that is over has its handle at the end. */
function line(part: string, animation: string, playing: { readonly name: string; readonly clip: Clip; readonly seconds: number } | null): Line {
  const isSeen = playing?.name === animation;
  const clip = isSeen ? playing.clip : lead.clipOf(animation);
  const { seconds, repeats } = clip.animation;
  let marks = moments.get(clip.name);
  if (!marks) moments.set(clip.name, (marks = momentsOf(clip)));
  return { part, animation: clip.name, seconds, moments: marks, isSeen, now: !isSeen ? seconds : repeats ? playing.seconds % seconds : Math.min(playing.seconds, seconds), canClear: animation !== IDLE };
}
/** What the menus were last marked for. */
let told = "";
/** Shows what was chosen in the timeline and in the menus. */
function tell(): void {
  const { body, torso, hit: struck } = lead.playing;
  const lines = [line("Body", bodyOf(), body)];
  if (gestures) lines.push(line("Torso", gestures, torso));
  if (hit) lines.push(line("Hit", hit, struck));
  if (physics.kindOf(lead)) lines.push({ part: "Physics", animation: variant, seconds: null, moments: [], isSeen: true, now: physics.secondsOf(lead), canClear: true });
  else variant = "";
  timeline.show(lines, isPlaying);
  const now = lines.map(({ part, animation, isSeen }) => `${part} ${animation} ${isSeen}`).join();
  if (now === told) return;
  told = now;
  for (const panel of [menu, happens]) panel.refresh();
}
loading.end();
move(IDLE);
answerAssistants({
  show: ({ body, torso, hit: struck, weapon, time, playing, camera: seen }) => queued(async () => {
    await ready("animations", [body, torso, struck].flatMap((name) => name || []));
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
  }),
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
    physics.update([lead, ...others].filter(({ root }) => root.visible), seconds);
  }
  props.update(since);
  tell();
  controls.update();
  wireframe.update([props.root, ...[lead, ...others].map(({ root }) => root), ...physics.dropped]);
  renderer.render(scene, camera);
});
