// Writes animations/: npm run make, or npm run make -- <animation>... for only some of them
// The files in source/ say where hips, feet, hands and gun are at a few moments of each movement. Arms and legs follow from that, on the bones of one soldier.
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { isMainThread, Worker, workerData } from "node:worker_threads";
import { Euler, MathUtils, Quaternion } from "three";
import { BONES, isUpper } from "../src/skeleton.ts";
import "../source/basics.mjs";
import "../source/injuries.mjs";
import "../source/hits.mjs";
import "../source/cover.mjs";
import "../source/doors.mjs";
import "../source/enemies.mjs";
import "../source/vehicles.mjs";
import "../source/turrets.mjs";
import "../source/windows-of-cars.mjs";
import "../source/ladders.mjs";
import "../source/camp.mjs";
import "../source/signals.mjs";
import "../source/bodies.mjs";
import "../source/fear.mjs";
import "../source/spotting.mjs";
import "../source/rushes.mjs";
import "../source/stairs.mjs";
import "../source/escalators.mjs";
import "../source/fists.mjs";
import "../source/melee.mjs";
import "../source/knives.mjs";
import "../source/items.mjs";
import "../source/talk.mjs";
import "../source/corpses.mjs";
import "../source/habits.mjs";
import "../source/seats.mjs";
import "../source/guns.mjs";
import "../source/waking.mjs";
import "../source/cuffs.mjs";
import "../source/arrests.mjs";
import "../source/thefts.mjs";
import "../source/surrenders.mjs";
import "../source/drinks.mjs";
import "../source/chairs.mjs";
import "../source/civilians.mjs";
import "../source/wounds.mjs";
import "../source/bikes.mjs";
import "../source/bike-falls.mjs";
import "../source/errands.mjs";
import "../source/shoulder.mjs";
import "../source/body-loads.mjs";
import "../source/outcries.mjs";
import "../source/engines.mjs";
import "../source/finds.mjs";
import "../source/windows.mjs";
import "../source/gliding.mjs";
import "../source/tosses.mjs";
import "../source/taunts.mjs";
import "../source/ledges.mjs";
import "../source/taser.mjs";
import "../source/hiding.mjs";
import "../source/torch.mjs";
import "../source/moods.mjs";
import "../source/passing.mjs";
import "../source/shuffles.mjs";
import "../source/drunk.mjs";
import "../source/serving.mjs";
import "../source/balls.mjs";
import "../source/crates.mjs";
import "../source/skating.mjs";
import "../source/helicopter.mjs";
import "../source/horses.mjs";
import "../source/cycling.mjs";
import "../source/meals.mjs";
import "../source/desk.mjs";
import "../source/drone.mjs";
import "../source/relief.mjs";
import "../source/insects.mjs";
import "../source/television.mjs";
import "../source/kitchen.mjs";
import "../source/shopping.mjs";
import "../source/dancing.mjs";
import "../source/car-boot.mjs";
import "../source/traffic.mjs";
import "../source/handling.mjs";
import "../source/medics.mjs";
import "../source/blasts.mjs";
import "../source/doubt.mjs";
import "../source/squads.mjs";
import "../source/recon.mjs";
import "../source/charges.mjs";
import "../source/lamps.mjs";
import "../source/crossing.mjs";
import "../source/barracks.mjs";
import "../source/checkpoint.mjs";
import "../source/on-vehicles.mjs";
import "../source/drills.mjs";
import "../source/company.mjs";
import { cleared } from "../source/clearing.mjs";
import { animations, solve } from "../source/rig.mjs";

const OUT = new URL("../animations/", import.meta.url);
/** Poses a second, as turns between them are even. */
const RATE = 20;
/** Turns are rounded to one part in this many of a degree. */
const DIGITS = 10;
/** The same for each number of a hand: whole degrees of the fingers, and hundredths for the thumb. */
const HAND_DIGITS = [1, 1, 1, 1, 100, 1];

const { radToDeg } = MathUtils;
const euler = new Euler();
const round = (v, by) => Math.round(v * by) / by + 0;
/** One pose is enough when all of them are the same. */
const once = (poses) => (poses.every((pose) => pose.join() === poses[0].join()) ? [poses[0]] : poses);

/** Bones that an animation says something about. The others stay as they are. */
const isMoved = (part, bone, poses) => part === "whole" || part === "legs" || (isUpper(bone) && (part === "torso" ? !["spine", "chest", "neck", "head"].includes(bone) : false)) || poses.some((pose) => pose.some((v) => v !== 0));

async function write(name) {
  const { poseAt, ...facts } = animations[name];
  const { part, seconds, repeats } = facts;
  const count = Math.max(2, Math.round(seconds * RATE));
  // One that repeats leaves out its last pose, because that is the first again.
  const times = Array.from({ length: repeats ? count : count + 1 }, (_, i) => (i / count) * seconds);
  const hips = [];
  const hands = { left: [], right: [] };
  const turns = Object.fromEntries(BONES.map((bone) => [bone, []]));
  const poses = times.map((time) => {
    const pose = { place: [0, 0, 0], ...poseAt(time) };
    const { turns: solved, hands: held } = solve(pose);
    hips.push(pose.place.map((v) => round(v, 1000)));
    for (const side of ["left", "right"]) hands[side].push(held[side].map((v, i) => round(v, HAND_DIGITS[i])));
    const isInWorld = (thing) => thing?.in === "world";
    return { place: pose.place, turns: Object.fromEntries(BONES.map((bone) => [bone, solved[bone] ?? new Quaternion()])), inWorld: [isInWorld(pose.leftHand), isInWorld(pose.gun ?? pose.rightHand)] };
  });
  // A hit only adds to what the body does already.
  for (const solved of part === "hit" ? poses.map((pose) => pose.turns) : cleared(poses, { repeats, step: seconds / count, speed: [facts.travel[0], facts.travel[2], facts.travel[1]].map((v) => v / seconds) })) {
    for (const bone of BONES) {
      const { x, y, z } = euler.setFromQuaternion(solved[bone], "XYZ");
      turns[bone].push([x, y, z].map((v) => round(radToDeg(v), DIGITS)));
    }
  }
  const lines = BONES.filter((bone) => isMoved(part, bone, turns[bone])).map((bone) => `    "${bone}": ${JSON.stringify(once(turns[bone]))}`);
  const head = Object.entries({ ...facts, hips: once(hips), hands: part === "hit" ? null : { left: once(hands.left), right: once(hands.right) } }).map(([key, value]) => `  "${key}": ${JSON.stringify(value)},\n`);
  await writeFile(new URL(`${name}.json`, OUT), `{\n${head.join("")}  "turns": {\n${lines.join(",\n")}\n  }\n}\n`);
}

const names = Object.keys(animations);
const wanted = process.argv.slice(2);
if (isMainThread && wanted.length > 0) {
  const unknown = wanted.filter((name) => !animations[name]);
  if (unknown.length > 0) throw new Error(`There is no animation called ${unknown.join(", ")}`);
  for (const name of wanted) await write(name);
  await writeFile(new URL("animations.json", OUT), `[\n${names.map((name) => `  "${name}"`).join(",\n")}\n]\n`);
} else if (isMainThread) {
  await mkdir(OUT, { recursive: true });
  for (const name of await readdir(OUT)) await rm(new URL(name, OUT));
  // Getting limbs out of each other takes long, so several threads share the animations, and leave half of the computer to others.
  const count = Math.max(1, Math.floor(availableParallelism() / 2));
  await Promise.all(Array.from({ length: count }, (_, first) => new Promise((resolve, reject) => {
    new Worker(new URL(import.meta.url), { workerData: { first, count } }).on("error", reject).on("exit", resolve);
  })));
  await writeFile(new URL("animations.json", OUT), `[\n${names.map((name) => `  "${name}"`).join(",\n")}\n]\n`);
  console.log(`${names.length} animations`);
} else for (let i = workerData.first; i < names.length; i += workerData.count) await write(names[i]);
