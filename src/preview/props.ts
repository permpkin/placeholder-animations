import { BoxGeometry, ConeGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, Quaternion, SphereGeometry, Vector3 } from "three";
import type { Triple } from "../animation";
import { GARAGE_HEIGHT, GLIDES_FROM, GRIND_RAIL, LOOPS, PANE, PANEL, type Path, PATHS, placeAlong, SWINGS, turnAlong, type Turns } from "../things";
import { HarnessRope, holdsRope } from "../view";
import type { Actor } from "./actors";
import { outlined } from "./outline";

/** Something plain for an animation to happen at. Places are in metres to the left, up and ahead of where the soldier begins. */
interface Box {
  readonly size: Triple;
  /** The middle of its bottom. */
  readonly at: Triple;
  readonly swings?: Swing;
  /** From which second until which other one the soldier has it: ahead of both hands, in the middle between them in its arms, or in one of them, with its top where the thumb is. */
  readonly held?: readonly [from: number, until: number, how?: "arms" | "right" | "left"];
  /** Where the hands let go of it, when it falls from there to its place. */
  readonly falls?: Triple;
  readonly isRound?: boolean;
  /** Metres from its lower end at which it is held in a hand, instead of in its middle. */
  readonly grip?: number;
  /** From which second until which other one it can be seen. */
  readonly seen?: readonly [from: number, until: number];
  /** It hangs straight down from this hand. */
  readonly hangs?: "left" | "right";
  /** It goes from the right hand to this place, whatever its size says about its length. */
  readonly tied?: Triple;
  /** From which second until which other one light comes out of its bottom. */
  readonly shines?: readonly [from: number, until: number];
}
/** How a door turns, around a line that goes up. */
interface Swing {
  readonly hinge: readonly [left: number, ahead: number];
  readonly turns: Turns;
}

/** A model, at a place on the ground like a box. */
export interface Model {
  /** The same one may be in more than one place, so this makes a new one each time. */
  readonly make: () => Promise<Object3D>;
  readonly at: Triple;
  /** Degrees to the left. */
  readonly turn?: number;
  readonly opens?: readonly Opening[];
  /** Parts that are moved out of their places, such as a sliding door that is open. */
  readonly slid?: readonly { readonly part: string; readonly by: Triple }[];
}
/** A part of a model that turns around its own origin. */
export interface Opening {
  readonly part: string;
  readonly axis: "x" | "y" | "z";
  readonly turns: Turns;
}
/** What a project with models of its own shows with the animations, in place of plain boxes or beside them. */
export interface Surroundings {
  /** What stands around somebody during an animation. */
  readonly around: (animation: string) => readonly Model[];
  /** A model for one of the things that `PATHS` moves, such as a bicycle. Null draws it with boxes. */
  readonly moved: (thing: string) => Promise<Object3D> | null;
  /** Puts what an animation needs into the hands of somebody, and returns it. */
  readonly give: (animation: string) => readonly Object3D[];
}
const NOTHING_ELSE: Surroundings = { around: () => [], moved: () => null, give: () => [] };

const shape = new BoxGeometry().translate(0, 0.5, 0);
const round = new SphereGeometry(0.5, 12, 8).translate(0, 0.5, 0);
const colour = new MeshLambertMaterial({ color: 0x9a9da1 });
/** The light of a torch, from its tip down. */
const beamShape = new ConeGeometry(0.45, 2.4, 20, 1, true).translate(0, -1.2, 0);
const beamColour = new MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.22, depthWrite: false, side: DoubleSide });

const plain = (isRound = false): Mesh => {
  const mesh = new Mesh(isRound ? round : shape, colour);
  mesh.castShadow = mesh.receiveShadow = true;
  return outlined(mesh);
};

/** All walls are as thick, in metres. */
const THICK = 0.2;
const lowWall = (ahead: number): Box[] => [{ size: [2, 1, THICK], at: [0, 0, ahead] }];
/** A wall that ends beside the soldier. `near` is how far ahead its face is. */
const corner = (near: number, m: 1 | -1): Box[] => [{ size: [1.6, 2.4, THICK], at: [m * -0.35, 0, near + THICK / 2] }];
/** A door with the hinges on the right, in its frame. */
const door = (ahead: number, turns: Turns): Box[] => [
  { size: [0.9, 2.04, 0.05], at: [-0.1, 0, ahead], swings: { hinge: [-0.55, ahead], turns } },
  { size: [0.4, 2.4, THICK], at: [-0.75, 0, ahead] },
  { size: [0.4, 2.4, THICK], at: [0.55, 0, ahead] },
  { size: [0.9, 0.36, THICK], at: [-0.1, 2.04, ahead] },
];
const window = (ahead: number): Box[] => [
  { size: [2, 0.9, THICK], at: [0, 0, ahead] },
  { size: [2, 0.3, THICK], at: [0, 2.1, ahead] },
  { size: [0.4, 1.2, THICK], at: [-0.8, 0.9, ahead] },
  { size: [0.4, 1.2, THICK], at: [0.8, 0.9, ahead] },
];

/** A machine gun on a tripod, as in source/guns.mjs. */
const tripodGun: Box[] = [
  { size: [0.12, 0.14, 0.9], at: [0, 0.85, 0.85] },
  { size: [0.24, 0.03, 0.03], at: [0, 0.905, 0.4] },
  { size: [0.06, 0.85, 0.06], at: [0, 0, 0.6] },
  { size: [0.5, 0.04, 0.5], at: [0, 0, 0.6] },
];

const ITEM: Triple = [0.32, 0.22, 0.24];
/** From the middle between both wrists to the middle of the bottom of the item. */
const IN_HANDS = new Vector3(0, -0.06, 0.09);
/** Metres between both hands from which they say how it is turned. */
const APART = 0.25;
/** From a wrist to the middle of a mug, in the axes of the left hand. The right one is the other way around. */
const IN_FIST = new Vector3(0.1, -0.05, 0.01);
/** From a wrist to the middle of the palm, and from there to the top of a bag that hangs from it. */
const PALM = 0.085;
const HANDLE = 0.1;
/** Turns what stands on the ground so that its top is where the thumb is. */
const TO_THUMB = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
/** A mug that is in the hand for some seconds, and otherwise stands or lies there. */
const mug = (at: Triple, from: number, until: number): Box => ({ size: [0.09, 0.13, 0.09], at, held: [from, until, "right"] });
const cuffs: Box[] = [{ size: [0.13, 0.03, 0.04], at: [0, 0, 0], held: [0, Infinity] }];
const table: Box[] = [{ size: [1, 0.05, 0.6], at: [0, 0.7, 0.75] }, { size: [0.1, 0.7, 0.1], at: [0, 0, 0.75] }];
const chair: Box[] = [
  { size: [0.45, 0.05, 0.45], at: [0, 0.4, -0.45] },
  { size: [0.45, 0.5, 0.05], at: [0, 0.45, -0.7] },
  { size: [0.38, 0.4, 0.38], at: [0, 0, -0.45] },
];
/** Its seat is where the one of the chair is. */
const toilet: Box[] = [
  { size: [0.38, 0.06, 0.44], at: [0, 0.39, -0.42] },
  { size: [0.24, 0.39, 0.34], at: [0, 0, -0.45] },
  { size: [0.42, 0.36, 0.16], at: [0, 0.45, -0.74] },
  { size: [0.24, 0.45, 0.14], at: [0, 0, -0.72] },
];
const chairAtTable: Box[] = [...chair, { size: [1.1, 0.05, 0.65], at: [0, 0.7, 0.185] }, { size: [0.1, 0.7, 0.1], at: [0, 0, 0.42] }];
/** Its feet are 0.37 m ahead of those of the first one, on the other side of the same table. */
const chairOpposite = chair.map(({ size, at: [x, y, z] }): Box => ({ size, at: [x, y, 0.37 - z] }));
const animal: Box[] = [
  { size: [0.5, 0.18, 0.18], at: [-0.02, 0.24, 0.58] },
  { size: [0.16, 0.16, 0.16], at: [0.3, 0.36, 0.58] },
  { size: [0.05, 0.24, 0.14], at: [0.16, 0, 0.58] },
  { size: [0.05, 0.24, 0.14], at: [-0.2, 0, 0.58] },
];
const doorway: Box[] = [
  { size: [1, 2.4, THICK], at: [-0.95, 0, 1.3] },
  { size: [1, 2.4, THICK], at: [0.95, 0, 1.3] },
  { size: [0.9, 0.36, THICK], at: [0, 2.04, 1.3] },
];

/** Steps as deep and high as in source/stairs.mjs. */
const TREAD = { depth: 0.28, rise: 0.18 };
const TREADS_AROUND = 5;
/** `way` is 1 for those who go up, and the middle of a step is this far ahead of the soldier. */
const stairs = (way: 1 | -1, ahead = 0): Box[] =>
  Array.from({ length: 2 * TREADS_AROUND + 1 }, (_, i) => {
    const z = ahead + (i - TREADS_AROUND) * TREAD.depth;
    return { size: [1.2, 0.08, TREAD.depth], at: [0, (way * z * TREAD.rise) / TREAD.depth - 0.08, z] };
  });

/** Metres that a step of an escalator is deep, and that it is higher than the one before. */
const ESCALATOR = { deep: 0.4, rise: 0.23 };
/** The step that somebody rides on, with those around it, and the rail at the right hand. */
const escalator = (way: 1 | -1): Box[] => [
  ...[-2, -1, 0, 1, 2].map((i): Box => ({ size: [0.74, 0.2, ESCALATOR.deep], at: [0, way * i * ESCALATOR.rise - 0.2, i * ESCALATOR.deep] })),
  { size: [0.09, 0.08, 0.5], at: [-0.405, 0.88, 0] },
];

/** A ladder as in source/ladders.mjs, from one height to another. */
const LADDER = { rung: 0.3, side: 0.22 };
const ladder = (ahead: number, from: number, to: number, rungs: readonly number[]): Box[] => [
  ...[-1, 1].map((m): Box => ({ size: [0.05, to - from, 0.06], at: [m * LADDER.side, from, ahead] })),
  ...rungs.map((y): Box => ({ size: [2 * LADDER.side, 0.035, 0.04], at: [0, y - 0.035, ahead] })),
];
const rungs = (lowest: number, count: number): number[] => Array.from({ length: count }, (_, i) => lowest + i * LADDER.rung);
const platform = (y: number, ahead: number): Box => ({ size: [1.6, 0.1, 1.4], at: [0, y - 0.1, ahead] });
/** Goes on above and below those who climb it. */
const longLadder = ladder(0.34, -1.4, 3.5, rungs(-1.08, 15));
/** The platform is this high above the feet of somebody who holds on to the ladder below it. */
const BELOW_TOP = 1.32;

/** A dog that looks ahead, on the right of whoever has the leash. */
const dog: readonly Box[] = [
  { size: [0.18, 0.2, 0.5], at: [-0.3, 0.26, 1.25] },
  { size: [0.16, 0.17, 0.2], at: [-0.3, 0.42, 1.56] },
  { size: [0.14, 0.27, 0.05], at: [-0.3, 0, 1.45] },
  { size: [0.14, 0.27, 0.05], at: [-0.3, 0, 1.04] },
  { size: [0.02, 1, 0.02], at: [0, 0, 0], tied: [-0.3, 0.45, 1.44] },
];
const BAG: Triple = [0.14, 0.36, 0.3];
const GROCERIES: Triple = [0.26, 0.3, 0.2];
/** The same bag on its side. */
const TIPPED: Triple = [0.26, 0.2, 0.3];
/** What falls out of it, as in source/civilians.mjs: its size, where it lies to the left and ahead, and from when until when it is in the hand on its way back. */
const SPILLED: readonly (readonly [size: Triple, left: number, ahead: number, takes: number, puts: number])[] = [
  [[0.08, 0.12, 0.08], -0.3, 0.42, 1.35, 1.85], [[0.09, 0.08, 0.09], -0.16, 0.66, 2.35, 2.8], [[0.07, 0.07, 0.16], -0.36, 0.6, 3.55, 4.05],
];
/** Seconds at which the bag is let go, stands again, and is lifted. */
const [LETS_GO, RIGHTED, HUGGED] = [0.16, 0.9, 4.6];

/** A small thing that is thrown some seconds after the beginning. It is let go at this height, and lands ahead. */
const thrown = (how: "left" | "right", until: number, height: number): Box => ({ size: [0.06, 0.06, 0.06], at: [0, 0, 4], held: [0, until, how], falls: [how === "left" ? 0.3 : -0.3, height, 0.45] });
/** Bars across a window that is shut. */
const bars = (ahead: number): Box[] => [{ size: [0.04, 1.2, 0.04], at: [0, 0.9, ahead] }, { size: [1.2, 0.04, 0.04], at: [0, 1.72, ahead] }];
/** A key in the left hand, which goes along the fingers. */
const key = (from: number, until: number): Box => ({ size: [0.12, 0.02, 0.02], at: [0, 0, 0], held: [from, until, "left"], seen: [from, until] });
/** The same in the right hand. */
const keyRight = (from: number, until: number): Box => ({ ...key(from, until), held: [from, until, "right"] });
/** The edges of a panel of glass that is as wide as half of the wall. */
const PANEL_HIGH = 2.4;
const panelFrame = (left: number, ahead: number): { size: Triple; at: Triple }[] => [
  ...[-1, 1].map((m): { size: Triple; at: Triple } => ({ size: [0.06, PANEL_HIGH, 0.04], at: [left + m * (PANEL.width / 2 - 0.03), 0, ahead] })),
  ...[0, PANEL_HIGH - 0.06].map((y): { size: Triple; at: Triple } => ({ size: [PANEL.width - 0.12, 0.06, 0.04], at: [left, y, ahead] })),
];
/** A sliding door from inside (1) or outside (-1): its panel that stands still, and also the other one if that doesn't move by itself. */
const sliding = (m: 1 | -1, isStill = false): Box[] => [
  ...panelFrame(-m * 2 * PANEL.at, GLIDES_FROM.usual + m * PANEL.across),
  ...(isStill ? panelFrame(0, GLIDES_FROM.usual - m * PANEL.across) : []),
  ...(isStill && m === 1 ? [{ size: [0.03, 0.25, 0.04] as const, at: [PANEL.at, 0.95, GLIDES_FROM.usual - PANEL.across - 0.04] as const }] : []),
];
/** What is around a garage door. */
const garage = (ahead: number): Box[] => [...[-0.94, 0.94].map((x): Box => ({ size: [0.2, 2.5, THICK], at: [x, 0, ahead] })), { size: [1.68, 0.2, THICK], at: [0, GARAGE_HEIGHT + 0.06, ahead] }];
const tallWindow: Box[] = [...[-0.92, 0.92].map((x): Box => ({ size: [0.16, 2.5, THICK], at: [x, 0, 0.5] })), { size: [1.68, 0.06, THICK], at: [0, 0, 0.5] }, { size: [1.68, 0.06, THICK], at: [0, 2.44, 0.5] }];
/** The frame of a pane of a window that opens, from one end to the right (-1) or left (1). */
const paneFrom = (left: number, ahead: number, m: 1 | -1) => [
  ...[0.02, PANE - 0.02].map((x): { size: Triple; at: Triple } => ({ size: [0.04, 1.2, 0.03], at: [left + m * x, 0.9, ahead] })),
  ...[0.9, 2.06].map((y): { size: Triple; at: Triple } => ({ size: [PANE, 0.04, 0.03], at: [left + (m * PANE) / 2, y, ahead] })),
];
/** As high, and as far ahead of whoever hangs there or stands on it, as in source/ledges.mjs. */
const LEDGE = { hangs: 1.85, face: 0.3, top: 2.45, edge: 0.18 };
const ledgeAhead = (top: number, face: number): Box[] => [{ size: [2.6, top + 1, 1.4], at: [0, -1, face + 0.7] }];
const ledgeBelow: Box[] = [{ size: [2, LEDGE.top, 1.4], at: [0, -LEDGE.top, LEDGE.edge - 0.7] }];
/** The chair is pushed back once somebody gets up from it. */
const chairPushed = (at: number): Box[] => [...chair.flatMap((box): Box[] => [{ ...box, seen: [0, at] }, { ...box, at: [box.at[0], box.at[1], box.at[2] - 0.38], seen: [at, Infinity] }]), ...chairAtTable.slice(chair.length)];
/** In the left hand between those seconds, with the light on between the others. */
const torch = (held: readonly [number, number], shines: readonly [number, number]): Box => ({ size: [0.045, 0.2, 0.045], at: [0, 0, 0], held: [...held, "left"], seen: held, shines });
const TORCH = torch([0, Infinity], [0, Infinity]);
/** The hiding places are as in source/hiding.mjs. `m` is 1 for one on the left, and -1 for the right. */
const closet = (m: 1 | -1): Box[] => [
  { size: [0.04, 2, 0.8], at: [m * 1.22, 0, 0.55] },
  { size: [0.7, 2, 0.04], at: [m * 0.89, 0, 0.13] },
  { size: [0.7, 2, 0.04], at: [m * 0.89, 0, 0.97] },
  { size: [0.7, 0.04, 0.88], at: [m * 0.89, 2, 0.55] },
  { size: [0.04, 1.96, 0.8], at: [m * 0.55, 0.02, 0.55], swings: { hinge: [m * 0.55, 0.95], turns: SWINGS[`hide-in-closet-${m === 1 ? "left" : "right"}`].map(([at, degrees]) => [at, -degrees]) } },
];
const [OPENS, SHUTS] = [0.8, 3.1];
const dumpster = (m: 1 | -1): Box[] => [
  { size: [0.05, 1.05, 1.8], at: [m * 0.5, 0, 0] },
  { size: [0.05, 1.05, 1.8], at: [m * 1.6, 0, 0] },
  { size: [1.05, 1.05, 0.05], at: [m * 1.05, 0, 0.88] },
  { size: [1.05, 1.05, 0.05], at: [m * 1.05, 0, -0.88] },
  ...([[0, OPENS], [SHUTS, Infinity]] as const).map((seen): Box => ({ size: [1.15, 0.04, 1.8], at: [m * 1.05, 1.05, 0], seen })),
  { size: [0.04, 1.1, 1.8], at: [m * 1.64, 1.05, 0], seen: [OPENS, SHUTS] },
];
const shelter = (left: number, ahead: number, wide: number, deep: number): Box[] => [
  { size: [wide, 0.05, deep], at: [left, 0.7, ahead] },
  ...[-1, 1].flatMap((x) => [-1, 1].map((z): Box => ({ size: [0.06, 0.7, 0.06], at: [left + x * (wide / 2 - 0.05), 0, ahead + z * (deep / 2 - 0.05)] }))),
];
/** The table beside a chair that somebody pulls out and sits down on, which is `left` and `ahead` of where it begins. */
const tableAt = (left: number, ahead: number): Box[] => chairAtTable.slice(chair.length).map((box): Box => ({ ...box, at: [box.at[0] + left, box.at[1], box.at[2] + ahead] }));
/** Where small things lie, as in source/finds.mjs. */
const FOUND: Triple = [0.14, 0, 0.42];

/** A counter with a shelf behind whoever serves there, as in source/serving.mjs. */
const counter: Box[] = [
  { size: [2, 1, 0.6], at: [0, 0, 0.65] },
  ...[0.5, 1, 1.5].map((y): Box => ({ size: [2, 0.04, 0.3], at: [0, y - 0.04, -0.6] })),
  { size: [2, 1.9, 0.04], at: [0, 0, -0.77] },
];
const GLASS: Triple = [0.08, 0.13, 0.08];
const BOTTLE: Triple = [0.08, 0.3, 0.08];
/** One thing that is somewhere, then in the hands, and then somewhere else. */
const passed = (size: Triple, from: Triple, to: Triple, takes: number, puts: number, how?: "right" | "left", grip?: number): Box[] => [{ size, at: from, seen: [0, takes] }, { size, at: to, held: [takes, puts, how], seen: [takes, Infinity], grip }];
const till: Box[] = [{ size: [0.38, 0.12, 0.4], at: [-0.2, 1, 0.68] }, { size: [0.3, 0.14, 0.24], at: [-0.2, 1.12, 0.72] }];
/** The box of source/crates.mjs that is opened, without its lid. */
const crate = ([wide, high, deep]: Triple, ahead: number): Box[] => [
  ...[-1, 1].map((m): Box => ({ size: [0.03, high, deep], at: [m * (wide / 2 - 0.015), 0, ahead] })),
  ...[-1, 1].map((m): Box => ({ size: [wide, high, 0.03], at: [0, 0, ahead + m * (deep / 2 - 0.015)] })),
  { size: [wide, 0.03, deep], at: [0, 0, ahead] },
];
const SMALL_CRATE = crate([0.7, 0.5, 0.54], 0.55);
const BAT: Triple = [0.06, 0.85, 0.06];
const bat = (until = Infinity): Box => ({ size: BAT, at: [-0.5, 0, 0.3], held: [0, until, "right"], grip: 0.2 });

/** Out of a tin with a spoon. */
const MEAL: Box[] = [{ size: [0.09, 0.1, 0.09], at: [0, 0, 0], held: [0.45, 6.4, "left"], seen: [0.45, 6.4] }, { size: [0.015, 0.17, 0.015], at: [0, 0, 0], held: [0.7, 6.4, "right"], seen: [0.7, 6.4], grip: 0.05 }];
/** A sheet that is written on, and those that are done. */
const PAPER: Box[] = [{ size: [0.21, 0.004, 0.3], at: [-0.04, 0.75, 0.1] }, { size: [0.21, 0.02, 0.3], at: [0.3, 0.75, 0.14] }, { size: [0.012, 0.15, 0.012], at: [0, 0, 0], held: [0, Infinity, "right"], grip: 0.1 }];
/** Without its lid. */
const laptop: Box = { size: [0.34, 0.02, 0.24], at: [0, 0.75, 0.15] };

/** What comes of not getting to a toilet in time, from some second on. */
const puddle = (from: number, ahead: number): Box => ({ size: [0.4, 0.006, 0.34], at: [0, 0, ahead], seen: [from, Infinity] });
/** A couch with the seat of a chair, and a television on a low board. */
const couch: Box[] = [
  { size: [1.7, 0.45, 0.65], at: [0.2, 0, -0.55] }, { size: [1.7, 0.95, 0.18], at: [0.2, 0, -0.95] },
  ...[-0.75, 1.15].map((x): Box => ({ size: [0.2, 0.62, 0.75], at: [x, 0, -0.6] })),
];
const television: Box[] = [{ size: [1.2, 0.4, 0.4], at: [0, 0, 2.3] }, { size: [1.1, 0.65, 0.05], at: [0, 0.45, 2.3] }];
/** The remote is in the right hand between those seconds, and otherwise beside whoever sits there. */
const remote = (from = 0, until = Infinity): Box[] => [
  { size: [0.05, 0.17, 0.025], at: [0, 0, 0], held: [from, until, "right"], seen: [from, until], grip: 0.05 },
  ...[[0, from], [until, Infinity]].map(([a, b]): Box => ({ size: [0.05, 0.025, 0.17], at: [-0.38, 0.45, -0.24], seen: [a, b] })),
];
const WATCHES: Box[] = [...couch, ...television, ...remote()];
/** Its door is one of `THINGS`. */
const fridge: Box[] = [
  ...[-0.5, 0.12].map((x): Box => ({ size: [0.04, 1.7, 0.6], at: [x + 0.01, 0, 0.97] })),
  { size: [0.64, 1.7, 0.04], at: [-0.18, 0, 1.25] }, ...[0.06, 0.45, 0.8, 1.15, 1.68].map((y): Box => ({ size: [0.6, 0.03, 0.55], at: [-0.18, y, 0.97] })),
  ...[[-0.32, 0.83], [-0.05, 1.18], [-0.2, 0.48]].map(([x, y]): Box => ({ size: [0.12, 0.2, 0.12], at: [x, y, 0.9] })),
];
/** A shopping trolley with its bar at 1.02 m, and a shelf or a chest beside it. */
const trolley: Box[] = [
  { size: [0.5, 0.03, 0.03], at: [0, 1.005, 0.415] }, { size: [0.44, 0.02, 0.75], at: [0, 0.5, 0.92] }, { size: [0.5, 0.45, 0.02], at: [0, 0.5, 1.3] }, { size: [0.5, 0.45, 0.02], at: [0, 0.5, 0.55] },
  ...[0.25, -0.25].flatMap((x): Box[] => [{ size: [0.02, 0.45, 0.75], at: [x, 0.5, 0.92] }, { size: [0.03, 0.9, 0.03], at: [x, 0.1, 0.5] }, { size: [0.03, 0.1, 0.1], at: [x, 0, 0.55] }, { size: [0.03, 0.1, 0.1], at: [x, 0, 1.25] }, { size: [0.03, 0.03, 0.8], at: [x, 0.12, 0.9] }]),
];
const shelves = (m: number): Box[] => [{ size: [0.03, 1.9, 1.6], at: [m * 1, 0, 0] }, ...[0.15, 0.5, 0.85, 1.2, 1.55].map((y): Box => ({ size: [0.45, 0.03, 1.6], at: [m * 0.78, y - 0.03, 0] }))];
const chest = (m: number): Box[] => [{ size: [0.9, 0.6, 1.7], at: [m, 0, 0] }, ...[[0.57, 1.7], [1.43, 1.7]].map(([x, long]): Box => ({ size: [0.05, 0.84, long], at: [m * x, 0, 0] }))];
const WARE = [0.1, 0.18, 0.1] as const;
const bought = (hand: "left" | "right", from: number, until: number, at: Triple): Box[] => [{ size: WARE, at, held: [from, until, hand] }];
const microwave: Box[] = [
  { size: [1.8, 0.9, 0.6], at: [0, 0, 0.65] }, { size: [0.13, 0.3, 0.34], at: [-0.185, 0.9, 0.61] }, { size: [0.36, 0.02, 0.34], at: [0.07, 0.9, 0.61] }, { size: [0.36, 0.02, 0.34], at: [0.07, 1.18, 0.61] },
  { size: [0.02, 0.3, 0.34], at: [0.24, 0.9, 0.61] }, { size: [0.5, 0.3, 0.02], at: [0, 0.9, 0.78] }, ...[0.07, 0.17, 0.21, 0.25].map((y): Box => ({ size: [0.08, 0.025, 0.01], at: [-0.185, 0.9 + y - 0.0125, 0.435] })),
];
/** The rear of a car. The lid of its boot is one of `THINGS`. */
const boot: Box[] = [
  { size: [1.4, 0.35, 0.75], at: [0, 0.25, 0.9] }, { size: [1.4, 0.7, 0.05], at: [0, 0.6, 1.3] }, { size: [1.5, 0.16, 0.12], at: [0, 0.38, 0.5] },
  ...[-0.68, 0.68].flatMap((x): Box[] => [{ size: [0.08, 0.3, 0.75], at: [x, 0.6, 0.9] }, { size: [0.08, 0.4, 0.3], at: [x, 0.9, 1.15] }, { size: [0.2, 0.55, 0.55], at: [x * 0.98, 0, 0.98] }]),
];

/** What the animations expect around them, as source/ has it. Those that aren't here need nothing. */
const PROPS: Readonly<Record<string, readonly Box[]>> = {
  vault: lowWall(1.1),
  "pull-over-wall-left": lowWall(0.55),
  "pull-over-wall-right": lowWall(0.55),
  "open-door": door(0.77, SWINGS["open-door"]),
  "close-door": door(0.27, [[0, 45], [0.6, 45], [0.8, 34], [1, 16], [1.2, 0]]),
  "kick-door": door(0.77, [[0, 0], [0.45, 0], [0.65, 95]]),
  "knock-door": door(0.77, [[0, 0]]),
  "knock-door-hard": door(0.77, [[0, 0]]),
  "lock-door": [...door(0.77, [[0, 0]]), key(0.6, 2.6)],
  "unlock-door": [...door(0.77, [[0, 0]]), key(0.6, 3.9)],
  "open-sliding-window": [...window(0.5), ...paneFrom(0, 0.52, -1)],
  "open-sliding-window-fast": [...window(0.5), ...paneFrom(0, 0.52, -1)],
  "close-sliding-window": [...window(0.5), ...paneFrom(0, 0.52, -1)],
  ...Object.fromEntries((["open", "close", "yank", "try"] as const).flatMap((verb) => ([["inside", 1], ["outside", -1]] as const).map(([side, m]) => [`${verb}-sliding-door-${side}`, sliding(m, verb === "try")]))),
  "lock-sliding-door": sliding(1, true),
  "unlock-sliding-door": sliding(1, true),
  "lock-sliding-door-outside": [...sliding(-1, true), keyRight(0.6, 2.6)],
  "unlock-sliding-door-outside": [...sliding(-1, true), keyRight(0.6, 3.9)],
  "pick-sliding-lock": sliding(-1, true),
  ...Object.fromEntries(["open-garage-door", "close-garage-door", "open-tilt-door-inside", "close-tilt-door-inside"].map((name) => [name, garage(GLIDES_FROM.usual)])),
  "open-tilt-door-outside": garage(GLIDES_FROM.tilt),
  "close-tilt-door-outside": garage(GLIDES_FROM.tilt),
  ...Object.fromEntries(["remote-open-garage-door", "remote-close-garage-door"].map((name) => [name, [...garage(GLIDES_FROM.usual), { size: [0.05, 0.17, 0.025], at: [0, 0, 0], held: [0.3, 1.8, "right"], seen: [0.3, 1.8], grip: 0.05 }]])),
  "try-garage-door": [...garage(GLIDES_FROM.usual), { size: [1.68, GARAGE_HEIGHT, 0.05], at: [0, 0, GLIDES_FROM.usual] }],
  "look-out-full-window": tallWindow,
  "cool-off-at-aircon": [...window(0.5), { size: [0.62, 0.42, 0.56], at: [0, 0.96, 0.64] }, { size: [1.2, 0.04, 0.1], at: [0, 1.38, 0.5] }],
  "open-bifold-window": window(0.5),
  "open-bifold-window-fast": window(0.5),
  "close-bifold-window": window(0.5),
  "torch-blind-self": [torch([0.5, 5.3], [2.9, 4.7])],
  "window-dive": window(1.3),
  "handcuffed-ride": cuffs,
  "man-gun": tripodGun,
  "reload-belt": [...tripodGun, { size: [0.16, 0.18, 0.24], at: [0.2, 0.78, 0.85] }],
  "climb-fence": [{ size: [2, 2.5, 0.03], at: [0, 0, 0.36] }],
  "crawl-under-fence": [{ size: [0.65, 2.5, 0.03], at: [-0.85, 0, 1.2] }, { size: [0.65, 2.5, 0.03], at: [0.85, 0, 1.2] }, { size: [1.05, 2.1, 0.03], at: [0, 0.4, 1.2] }],
  "cut-wire": [{ size: [2, 2.5, 0.03], at: [0, 0, 0.6] }],
  ...Object.fromEntries(["squeeze-left", "squeeze-right"].map((name) => [name, [-1, 1].map((m): Box => ({ size: [2.4, 2.5, 0.26], at: [0, 0, m * 0.42] }))])),
  balance: [{ size: [0.26, 0.24, 4.4], at: [0, -0.24, 0] }],
  abseil: [{ size: [2, 6, THICK], at: [0, -2, 0.75 + THICK / 2] }],
  // The roof ends 0.6 m behind whoever begins, 0.75 m before where they hang.
  "abseil-begin": [{ size: [2, 4, 1.4], at: [0, -4, -0.6 + 0.7] }],
  "abseil-land": [{ size: [2, 4, THICK], at: [0, 0, 0.75 + THICK / 2] }],
  "slide-rope": [{ size: [0.05, 5, 0.05], at: [0, -1, 0.2] }],
  "slide-rope-land": [{ size: [0.05, 5, 0.05], at: [0, 0.1, 0.2] }],
  "slide-rope-begin": [{ size: [2, 4, 1.4], at: [0, -4, 0.6 - 0.7] }, { size: [0.05, 5, 0.05], at: [0, -2, 1.5] }],
  "boost-up": [{ size: [2, 2.9, THICK], at: [0, 0, -0.25 - THICK / 2] }],
  "pull-up-wall": ledgeBelow,
  "pull-up-wall-pulled": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "climb-out-of-water": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "hesitate-at-door": door(0.77, [[0, 0]]),
  "look-through-keyhole": door(0.77, [[0, 0]]),
  "pick-lock": door(0.77, [[0, 0]]),
  "plant-charge": [{ size: [2, 2.4, THICK], at: [0, 0, 0.6 + THICK / 2] }],
  "knock-wall": [{ size: [2, 2.4, THICK], at: [0, 0, 0.35 + THICK / 2] }],
  "press-flat": [{ size: [2, 2.4, THICK], at: [0, 0, 0.35 + THICK / 2] }],
  "slump-down": [{ size: [2, 2.4, THICK], at: [0, 0, -0.32 - THICK / 2] }],
  "sit-wounded": [{ size: [2, 2.4, THICK], at: [0, 0, -0.32 - THICK / 2] }],
  "stairs-walk-up": stairs(1, 0.2),
  "stairs-run-up": stairs(1, 0.27),
  "stairs-walk-down": stairs(-1, 0.2),
  "stairs-run-down": stairs(-1, 0.17),
  "stairs-idle-up": stairs(1),
  "stairs-idle-down": stairs(-1),
  "stairs-turn-from-up": stairs(1),
  "stairs-turn-from-down": stairs(-1),
  "escalator-ride-up": escalator(1),
  "escalator-ride-down": escalator(-1),
  "ladder-climb-up": longLadder,
  "ladder-climb-down": longLadder,
  "ladder-hold": ladder(0.34, 0, 2.4, rungs(0.12, 8)),
  "ladder-get-on": ladder(0.59, 0, 2.4, rungs(0.12, 8)),
  "ladder-get-off": ladder(0.34, 0, 2.4, rungs(0.12, 8)),
  "ladder-get-on-top": [...ladder(0.4, -2.7, 1, rungs(-2.7, 10)), platform(0, -0.33)],
  "ladder-get-off-top": [...ladder(0.34, -1.4, BELOW_TOP + 1, rungs(0.12 - 4 * LADDER.rung, 9)), platform(BELOW_TOP, 1.07)],
  "doorway-left": doorway,
  "doorway-right": doorway,
  "pick-up-item": [{ size: ITEM, at: [0, 0, 0.5], held: [0.85, Infinity] }],
  "carry-item": [{ size: ITEM, at: [0, 1, 0.3], held: [0, Infinity] }],
  "place-item-ground": [{ size: ITEM, at: [0, 0, 0.5], held: [0, 0.95] }],
  "place-item-table": [...table, { size: ITEM, at: [0, 0.75, 0.62], held: [0, 0.74] }],
  "sit-down": chair,
  sit: chair,
  "stand-up": chair,
  "toilet-sit": toilet,
  "toilet-explosive": toilet,
  "table-bored": chairAtTable,
  "table-fall-asleep": chairAtTable,
  "table-asleep": chairAtTable,
  "table-mug": [...chairAtTable, mug([0, 0, 0], 0, Infinity)],
  "drink-table": [...chairAtTable, mug([0, 0, 0], 0, Infinity)],
  "cheers-table": [...chairAtTable, ...chairOpposite, mug([0, 0, 0], 0, Infinity)],
  "drink-standing": [mug([0, 0, 0], 0, Infinity)],
  "cheers-standing": [mug([0, 0, 0], 0, Infinity)],
  "table-slam": chairAtTable,
  "table-paperwork": [...chairAtTable, ...PAPER],
  "table-type-laptop": [...chairAtTable, laptop],
  "table-open-laptop": [...chairAtTable, laptop],
  "table-close-laptop": [...chairAtTable, laptop],
  "pee-standing": [puddle(2, 0.55)],
  "wet-self": [puddle(1.6, 0.02)],
  "rush-onto-toilet": toilet,
  "turn-on-tv": [...couch, ...television, ...remote(1.95)],
  "watch-tv": WATCHES,
  "laugh-at-tv": WATCHES,
  "oh-come-on-tv": WATCHES,
  "angry-at-tv": WATCHES,
  "turn-off-tv": [...couch, ...television, ...remote(0, 2.15)],
  "open-fridge": fridge,
  "look-in-fridge": fridge,
  "take-from-fridge": [...fridge, ...bought("left", 0.95, Infinity, [0, 1.15, 0.7])],
  "close-fridge": fridge,
  "push-trolley": trolley,
  "put-in-trolley": [...trolley, ...bought("left", 0, 1.02, [0.05, 0.52, 0.75])],
  ...Object.fromEntries((["left", "right"] as const).flatMap((side) => {
    const m = side === "left" ? 1 : -1;
    return [
      [`take-to-trolley-${side}`, [...trolley, ...shelves(m), ...bought(side, 1.35, 3.02, [0, 0.52, 0.8])]],
      [`take-low-to-trolley-${side}`, [...trolley, ...chest(m), ...bought(side, 1.35, 3.02, [0, 0.52, 0.8])]],
    ] as const;
  })),
  "open-microwave": microwave,
  "close-microwave": microwave,
  "push-microwave-buttons": microwave,
  "watch-microwave": microwave,
  "open-boot": boot,
  "close-boot": boot,
  "put-box-in-boot": [...boot, { size: ITEM, at: [0, 0.6, 0.8], held: [0, 1.35] }],
  "put-groceries-in-boot": [...boot, { size: GROCERIES, at: [0, 0.6, 0.8], held: [0, 1.35, "arms"] }],
  "put-body-in-boot": boot,
  "eat-standing": MEAL,
  "eat-crouching": MEAL,
  "use-drone": [{ size: [0.2, 0.05, 0.12], at: [0, 0, 0], held: [0, Infinity] }],
  "table-bored-slumped": chairAtTable,
  "table-look-around": chairAtTable,
  "table-sneeze": chairAtTable,
  "table-yawn": chairAtTable,
  "table-stretch": chairAtTable,
  "table-drunk-slumped": [...chairAtTable, mug([0, 0, 0], 0, Infinity)],
  "table-drunk-talk": [...chairAtTable, mug([0, 0, 0], 0, Infinity)],
  "table-drunk": [...chairAtTable, mug([0, 0, 0], 0, Infinity)],
  "drunk-stand-up": [...chairPushed(2.6), mug([0, 0, 0], 0, Infinity)],
  "drunk-stand-up-fall": [...chairPushed(2.6), mug([1.3, 0, 0.1], 0, 3.85)],
  "pull-chair-behind": tableAt(0, 1.1),
  "pull-chair-left": tableAt(-0.65, 0.55),
  "pull-chair-right": tableAt(0.65, 0.55),
  "push-chair-left": tableAt(-0.62, 0.8),
  "push-chair-right": tableAt(0.62, 0.8),
  "drunk-pull-chair-behind": tableAt(0, 1.1),
  "drunk-pull-chair-left": tableAt(-0.65, 0.55),
  "drunk-pull-chair-right": tableAt(0.65, 0.55),
  "doze-standing-drunk": [mug([0, 0, 0], 0, Infinity)],
  "look-out-window": window(0.5),
  "look-through-window": [...window(0.5), ...bars(0.5)],
  "step-in-poo": [{ size: [0.13, 0.05, 0.13], at: [-0.13, 0, 0.32] }],
  "throw-underarm-left": [thrown("left", 1.35, 1.2)],
  "throw-underarm-right": [thrown("right", 1.35, 1.2)],
  "toss-sidearm-left": [thrown("left", 0.6, 1.1)],
  "toss-sidearm-right": [thrown("right", 0.6, 1.1)],
  "ledge-hang": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "ledge-shimmy-left": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "ledge-shimmy-right": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "ledge-pull-up": ledgeAhead(LEDGE.hangs, LEDGE.face),
  "ledge-jump-up": ledgeAhead(LEDGE.top, LEDGE.face + 0.4),
  "ledge-fall": ledgeBelow,
  "ledge-jump-down": ledgeBelow,
  "drunk-carry-box": [{ size: ITEM, at: [0, 0, 0], held: [0, Infinity] }],
  "drunk-carry-small": [{ size: BOTTLE, at: [0, 0, 0], held: [0, Infinity, "right"], grip: 0.2 }],
  "drunk-drop-box": [{ size: ITEM, at: [0.05, 0, 1.2], held: [0, 1.15], falls: [0, 0.85, 1.1] }],
  "drunk-drop-small": [{ size: BOTTLE, at: [-0.35, 0, 0.85], held: [0, 0.95, "right"], falls: [-0.33, 0.8, 0.8], grip: 0.2 }],
  "drunk-pick-up-box": [{ size: ITEM, at: [0, 0, 0.5], held: [2.6, Infinity] }],
  "drunk-pick-up-small": [{ size: BOTTLE, at: [-0.14, 0, 0.44], held: [2.6, Infinity, "right"], grip: 0.2 }],
  "drunk-vault-fail": lowWall(1.1),
  "drunk-window-fail": window(1.3),
  "bartender-idle": [...counter, { size: GLASS, at: [0, 0, 0], held: [0, Infinity, "left"] }],
  "bartender-make-drink": [...counter, { size: GLASS, at: [0.08, 1, 0.6] }, ...passed(BOTTLE, [-0.42, 1, 0.55], [-0.42, 1, 0.55], 0.8, 3.98, "right", 0.14)],
  "bartender-serve-drink": [...counter, ...passed(GLASS, [-0.05, 1, 0.5], [-0.05, 1, 0.76], 0.6, 1.2, "right")],
  "bartender-refuse": [...counter, ...passed(GLASS, [0.08, 1, 0.72], [0.24, 1, 0.46], 0.6, 1.15, "left")],
  "bartender-throw-out": counter,
  "use-till": [...counter, ...till],
  "clerk-idle": counter,
  "clerk-get-box": [...counter, ...passed(ITEM, [0.52, 0, 0.02], [0, 1, 0.58], 1.48, 3.25)],
  "clerk-reach-shelf": [...counter, ...passed(ITEM, [0, 1.5, -0.56], [0, 1, 0.58], 2.38, 5.1)],
  "clerk-cant-find": counter,
  "baseball-idle": [bat()],
  "baseball-hit": [bat()],
  "baseball-miss": [bat()],
  "basketball-shoot": [{ size: [0.24, 0.24, 0.24], at: [0, 0, 0], held: [0, 1.05], seen: [0, 1.05], isRound: true }, { size: [0.5, 0.03, 0.03], at: [0, 3.05, 3.75] }, { size: [1.6, 1.1, 0.05], at: [0, 2.9, 4.4] }, { size: [0.03, 0.03, 0.5], at: [0.25, 3.05, 4] }, { size: [0.03, 0.03, 0.5], at: [-0.25, 3.05, 4] }],
  "open-box": SMALL_CRATE,
  "close-box": SMALL_CRATE,
  "put-in-box": [...SMALL_CRATE, ...passed(ITEM, [0.72, 0, 0.12], [0, 0.03, 0.55], 1, 2.5)],
  "lift-body-into-box": crate([2.1, 0.55, 0.75], 1.05),
  "shove-into-box": crate([0.95, 0.5, 0.9], 1.6),
  "skate-fall": [{ size: [0.16, 0.05, 0.12], at: [0, 0, 1.42] }],
  "drunk-idle": [mug([0, 0, 0], 0, Infinity)],
  "drunk-vomit": [mug([0, 0, 0], 0, Infinity)],
  "drunk-fall-back": [mug([-0.75, 0, -1.2], 0, 1.95)],
  "drunk-fall-forward": [mug([-0.45, 0, 0.45], 0, 3.1)],
  "drunk-drink-collapse": [mug([-0.65, 0, -0.2], 0, 3.7)],
  "carry-bags": [{ size: BAG, at: [0, 0, 0], hangs: "left" }, { size: BAG, at: [0, 0, 0], hangs: "right" }],
  "carry-groceries": [{ size: GROCERIES, at: [0, 0, 0], held: [0, Infinity, "arms"] }],
  "drop-groceries": [
    { size: GROCERIES, at: [0, 0, 0], held: [0, LETS_GO, "arms"], seen: [0, LETS_GO] },
    { size: TIPPED, at: [0, 0, 0.45], falls: [0, 0.95, 0.24], held: [0, LETS_GO, "arms"], seen: [LETS_GO, Infinity] },
    ...SPILLED.map(([size, left, ahead]): Box => ({ size, at: [left, 0, ahead], falls: [0, 1.05, 0.24], held: [0, LETS_GO, "arms"], seen: [LETS_GO, Infinity] })),
  ],
  "pick-up-groceries": [
    { size: TIPPED, at: [0, 0, 0.45], seen: [0, RIGHTED] },
    { size: GROCERIES, at: [0, 0, 0.48], held: [HUGGED, Infinity, "arms"], seen: [RIGHTED, Infinity] },
    ...SPILLED.map(([size, left, ahead, takes, puts]): Box => ({ size, at: [left, 0, ahead], held: [takes, Infinity, "right"], seen: [0, puts] })),
  ],
  "pick-up-small": [{ size: [0.06, 0.09, 0.05], at: FOUND, held: [1.05, 3.15, "left"], seen: [0, 3.15] }],
  "pick-up-poo": [{ size: [0.07, 0.1, 0.07], at: [0.62, 0, 0.12], falls: [0.62, 1.2, 0.2], held: [1.05, 4.9, "left"], seen: [1.05, Infinity] }, { size: [0.07, 0.1, 0.07], at: FOUND, seen: [0, 1.05] }],
  "tasered-over-wall": lowWall(1.1),
  "run-jump-locked-door": door(3, [[0, 0]]),
  "hide-in-closet-left": closet(1),
  "hide-in-closet-right": closet(-1),
  "hide-in-dumpster-left": dumpster(1),
  "hide-in-dumpster-right": dumpster(-1),
  "hide-under-table-left": shelter(1.1, -0.05, 0.9, 1.6),
  "hide-under-table-right": shelter(-1.1, -0.05, 0.9, 1.6),
  "hide-under-table-front": shelter(0, 1.3, 1.5, 1.5),
  "hide-under-table-back": shelter(0, -1.2, 1.5, 1.5),
  "table-hide": shelter(0, -0.05, 1.5, 1.5),
  "torch-out": [torch([0.36, Infinity], [0.95, Infinity])],
  "torch-away": [torch([0, 0.84], [0, 0.15])],
  "torch-high": [TORCH],
  "torch-around-room": [TORCH],
  "torch-over-wall": [...lowWall(0.55), TORCH],
  "torch-out-window": [...window(0.5), TORCH],
  "flick-cigarette": [{ size: [0.015, 0.09, 0.015], at: [-0.5, 0, 1.6], held: [0, 0.76, "right"], falls: [-0.35, 1.3, 0.5] }],
  "hold-leash": dog,
  "pat-animal": animal,
  "shoo-animal": animal,
  ...Object.fromEntries(([["left", 1], ["right", -1]] as const).flatMap(([side, m]) => [
    ...["cover", "crouch-cover", "peek", "crouch-peek", "aim-corner", "throw-corner", "corner-run", "corner-dive"].map((name) => [`${name}-${side}`, corner(0.35, m)]),
    [`run-to-cover-${side}`, corner(2.65, m)],
    [`crouch-to-cover-${side}`, corner(1.75, m)],
  ])),
};

/** A box of a thing that moves, as if that stood at 0. */
interface Piece {
  readonly size: Triple;
  readonly at: Triple;
  /** Degrees that it leans ahead. */
  readonly leans?: number;
  readonly isRound?: boolean;
  /** A leg that swings around its upper end, and at which share of a stride. */
  readonly strides?: number;
}
const legs = [[0.18, 0.55, 0], [-0.18, 0.55, 0.15], [0.18, -0.6, 0.5], [-0.18, -0.6, 0.65]] as const;
const wheels = (wide: number, high: number, ahead: number): Piece[] => [1, -1].map((m): Piece => ({ size: [wide, high, high], at: [0, 0, m * ahead] }));
/** What moves by itself, as `PATHS` says. */
const THINGS: Readonly<Record<string, readonly Piece[]>> = {
  // The saddle is 1.5 m high.
  horse: [
    { size: [0.5, 0.58, 1.55], at: [0, 0.88, -0.03] }, { size: [0.4, 0.05, 0.5], at: [0, 1.45, -0.02] },
    { size: [0.2, 0.75, 0.34], at: [0, 1.3, 0.66], leans: 32 }, { size: [0.2, 0.24, 0.58], at: [0, 1.82, 1.22], leans: 28 }, { size: [0.08, 0.7, 0.1], at: [0, 0.72, -0.86], leans: -12 },
    ...legs.map(([x, z, strides]): Piece => ({ size: [0.13, 0.92, 0.15], at: [x, 0, z], strides })),
  ],
  chair: chairAtTable.slice(0, chair.length),
  log: [{ size: [2.4, 0.55, 0.4], at: [0, 0, 0] }],
  board: [{ size: [0.2, 0.02, 0.56], at: [0, 0.09, 0] }, { size: [0.19, 0.02, 0.14], at: [0, 0.105, 0.335], leans: -18 }, { size: [0.19, 0.02, 0.14], at: [0, 0.105, -0.335], leans: 18 }, ...[0.2, -0.2].map((z): Piece => ({ size: [0.2, 0.06, 0.06], at: [0, 0, z] }))],
  rail: [{ size: [0.07, 0.05, 3.6], at: [0, GRIND_RAIL - 0.05, 0] }, ...[1.5, 0, -1.5].map((z): Piece => ({ size: [0.05, GRIND_RAIL - 0.05, 0.05], at: [0, 0, z] }))],
  ramp: [{ size: [1, 0.04, 1.5], at: [0, 0.27, -0.7], leans: -20 }, { size: [1, 0.5, 0.05], at: [0, 0, 0] }],
  bicycle: [
    ...wheels(0.04, 0.66, 0.53), { size: [0.04, 0.05, 0.75], at: [0, 0.6, 0.05] }, { size: [0.04, 0.4, 0.04], at: [0, 0.55, -0.24] }, { size: [0.14, 0.05, 0.26], at: [0, 0.9, -0.24] },
    { size: [0.04, 0.5, 0.04], at: [0, 0.58, 0.42] }, { size: [0.58, 0.03, 0.03], at: [0, 1.065, 0.42] },
  ],
  car: [{ size: [1.8, 0.6, 4.84], at: [0, 0.3, 0] }, { size: [1.5, 0.52, 2.2], at: [0, 0.9, -0.3] }],
  motorbike: [...wheels(0.12, 0.62, 0.7), { size: [0.26, 0.45, 0.8], at: [0, 0.35, 0] }, { size: [0.26, 0.1, 0.7], at: [0, 0.75, -0.25] }, { size: [0.7, 0.04, 0.04], at: [0, 1, 0.45] }],
  baseball: [{ size: [0.08, 0.08, 0.08], at: [0, -0.04, 0], isRound: true }],
  basketball: [{ size: [0.24, 0.24, 0.24], at: [0, -0.12, 0], isRound: true }],
  lid: [{ size: [0.72, 0.03, 0.54], at: [0, 0, -0.27] }],
  pane: paneFrom(0, 0, -1),
  leaf: paneFrom(0, 0, 1),
  // Its bar or slot can't be seen on it, but the hands show where that is.
  panel: panelFrame(0, 0),
  garage: [{ size: [1.68, GARAGE_HEIGHT, 0.05], at: [0, 0, 0] }],
  // It hangs from its upper edge.
  tilt: [{ size: [1.68, GARAGE_HEIGHT, 0.05], at: [0, -GARAGE_HEIGHT, 0] }],
  drawer: [{ size: [0.34, 0.08, 0.34], at: [0, 0, 0] }],
  laptop: [{ size: [0.34, 0.012, 0.24], at: [0, 0, -0.12] }],
  // With the handles at their free ends.
  fridge: [{ size: [0.64, 1.6, 0.05], at: [0.32, 0, -0.025] }, { size: [0.03, 0.5, 0.05], at: [0.58, 0.8, -0.07] }],
  microwave: [{ size: [0.35, 0.28, 0.02], at: [-0.175, 0.01, -0.01] }, { size: [0.02, 0.2, 0.03], at: [-0.32, 0.05, -0.035] }],
  boot: [{ size: [1.2, 0.04, 0.8], at: [0, 0, -0.4] }],
};
/** Seconds of a stride of the horse, and degrees that its legs swing. */
const STRIDES: Readonly<Record<string, readonly [seconds: number, degrees: number]>> = {
  "horse-ride": [LOOPS.trot, 16], "horse-gallop": [LOOPS.gallop, 38], "horse-speed-up": [LOOPS.gallop, 28], "horse-slow-down": [LOOPS.gallop, 16], "horse-jump": [LOOPS.gallop * 3, 40],
};

/** Metres a second, each second. */
const GRAVITY = 9.8;
const place = new Vector3();
const turn = new Quaternion();

/** Moves something that is drawn at its place on the ground up to where it is some seconds after it was let go. */
function fall(item: Object3D, [x, y, z]: Triple, seconds: number): void {
  const { position: at } = item.children[0];
  const share = 1 - Math.min(1, seconds / Math.sqrt((2 * y) / GRAVITY));
  item.position.x += (x - at.x) * share;
  item.position.y += Math.max(0, y - (GRAVITY / 2) * seconds * seconds);
  item.position.z += (z - at.z) * share;
}

/** Where the rope of somebody who abseils is tied, and the edge that it goes over, in metres up and ahead of where the soldier begins. */
const ROPES: Readonly<Record<string, readonly [tied: readonly [number, number], edge: readonly [number, number], low: number]>> = {
  "abseil-begin": [[0.05, -0.38], [0.02, -0.63], -4], abseil: [[3.6, 0.9], [3.57, 0.72], -2], "abseil-land": [[3.6, 0.9], [3.57, 0.72], 0],
};

/** What stands around somebody, and what is in the hands. */
export class Props {
  readonly root = new Group();
  private swinging: { readonly hinge: Group; readonly turns: Turns }[] = [];
  private held: { readonly item: Object3D; readonly at: Vector3; readonly from: number; readonly until: number; readonly how?: "arms" | "right" | "left"; readonly falls?: Triple; readonly grip?: number }[] = [];
  private seen: { readonly item: Object3D; readonly from: number; readonly until: number }[] = [];
  private opening: { readonly part: Object3D; readonly axis: "x" | "y" | "z"; readonly turns: Turns }[] = [];
  private hanging: { readonly item: Object3D; readonly hand: "left" | "right" }[] = [];
  private tied: { readonly item: Object3D; readonly end: Vector3 }[] = [];
  private readonly rope: HarnessRope;
  private moving: { readonly thing: Object3D; readonly path: Path }[] = [];
  private striding: { readonly leg: Object3D; readonly from: number; readonly seconds: number; readonly degrees: number }[] = [];
  private hands: readonly Object3D[] = [];
  /** In the hands, from the surroundings. */
  private given: readonly Object3D[] = [];
  private animation = "";
  /** What the torso goes on with, whatever the legs do. */
  private torso = "";
  /** How far up stairs go for each metre, or 0 without any. */
  private slope = 0;
  private isLadder = false;

  /** Settles once the models of what is shown now are there. */
  ready: Promise<void> = Promise.resolve();

  constructor(private readonly actor: Actor, private readonly surroundings: Surroundings = NOTHING_ELSE) {
    this.rope = new HarnessRope(actor.root);
    actor.root.traverse((part) => {
      if (part.name === "leftHand" || part.name === "rightHand") this.hands = [...this.hands, part];
    });
  }

  /** The torso goes on with something, which may need things too. */
  hold(torso: string): void {
    this.torso = torso;
    this.show(this.animation);
  }

  /** Puts up what an animation needs, and takes away what was there. */
  show(animation: string): void {
    this.animation = animation;
    this.root.clear();
    for (const thing of this.given) thing.removeFromParent();
    this.given = [animation, this.torso].flatMap((name) => (PROPS[name]?.some((it) => it.held) ? [] : this.surroundings.give(name)));
    this.swinging = [];
    this.opening = [];
    this.held = [];
    this.seen = [];
    this.hanging = [];
    this.tied = [];
    this.moving = [];
    this.striding = [];
    this.slope = animation.startsWith("stairs-") ? (animation.endsWith("down") ? -1 : 1) * (TREAD.rise / TREAD.depth) : 0;
    this.isLadder = animation.startsWith("ladder-climb");
    for (const { size, at: [x, y, z], swings, held, falls, grip, isRound, seen, hangs, tied, shines } of [...(PROPS[animation] ?? (animation.startsWith("handcuffed-") ? cuffs : [])), ...(PROPS[this.torso] ?? [])]) {
      const box = plain(isRound);
      box.scale.set(...size);
      const hinge = new Group();
      const [left, ahead] = swings?.hinge ?? [0, 0];
      hinge.position.set(left, 0, ahead);
      box.position.set(x - left, y, z - ahead);
      hinge.add(box);
      this.root.add(hinge);
      if (swings) this.swinging.push({ hinge, turns: swings.turns });
      if (held) this.held.push({ item: hinge, at: hinge.position.clone(), from: held[0], until: held[1], how: held[2], falls, grip });
      if (seen) this.seen.push({ item: hinge, from: seen[0], until: seen[1] });
      if (hangs) this.hanging.push({ item: hinge, hand: hangs });
      if (shines) {
        const light = new Mesh(beamShape, beamColour);
        light.position.copy(box.position);
        hinge.add(light);
        this.seen.push({ item: light, from: shines[0], until: shines[1] });
      }
      if (tied) this.tied.push({ item: hinge, end: new Vector3(...tied) });
    }
    if (animation in ROPES) this.root.add(this.rope.root);
    const things = Object.entries<Path>(animation in PATHS ? PATHS[animation as keyof typeof PATHS] : {}).map(([name, path]) => this.move(name, path, animation));
    this.ready = Promise.all([...things, ...this.surroundings.around(animation).map((model) => this.add(model, animation))]).then(() => undefined);
    this.update(0);
  }

  /** Puts up something that moves by itself. */
  private async move(name: string, path: Path, animation: string): Promise<void> {
    const model = await this.surroundings.moved(name);
    if (this.animation !== animation) return;
    const thing = model ?? new Group();
    for (const { size, at, leans = 0, isRound, strides } of model ? [] : THINGS[name]) {
      const piece = plain(isRound);
      const joint = new Group();
      piece.scale.set(...size);
      joint.position.set(...at);
      joint.rotation.x = leans * (Math.PI / 180);
      const stride = STRIDES[animation];
      if (strides !== undefined && stride) {
        joint.position.y += size[1];
        piece.position.y = -size[1];
        this.striding.push({ leg: joint, from: strides, seconds: stride[0], degrees: stride[1] });
      }
      thing.add(joint.add(piece));
    }
    thing.rotation.order = "YXZ";
    this.root.add(thing);
    this.moving.push({ thing, path });
    this.update(0);
  }

  /** Loads a model, and shows it if it is still wanted then. */
  private async add(model: Model, animation: string): Promise<void> {
    const root = await model.make();
    if (this.animation !== animation) return;
    root.position.set(...model.at);
    root.rotation.y = (model.turn ?? 0) * (Math.PI / 180);
    this.root.add(root);
    for (const { part, axis, turns } of model.opens ?? []) this.opening.push({ part: root.getObjectByName(part)!, axis, turns });
    for (const { part, by } of model.slid ?? []) root.getObjectByName(part)!.position.add(new Vector3(...by));
  }

  /** How everything is some seconds after the animation began. */
  update(seconds: number): void {
    for (const { hinge, turns } of this.swinging) hinge.rotation.y = -turnAlong(turns, seconds) * (Math.PI / 180);
    for (const { part, axis, turns } of this.opening) part.rotation[axis] = turnAlong(turns, seconds) * (Math.PI / 180);
    // A ladder passes by two rungs at a time, and stairs under those who stay where they are.
    const gone = this.slope === 0 ? 0 : (this.actor.speed[1] * seconds) % TREAD.depth;
    this.root.position.y = this.isLadder ? -((this.actor.speed[2] * seconds) % (2 * LADDER.rung)) : -gone * this.slope;
    this.root.position.z = -gone;
    for (const { item, from, until } of this.seen) item.visible = seconds >= from && seconds < until;
    for (const { thing, path } of this.moving) {
      // A ball isn't there yet before it is thrown.
      thing.visible = seconds >= path[0][0];
      const { at, turn: [pitch, yaw, roll] } = placeAlong(path, seconds);
      thing.position.set(...at);
      thing.rotation.set(pitch * (Math.PI / 180), yaw * (Math.PI / 180), roll * (Math.PI / 180));
    }
    for (const { leg, from, seconds: stride, degrees } of this.striding) leg.rotation.x = Math.sin((seconds / stride + from) * 2 * Math.PI) * degrees * (Math.PI / 180);
    for (const { item, at, from, until, how, falls, grip } of this.held) {
      if (seconds < from || seconds > until) {
        item.position.copy(at);
        if (falls && seconds > until) fall(item, falls, seconds - until);
        item.quaternion.identity();
      } else if (how === "right" || how === "left") this.inFist(item, how, grip);
      else this.betweenHands(item, how === "arms");
    }
    for (const { item, hand } of this.hanging) {
      this.placeOf(hand, item.position);
      item.position.y -= item.children[0].scale.y + HANDLE;
    }
    for (const { item, end } of this.tied) {
      this.placeOf("right", item.position);
      place.copy(end).sub(item.position);
      item.scale.y = place.length();
      item.quaternion.setFromUnitVectors(Object3D.DEFAULT_UP, place.normalize());
    }
    this.tie(seconds);
  }

  private tie(seconds: number): void {
    const ends = ROPES[this.animation];
    this.rope.root.visible = ends !== undefined && holdsRope(this.animation, seconds);
    if (!this.rope.root.visible) return;
    const [anchor, edge] = [ends[0], ends[1]].map(([up, ahead]) => this.root.localToWorld(new Vector3(0, up, ahead)));
    this.rope.update({ anchor, edge, low: this.root.localToWorld(place.set(0, ends[2], 0)).y });
  }

  /** Where the palm of a hand is, as seen from the root. */
  private placeOf(side: "left" | "right", to: Vector3): void {
    this.actor.root.updateWorldMatrix(true, true);
    this.root.updateWorldMatrix(true, false);
    const hand = this.hands.find(({ name }) => name === `${side}Hand`)!;
    hand.getWorldQuaternion(turn);
    to.set(side === "left" ? PALM : -PALM, -0.03, 0).applyQuaternion(turn).add(place.setFromMatrixPosition(hand.matrixWorld));
    this.root.worldToLocal(to);
  }

  /** The root is only moved, never turned, so the turn of the hand is also that of what it holds. */
  private inFist(item: Object3D, side: "left" | "right", grip?: number): void {
    this.actor.root.updateWorldMatrix(true, true);
    this.root.updateWorldMatrix(true, false);
    const hand = this.hands.find(({ name }) => name === `${side}Hand`)!;
    const [box] = item.children;
    hand.getWorldQuaternion(turn);
    item.position.copy(IN_FIST).setX(side === "left" ? IN_FIST.x : -IN_FIST.x).applyQuaternion(turn).add(place.setFromMatrixPosition(hand.matrixWorld));
    this.root.worldToLocal(item.position);
    item.quaternion.copy(turn).multiply(TO_THUMB);
    // The box is drawn away from the origin of its group, and from its bottom up.
    item.position.sub(place.copy(box.position).setY(box.position.y + (grip ?? box.scale.y / 2)).applyQuaternion(item.quaternion));
  }

  private betweenHands(item: Object3D, isInArms: boolean): void {
    this.actor.root.updateWorldMatrix(true, true);
    this.root.updateWorldMatrix(true, false);
    item.position.set(0, 0, 0);
    for (const hand of this.hands) item.position.add(place.setFromMatrixPosition(hand.matrixWorld));
    this.root.worldToLocal(item.position.divideScalar(this.hands.length));
    // The box itself is drawn away from the origin of its group, by where it is on the ground.
    // Between hands that are apart, it is turned like whoever holds it.
    const [a, b] = this.hands.map((hand) => new Vector3().setFromMatrixPosition(hand.matrixWorld));
    const across = this.hands[0].name === "leftHand" ? a.sub(b) : b.sub(a);
    item.quaternion.setFromAxisAngle(Object3D.DEFAULT_UP, !isInArms && Math.hypot(across.x, across.z) > APART ? Math.atan2(-across.z, across.x) - this.actor.root.rotation.y : 0);
    if (!isInArms) item.position.add(place.copy(IN_HANDS).applyQuaternion(item.quaternion));
    item.position.sub(place.copy(item.children[0].position).applyQuaternion(item.quaternion));
    if (isInArms) item.position.y -= item.children[0].scale.y / 2;
  }
}
