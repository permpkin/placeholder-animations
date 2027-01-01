import { createMcpHandler, type McpHttpHandler, McpServer } from "@modelcontextprotocol/server";
import { Color, GridHelper, Group, LineBasicMaterial, LineSegments, BufferGeometry, Mesh, MeshLambertMaterial, type Object3D, PlaneGeometry, Quaternion, Vector3 } from "three";
import { z } from "zod";
import { BONES, isForInjury, parentOf, PARTS, PLACES } from "../src";
import type { Clip } from "../src/view";
import { SKELETON } from "../previewer/body";
import { momentsOf } from "../previewer/moments";
import { weaponFor } from "../previewer/weapons";
import { camera, type CameraWish, cameraFor } from "./camera";
import { isFinger, type Other, OTHERS, type Touch, touches } from "./collisions";
import { draw, type Picture, png, sheet } from "./draw";
import { headings, library, sourceOf } from "./library";
import type { AskPage } from "./plugin";
import { blocksOf, bone, FINGER_BONES, numbersOf, rounded, SCENE, spot, Stage, TIMES, who } from "./stage";

const INSTRUCTIONS = `Looks at animations of people: poses, places of bones, collisions and pictures, at any moment and from any side. Nothing here writes files. Animations are made by code in source/, which \`npm run make\` turns into animations/. Everything reads the files as they are now.

Metres, seconds and degrees. +x is to the left of the body, +y up and +z ahead. Every scene begins with the person at [0, 0, 0], looking along +z. Each bone has its own axes, which are the same as these in the T-pose: a hand points along +x (left) or -x (right), and the head looks along +z.

Most tools take what plays (\`body\`, \`torso\`, \`hit\`), the moments (\`times\`, \`key_moments\`, or \`from\`, \`to\` and \`count\`) and \`adjust\`, which turns or moves bones after the animation has. So a change can be seen and measured before the code is written: render_stills with \`adjust\` and \`before_too\`, then put the numbers into source/.

A usual way: list_animations, check_animation for what is wrong and when, render_stills close to that bone at that moment, sample_bones or measure for numbers.`;

/** Values that one answer can have. */
const MOST_VALUES = 6000;
const MOST_PICTURES = 36;
const MOST_PIXELS = 6_000_000;
/** What check_animation reports: metres a second of a jump and of a foot that slides, metres above the ground at which a foot stands, and seconds that it has to slide. */
const LIMITS = { jump: 10, slide: 0.4, stands: 0.012, slides: 0.08 };
const RED = new Color(0xe0483e);

const said = (value: unknown) => ({ content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value) }] });
const round = (v: number, digits = 3): number => Number(v.toFixed(digits));
const keysOf = (clips: ReadonlyMap<string, Clip>) => (name: string): readonly number[] => momentsOf(clips.get(name)!).map((time) => round(time));
const looksOnly = { annotations: { readOnlyHint: true, openWorldHint: false } };

/** Goes through moments close to each other, so that nothing between them is missed. */
function steps(from: number, to: number, step: number): number[] {
  const count = Math.max(1, Math.ceil((to - from) / step - 1e-6));
  if (count > 1200) throw new Error(`These are ${count} moments, and 1200 is the most. Use a larger \`step\`, or a part with \`from\` and \`to\``);
  return Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
}

function ground(stage: Stage): Group {
  const grid = new GridHelper(20, 40);
  // Or the floor would hide parts of it from the side.
  grid.position.y = 0.004;
  grid.material = new LineBasicMaterial({ color: 0x6a717a });
  const floor = new Group().add(new Mesh(new PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new MeshLambertMaterial({ color: 0x4b5158 })), grid);
  floor.position.y = stage.floor - 0.005;
  return floor;
}

/** Collisions of some moments, as the times from and to which each lasts. */
function lasting(moments: readonly (readonly [number, readonly Touch[]])[]): object[] {
  interface Lasting { a: string; b: string; from: number; to: number; deepest: number; deepestAt: number; place: number[] }
  const open = new Map<string, Lasting>();
  const all: Lasting[] = [];
  for (const [time, now] of moments) {
    const seen = new Set<string>();
    for (const { a, b, depth, at } of now) {
      const key = `${a}|${b.replace(/ of [\d.]+ x .*$/, "")}`;
      seen.add(key);
      let it = open.get(key);
      if (!it) {
        it = { a, b, from: round(time), to: round(time), deepest: 0, deepestAt: 0, place: [] };
        open.set(key, it);
        all.push(it);
      }
      it.to = round(time);
      if (depth > it.deepest) Object.assign(it, { deepest: round(depth), deepestAt: round(time), place: rounded(at), b });
    }
    for (const key of open.keys()) if (!seen.has(key)) open.delete(key);
  }
  return all.sort((a, b) => b.deepest - a.deepest);
}

function animationServer(ask: AskPage): McpServer {
  const server = new McpServer({ name: "placeholder-animations", version: "0.1.0" }, { instructions: INSTRUCTIONS });

  server.registerTool("list_animations", {
    description: "Finds animations by words in their name or in their heading in the menu, such as \"car door\" or \"reactions hits\". Gives name, part, seconds, whether it repeats, and the heading.",
    inputSchema: z.object({
      query: z.string().default("").describe("Words that all have to be in the name or heading"),
      part: z.enum(PARTS).optional(),
      repeats: z.boolean().optional(),
      injuries: z.boolean().default(false).describe("Also the variations for somebody who is hurt"),
      limit: z.number().int().min(1).max(1200).default(100),
    }),
    ...looksOnly,
  }, async ({ query, part, repeats, injuries, limit }) => {
    const all = await library();
    const above = headings(all);
    const words = query.toLowerCase().split(/[\s-]+/).filter(Boolean);
    const found = [...all.clips].filter(([name, { animation }]) => {
      const text = `${name} ${above.get(name) ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word)) && (part === undefined || animation.part === part) && (repeats === undefined || animation.repeats === repeats) && (injuries || !isForInjury(name));
    });
    const lines = found.slice(0, limit).map(([name, { animation }]) => `${name} | ${animation.part} | ${round(animation.seconds, 2)} s${animation.repeats ? ", repeats" : ""} | ${above.get(name) ?? (isForInjury(name) ? "for an injury" : "only for a partner")}`);
    return said(lines.length === 0 ? "Nothing like that" : `${found.length} found${found.length > limit ? `, the first ${limit}` : ""}\n${lines.join("\n")}`);
  });

  server.registerTool("read_animation", {
    description: "Everything about one animation but its poses: seconds, what follows, partners, travel, who has the gun when, key moments, how far each bone turns, the lines of source/ that make it, and which others lead to it. With `raw` also the numbers of some bones as they are in the file.",
    inputSchema: z.object({ animation: z.string(), raw: z.array(z.union([z.enum(BONES as [string, ...string[]]), z.enum(["hips-place", "hands"])])).optional().describe("Bones whose poses to give. `hips-place` is how far the hips are from where they rest, and `hands` the six numbers of each hand") }),
    ...looksOnly,
  }, async ({ animation: name, raw = [] }) => {
    const all = await library();
    const clip = all.clips.get(name);
    if (!clip) throw new Error(`There is no animation called "${name}"`);
    const { hips, hands, turns, ...rest } = clip.animation;
    const range = (poses: readonly (readonly number[])[], digits: number) => [0, 1, 2].map((i) => [round(Math.min(...poses.map((pose) => pose[i])), digits), round(Math.max(...poses.map((pose) => pose[i])), digits)]);
    return said({
      name, ...rest,
      heading: headings(all).get(name) ?? null, weapon: weaponFor(name), keyMoments: keysOf(all.clips)(name), source: await sourceOf(name),
      poses: Math.max(hips.length, ...Object.values(turns).map((poses) => poses.length)),
      hipsFromTo: range(hips, 3), degreesFromTo: Object.fromEntries(Object.entries(turns).map(([bone, poses]) => [bone, range(poses, 1)])),
      cameFrom: [...all.clips].filter(([, { animation }]) => animation.next === name).map(([other]) => other),
      partnerIn: [...all.clips].filter(([, { animation }]) => animation.partners.some((partner) => partner.animation === name)).map(([other]) => other),
      injuries: [...all.clips.keys()].filter((other) => other.startsWith(`${name}-`) && isForInjury(other)),
      ...(raw.length > 0 && { raw: Object.fromEntries(raw.map((bone) => [bone, bone === "hips-place" ? hips : bone === "hands" ? hands : (turns[bone as keyof typeof turns] ?? "not moved")])) }),
    });
  });

  server.registerTool("read_skeleton", {
    description: "All bones with their parents, where their joints are in the T-pose, and the size of the block of the body that hangs on each.",
    inputSchema: z.object({ fingers: z.boolean().default(false) }),
    ...looksOnly,
  }, async ({ fingers }) => {
    const stage = await Stage.of(await library(), z.object(SCENE).parse({}));
    const blocks = new Map(blocksOf(stage.people[0], null).map(({ bone, block }) => [bone, block.scale]));
    return said([...BONES, ...(fingers ? FINGER_BONES : [])].map((bone) => ({ bone, parent: isFinger(bone) ? stage.boneOf(bone).parent!.name : parentOf(bone as (typeof BONES)[number]), joint: PLACES[bone], block: blocks.has(bone) ? rounded(blocks.get(bone)!) : null })));
  });

  server.registerTool("sample_bones", {
    description: "Where bones are and how they are turned at some moments of what plays. Places are in the world unless `relative_to` says otherwise.",
    inputSchema: z.object({
      ...SCENE, ...TIMES,
      bones: z.array(bone).min(1).default([...BONES]).describe("Without it, all but the fingers"),
      who,
      give: z.array(z.enum(["place", "turn", "world_turn", "quaternion", "direction", "speed"])).min(1).default(["place", "turn"]).describe("`turn`: the three numbers as in the files. `world_turn`: the same from the world. `quaternion`: x, y, z and w from the parent. `direction`: where the +z axis of the bone points. `speed`: metres a second, with how the body travels"),
      relative_to: bone.optional().describe("Gives places along the axes of this bone, from its joint"),
    }),
    ...looksOnly,
  }, async ({ bones, who, give, relative_to, ...wish }) => {
    const all = await library();
    const stage = await Stage.of(all, wish);
    const moments = stage.momentsOf(wish, 8, keysOf(all.clips));
    if (moments.length * bones.length * give.length > MOST_VALUES) throw new Error(`That is too much for one answer. Ask for fewer bones or moments: up to ${Math.floor(MOST_VALUES / bones.length / give.length)} moments with these bones`);
    const wanted = new Set(give);
    const q = new Quaternion();
    const SHORT = 1 / 240;
    return said({
      seconds: round(stage.seconds), repeats: stage.repeats,
      samples: moments.map((time) => {
        const speeds = new Map<string, number>();
        if (wanted.has("speed")) {
          const since = Math.max(0, time - SHORT);
          const places = [since, since + 2 * SHORT].map((at) => (stage.show(at), bones.map((bone) => stage.placeOf({ bone, who, offset: [0, 0, 0] }).add(travelled(stage, who, at)))));
          bones.forEach((bone, i) => speeds.set(bone, round(places[1][i].distanceTo(places[0][i]) / (2 * SHORT), 2)));
        }
        stage.show(time);
        const person = stage.person(who);
        return {
          time, standsAt: rounded(person.root.position), ...(stage.isAdjusted && { adjusted: stage.adjusted() }),
          bones: Object.fromEntries(bones.map((name) => {
            const bone = stage.boneOf(name, who);
            const place = new Vector3().setFromMatrixPosition(bone.matrixWorld);
            if (relative_to) stage.boneOf(relative_to, who).worldToLocal(place);
            return [name, {
              ...(wanted.has("place") && { place: rounded(place) }),
              ...(wanted.has("turn") && { turn: rounded(numbersOf(bone.quaternion), 1) }),
              ...(wanted.has("world_turn") && { world_turn: rounded(numbersOf(bone.getWorldQuaternion(q)), 1) }),
              ...(wanted.has("quaternion") && { quaternion: rounded(bone.quaternion.toArray(), 4) }),
              ...(wanted.has("direction") && { direction: rounded(new Vector3(0, 0, 1).transformDirection(bone.matrixWorld)) }),
              ...(wanted.has("speed") && { speed: speeds.get(name) }),
            }];
          })),
        };
      }),
    });
  });

  server.registerTool("measure", {
    description: "The distance between two bones or places over time, or the angle at a joint, with the least and the most and when. Tells whether a hand reaches a handle, or how far a knee is bent.",
    inputSchema: z.object({
      ...SCENE, ...TIMES,
      a: spot, b: spot,
      joint: spot.optional().describe("Measures the degrees between `a` and `b` as seen from here, instead of their distance. 180 is a straight limb"),
    }),
    ...looksOnly,
  }, async ({ a, b, joint, ...wish }) => {
    const all = await library();
    const stage = await Stage.of(all, wish);
    const values = stage.momentsOf(wish, 30, keysOf(all.clips)).map((time) => {
      stage.show(time);
      const [from, to] = [stage.placeOf(a), stage.placeOf(b)];
      const middle = joint === undefined ? null : stage.placeOf(joint);
      return [time, middle ? round(from.sub(middle).angleTo(to.sub(middle)) * (180 / Math.PI), 1) : round(from.distanceTo(to))] as const;
    });
    const by = [...values].sort((one, other) => one[1] - other[1]);
    return said({ unit: joint === undefined ? "metres" : "degrees", least: { value: by[0][1], time: by[0][0] }, most: { value: by[by.length - 1][1], time: by[by.length - 1][0] }, values });
  });

  const into = z.array(z.enum(OTHERS)).min(1).default([...OTHERS]).describe("What to look for. `self` leaves out bones that are joined or share a third one, and `weapon` the hands that hold it");
  const min_depth = z.number().min(0).default(0.015).describe("Metres that two have to be in each other. What only touches, such as somebody on a seat, is often at 0.01 to 0.02");

  server.registerTool("find_collisions", {
    description: "When and how deep blocks of the bodies go into each other, into partners, props, vehicles, the weapon or the ground. Gives each pair with the seconds from and to which it lasts, the deepest moment and where that is. Draw it with render_stills and `show_collisions`.",
    inputSchema: z.object({
      ...SCENE, into, min_depth,
      from: z.number().min(0).default(0), to: z.number().min(0).optional().describe("Without it, the end"),
      step: z.number().min(0.005).max(1).default(1 / 30).describe("Seconds between two looks"),
      bones: z.array(bone).optional().describe("Only collisions of these"),
      fingers: z.boolean().default(true).describe("Without them, only the palms"),
    }),
    ...looksOnly,
  }, async ({ into, min_depth, from, to, step, bones, fingers, ...wish }) => {
    const stage = await Stage.of(await library(), wish);
    const nameOnly = (it: string): string => it.split(" ")[0];
    const found = steps(from, Math.max(from, to ?? stage.seconds), step).map((time) => {
      stage.show(time);
      return [time, touches(stage, new Set<Other>(into), min_depth).filter((touch) => (fingers || !touch.bones.some((it) => isFinger(nameOnly(it)))) && (!bones || touch.bones.some((it) => bones.includes(nameOnly(it)))))] as const;
    });
    const all = lasting(found);
    return said({ moments: found.length, collisions: all.slice(0, 80), ...(all.length > 80 && { leftOut: all.length - 80 }) });
  });

  server.registerTool("check_animation", {
    description: "Looks for usual faults: jumps, feet that slide while they stand, parts under the ground, limbs in each other, a round whose end doesn't fit its beginning, and an end that is far from what follows. Each with the moment. Not everything that it finds is wrong.",
    inputSchema: z.object({ ...SCENE }),
    ...looksOnly,
  }, async (wish) => {
    const all = await library();
    const stage = await Stage.of(all, wish);
    const moments = steps(0, stage.seconds, 1 / 60);
    const step = stage.seconds / (moments.length - 1);
    const ends = ["head", "leftHand", "rightHand", "leftFoot", "rightFoot", "leftToes", "rightToes"];
    const feet = blocksOf(stage.people[0], null).filter(({ bone }) => /Foot|Toes/.test(bone));
    const fastest: Record<string, { speed: number; time: number }> = {};
    const jumps: object[] = [];
    const slides: { bone: string; from: number; to: number; metres: number }[] = [];
    const sliding = new Map<string, { bone: string; from: number; to: number; metres: number }>();
    let lowest = { metres: Infinity, time: 0, bone: "" };
    let before: Vector3[] | null = null;
    let corners: Vector3[] | null = null;
    const cornersOf = (block: Mesh): Vector3[] => [0, 1, 2, 3].map((i) => new Vector3(i & 1 ? 0.5 : -0.5, 0, i & 2 ? 0.5 : -0.5)).flatMap((corner) => [-0.5, 0.5].map((y) => corner.clone().setY(y).applyMatrix4(block.matrixWorld)));
    const inside: (readonly [number, readonly Touch[]])[] = [];
    moments.forEach((time, n) => {
      // The very end of a round is its beginning again.
      stage.show(stage.repeats && n === moments.length - 1 ? time - 1e-4 : time);
      const gone = travelled(stage, 0, time);
      const places = ends.map((bone) => stage.placeOf(bone).add(gone));
      places.forEach((place, i) => {
        const speed = before ? place.distanceTo(before[i]) / step : 0;
        if (speed > (fastest[ends[i]]?.speed ?? 0)) fastest[ends[i]] = { speed: round(speed, 1), time: round(time) };
        if (speed > LIMITS.jump) jumps.push({ bone: ends[i], time: round(time), speed: round(speed, 1) });
      });
      before = places;
      const soles = feet.map(({ block }) => cornersOf(block).reduce((low, corner) => (corner.y < low.y ? corner : low)).add(gone));
      const now = feet.flatMap(({ block }) => cornersOf(block).map((corner) => corner.add(gone)));
      feet.forEach(({ bone }, i) => {
        // The same corner is compared, or a foot that rolls would seem to slide.
        const mine = now.slice(i * 8, i * 8 + 8);
        const past = corners?.slice(i * 8, i * 8 + 8);
        const standing = mine.map((corner, k) => (past && corner.y - stage.floor < LIMITS.stands && past[k].y - stage.floor < LIMITS.stands ? Math.hypot(corner.x - past[k].x, corner.z - past[k].z) : Infinity));
        const metres = Math.min(...standing);
        const it = sliding.get(bone);
        if (Number.isFinite(metres) && metres / step > LIMITS.slide) {
          if (it) Object.assign(it, { to: round(time), metres: it.metres + metres });
          else sliding.set(bone, { bone, from: round(time - step), to: round(time), metres });
        } else if (it) {
          sliding.delete(bone);
          if (it.to - it.from >= LIMITS.slides) slides.push({ ...it, metres: round(it.metres) });
        }
        if (soles[i].y - stage.floor < lowest.metres) lowest = { metres: round(soles[i].y - stage.floor), time: round(time), bone };
      });
      corners = now;
      if (n % 2 === 0) inside.push([time, touches(stage, new Set<Other>(["self", "ground"]), 0.02)]);
    });
    for (const it of sliding.values()) if (it.to - it.from >= LIMITS.slides) slides.push({ ...it, metres: round(it.metres) });
    const turnsAt = (time: number): Quaternion[] => (stage.show(time), BONES.map((bone) => stage.boneOf(bone).quaternion.clone()));
    const apart = (one: readonly Quaternion[], other: readonly Quaternion[]) => {
      const [bone, degrees] = BONES.map((name, i) => [name, one[i].angleTo(other[i]) * (180 / Math.PI)] as const).sort((a, b) => b[1] - a[1])[0];
      return { bone, degrees: round(degrees, 1) };
    };
    const { animation } = all.clips.get(wish.body ?? "idle")!;
    const last = turnsAt(stage.seconds - 1e-4);
    const seam = stage.repeats ? { endToBeginning: apart(last, turnsAt(0)), usualStep: apart(turnsAt(stage.seconds / 2), turnsAt(stage.seconds / 2 + step)) } : null;
    let follows: object | null = null;
    if (animation.next !== null) {
      const next = await Stage.of(all, { ...wish, body: animation.next, torso: undefined, hit: undefined, adjust: [] });
      next.show(0);
      follows = { next: animation.next, farthest: apart(last, BONES.map((bone) => next.boneOf(bone).quaternion.clone())), blendSeconds: all.clips.get(animation.next)!.animation.blend };
    }
    return said({ seconds: round(stage.seconds), repeats: stage.repeats, jumps: jumps.slice(0, 20), feetThatSlide: slides, lowestOfFeet: lowest, inEachOther: lasting(inside).slice(0, 25), seam, follows, fastest, note: "Speeds are in metres a second. Props, partners and the weapon are left to find_collisions" });
  });

  server.registerTool("render_stills", {
    description: `Pictures of any moments from any cameras, drawn without a browser. Each row of the sheet is a camera and each column a moment. A camera can go around a bone, sit on one and look along it or at another one, or stand anywhere. For a closer look at a bone: cameras: [{focus: "rightHand", distance: 0.6, view: "front"}]. What the eyes see: [{position: {bone: "head", offset: [0, 0.1, 0.12]}, fov: 80}]. At most ${MOST_PICTURES} pictures.`,
    inputSchema: z.object({
      ...SCENE, ...TIMES,
      cameras: z.array(camera).min(1).max(8).default([camera.parse({})]),
      wide: z.number().int().min(32).max(1600).default(360).describe("Pixels of each picture"),
      high: z.number().int().min(32).max(1600).default(400),
      layout: z.enum(["sheet", "separate"]).default("sheet").describe("One image with all, or one for each"),
      skeleton: z.boolean().default(false).describe("Draws joints and bones over the body"),
      hide: z.array(z.enum(["body", "partners", "props", "weapon", "ground"])).default([]).describe("With `body` hidden and `skeleton` on, only the bones are seen"),
      hide_bones: z.array(bone).default([]).describe("Blocks of who it is about that aren't drawn. A camera on a bone never sees the block of that bone"),
      highlight: z.array(bone).default([]).describe("Blocks that are drawn in yellow"),
      show_collisions: z.boolean().default(false).describe("Draws blocks that go into something in red, as find_collisions finds them"),
      into, min_depth,
      trails: z.array(bone).max(8).default([]).describe("Draws the way of these joints through the whole animation as a line"),
      axes: z.array(bone).max(8).default([]).describe("Draws the axes of these bones: x red, y green, z blue"),
      before_too: z.boolean().default(false).describe("With `adjust`: adds a row without it above each, to compare"),
    }),
    ...looksOnly,
  }, async ({ cameras, wide, high, layout, skeleton, hide, hide_bones, highlight, show_collisions, into, min_depth, trails, axes, before_too, ...wish }) => {
    const all = await library();
    const stages = [...(before_too && wish.adjust.length > 0 ? [{ label: "before", stage: await Stage.of(all, { ...wish, adjust: [] }) }] : []), { label: wish.adjust.length > 0 ? "adjusted" : "", stage: await Stage.of(all, wish) }];
    const moments = stages[0].stage.momentsOf(wish, 5, keysOf(all.clips));
    const count = moments.length * cameras.length * stages.length;
    if (count > MOST_PICTURES || count * wide * high > MOST_PIXELS) throw new Error(`These are ${count} pictures of ${wide} x ${high}. At most ${MOST_PICTURES}, and ${MOST_PIXELS / 1e6} million pixels together: ask for fewer moments or cameras, or smaller ones`);
    const hidden = new Set<string>(hide);
    const rows: { label: string; pictures: Picture[] }[] = [];
    const notes: object[] = [];
    const isPart = (mesh: Object3D, root: Object3D | null | undefined): boolean => {
      for (let now: Object3D | null = mesh; now; now = now.parent) if (now === root) return true;
      return false;
    };
    for (const wanted of cameras) {
      for (const { label, stage } of stages) {
        const extras = new Group();
        const scene = new Group().add(stage.root, extras);
        const trailed = trails.map((name) => {
          const way = steps(0, stage.seconds, Math.max(1 / 60, stage.seconds / 400)).map((time) => (stage.show(time), stage.placeOf(name)));
          return segments(way.slice(1).flatMap((point, i) => [way[i], point]), 0x5fd38a);
        });
        const blocks = stage.people.map((person) => new Map(blocksOf(person, stage.weapon).map(({ bone, block }) => [block as Object3D, bone])));
        let still: ReturnType<typeof cameraFor> | null = null;
        const row: Picture[] = [];
        for (const time of moments) {
          stage.show(time);
          const hits = new Set(show_collisions ? touches(stage, new Set<Other>(into), min_depth).flatMap(({ bones }) => bones) : []);
          if (hits.size > 0) notes.push({ time, ...(label && { label }), collides: [...hits] });
          extras.clear();
          for (const line of [...trailed, ...axes.flatMap((name) => axesOf(stage, name))]) extras.add(line);
          if (!hidden.has("ground")) extras.add(ground(stage));
          extras.updateMatrixWorld(true);
          const seen: ReturnType<typeof cameraFor> = still ?? cameraFor(stage, wanted, wide / high);
          if (!wanted.follows) still = seen;
          if (skeleton) seen.camera.layers.enable(SKELETON);
          const own = onBone(wanted);
          row.push(draw(scene, seen.camera, wide, high, {
            paint: (mesh) => {
              const whose = blocks.findIndex((one) => one.has(mesh));
              if (whose < 0) {
                if (hidden.has("weapon") && isPart(mesh, stage.weapon)) return null;
                return hidden.has("props") && isPart(mesh, stage.props.root) ? null : undefined;
              }
              const bone = blocks[whose].get(mesh)!;
              if (hidden.has(whose === 0 ? "body" : "partners") || (whose === 0 && hide_bones.includes(bone)) || (own?.who === whose && own.bone === bone)) return null;
              if (hits.has(whose === 0 ? bone : `${bone} of partner ${whose}`)) return RED;
              return whose === 0 && highlight.includes(bone) ? new Color(0xe8d45a) : undefined;
            },
          }));
        }
        rows.push({ label: [wanted.name ?? described(wanted), label].filter(Boolean).join(", "), pictures: row });
        if (stage.isAdjusted && wanted === cameras[0]) notes.push({ adjusted: moments.map((time) => (stage.show(time), { time, ...stage.adjusted() })) });
      }
    }
    const image = (picture: Picture) => ({ type: "image" as const, mimeType: "image/png", data: png(picture).toString("base64") });
    const text = (value: string) => ({ type: "text" as const, text: value });
    const extra = notes.length > 0 ? [text(JSON.stringify(notes))] : [];
    if (layout === "separate") return { content: [...rows.flatMap(({ label, pictures }) => pictures.flatMap((picture, i) => [text(`${label}, ${moments[i]} s`), image(picture)])), ...extra] };
    return { content: [text(`Columns from left to right: ${moments.map((time) => `${time} s`).join(", ")}\nRows from top to bottom: ${rows.map(({ label }) => label).join(" | ")}`), image(sheet(rows.map(({ pictures }) => pictures))), ...extra] };
  });

  server.registerTool("page", {
    description: "What the page in the browser shows now: animations, seconds, weapon and camera. So \"this looks wrong\" can be looked at with the same moment. With arguments it changes the page first, to show somebody a moment. What is left out stays as it is.",
    inputSchema: z.object({
      body: z.string().optional(), torso: z.string().optional().describe("Empty for none"), hit: z.string().optional().describe("Empty for none"),
      weapon: SCENE.weapon.unwrap().optional(),
      time: z.number().min(0).max(600).optional().describe("Goes to this second, and stops there unless `playing` is true"),
      playing: z.boolean().optional(),
      camera: camera.optional().describe("As in render_stills, at `time`. The page keeps its own fov, can't roll, and doesn't follow"),
    }),
  }, async ({ camera: wanted, ...wish }) => {
    const all = await library();
    for (const [name, parts] of [[wish.body, ["legs", "whole"]], [wish.torso, ["torso"]], [wish.hit, ["hit"]]] as const) {
      if (name && !(parts as readonly string[]).includes(all.clips.get(name)?.animation.part ?? "")) throw new Error(`There is no animation "${name}" with part ${parts.join(" or ")}`);
    }
    let seen: { position: [number, number, number]; target: [number, number, number] } | undefined;
    if (wanted) {
      const now = await ask({});
      const stage = await Stage.of(all, z.object(SCENE).parse({ body: wish.body ?? now.body, torso: (wish.torso ?? now.torso) || undefined, hit: (wish.hit ?? now.hit) || undefined }));
      stage.show(wish.time ?? now.bodyTime);
      const { position, target } = cameraFor(stage, wanted, 1);
      seen = { position: position.toArray(), target: target.toArray() };
    }
    return said(await ask({ ...wish, playing: wish.playing ?? (wish.time === undefined ? undefined : false), camera: seen }));
  });

  return server;
}

/** How far a body has got that only moves on the spot here. */
function travelled(stage: Stage, who: number, seconds: number): Vector3 {
  const person = stage.person(who);
  return person.isBusy || person.turning !== 0 ? new Vector3() : new Vector3(person.speed[0], person.speed[2], person.speed[1]).applyQuaternion(person.root.quaternion).multiplyScalar(seconds);
}
function segments(points: Vector3[], color: number): LineSegments {
  return new LineSegments(new BufferGeometry().setFromPoints(points), new LineBasicMaterial({ color, depthTest: false }));
}
/** Metres that the axes of a bone are long. */
const AXIS = 0.18;
function axesOf(stage: Stage, name: string): LineSegments[] {
  const at = (offset: [number, number, number]): Vector3 => stage.placeOf({ bone: name, who: 0, offset });
  return [segments([at([0, 0, 0]), at([AXIS, 0, 0])], 0xff5a4f), segments([at([0, 0, 0]), at([0, AXIS, 0])], 0x5fd35f), segments([at([0, 0, 0]), at([0, 0, AXIS])], 0x5a9bff)];
}
function onBone({ position }: CameraWish): { readonly bone: string; readonly who: number } | null {
  if (position === undefined || position === "body" || Array.isArray(position)) return null;
  return typeof position === "string" ? { bone: position, who: 0 } : position;
}
function described(wish: CameraWish): string {
  const own = onBone(wish);
  if (own) return `from ${own.bone}`;
  if (wish.position !== undefined) return "from a place";
  const side = wish.yaw === undefined && wish.pitch === undefined ? wish.view : `yaw ${wish.yaw ?? "as " + wish.view}, pitch ${wish.pitch ?? "as " + wish.view}`;
  return `${side} of ${typeof wish.focus === "string" ? wish.focus : Array.isArray(wish.focus) ? "a place" : wish.focus.bone}`;
}

let handler: McpHttpHandler | null = null;
let asks: AskPage | null = null;
/** The handler of all requests, until Vite loads this file again. */
export function handlerFor(ask: AskPage): McpHttpHandler {
  if (!handler || asks !== ask) {
    asks = ask;
    handler = createMcpHandler(() => animationServer(ask));
  }
  return handler;
}
