// Is what is in animations/ now the same as what was committed? For after npm run make: npm run compare
// Sines differ in their last digit from one kind of processor to another, and getting limbs out of each other makes more of that. So poses may be a little different, and everything else may not.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { Euler, MathUtils, Quaternion } from "three";

/** Degrees that a bone may be turned differently. */
const MOST_TURN = 5;
/** Metres that the hips may be elsewhere, and the same for the numbers of a hand: one step of how they are rounded. */
const MOST = { hips: 0.0011, hands: 1 };

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 2 ** 28 });
const turnOf = (turn) => new Quaternion().setFromEuler(new Euler(...turn.map(MathUtils.degToRad), "XYZ"));
/** One pose stands for all of them when they are the same. */
const poseAt = (poses, i) => poses[poses.length === 1 ? 0 : i];

function isClose(a, b, most) {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= most;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && isClose(a[key], b[key], most));
}
/** What is different, in words, or null. */
function difference(before, now) {
  const { turns: turnsBefore, hips: hipsBefore, hands: handsBefore, ...factsBefore } = before;
  const { turns, hips, hands, ...facts } = now;
  if (!isClose(factsBefore, facts, 0)) return "something other than its poses";
  if (!isClose(hipsBefore, hips, MOST.hips)) return "the place of the hips";
  if (!isClose(handsBefore, hands, MOST.hands)) return "the fingers";
  if (Object.keys(turnsBefore).join() !== Object.keys(turns).join()) return "which bones it moves";
  for (const [bone, poses] of Object.entries(turns)) {
    const count = Math.max(poses.length, turnsBefore[bone].length);
    if ([poses, turnsBefore[bone]].some(({ length }) => length !== 1 && length !== count)) return `how many poses ${bone} has`;
    for (let i = 0; i < count; i++) {
      const degrees = MathUtils.radToDeg(turnOf(poseAt(poses, i)).angleTo(turnOf(poseAt(turnsBefore[bone], i))));
      if (degrees > MOST_TURN) return `${bone} in pose ${i}, by ${degrees.toFixed(1)} degrees`;
    }
  }
  return null;
}

const problems = [];
const changes = git("status", "--porcelain", "--untracked-files=all", "--", "animations").split("\n").filter(Boolean).map((line) => ({ kind: line.slice(0, 2), file: line.slice(3) }));
for (const { kind, file } of changes) {
  if (kind === "??") problems.push(`${file}: source/ makes it, but it wasn't committed`);
  else if (kind.includes("D")) problems.push(`${file}: nothing in source/ makes it`);
  else {
    const [before, now] = [git("show", `HEAD:./${file}`), await readFile(file, "utf8")].map((text) => JSON.parse(text));
    const what = difference(before, now);
    if (what) problems.push(`${file}: source/ makes it differently: ${what}`);
  }
}
if (problems.length > 0) {
  console.error(`animations/ isn't what source/ makes. Run npm run make, and commit what it writes for the animations that you changed.\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`animations/ is what source/ makes. ${changes.length} are different by a hair, as on any other kind of computer.`);
