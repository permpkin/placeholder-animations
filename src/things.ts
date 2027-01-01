import type { Triple } from "./animation";

/**
 * Where things are while somebody rides, throws or opens them, for each animation that needs it. The poses in
 * source/ hold on to these places, and whoever draws the thing puts it there, so both agree.
 *
 * Places are in metres to the left, up and ahead of where the body begins. Turns are in degrees: nose down, to the left,
 * and over to the right, in the order y, x, z. Whoever rides stays in place, and what it passes comes towards it.
 */
export type Moment = readonly [seconds: number, at: Triple, turn?: Triple];
export type Path = readonly Moment[];

/** Goes smoothly through lists of numbers at certain times, and never past them. */
export function smoothly(...all: readonly (readonly [seconds: number, value: readonly number[]])[]): (time: number) => readonly number[] {
  const slope = (i: number, k: number): number => (all[i + 1][1][k] - all[i][1][k]) / (all[i + 1][0] - all[i][0]);
  const tangent = (i: number, k: number): number => {
    if (i === 0 || i === all.length - 1) return 0;
    const [before, after] = [slope(i - 1, k), slope(i, k)];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  return (time) => {
    if (time <= all[0][0]) return all[0][1];
    const i = all.findIndex(([end], j) => j > 0 && time <= end) - 1;
    if (i < 0) return all[all.length - 1][1];
    const [[from, a], [to, b]] = [all[i], all[i + 1]];
    const span = to - from;
    const t = (time - from) / span;
    return a.map((v, k) => (2 * t ** 3 - 3 * t ** 2 + 1) * v + (t ** 3 - 2 * t ** 2 + t) * span * tangent(i, k) + (3 * t ** 2 - 2 * t ** 3) * b[k] + (t ** 3 - t ** 2) * span * tangent(i + 1, k));
  };
}

const LEVEL: Triple = [0, 0, 0];
/** Where something is after some seconds, and how it is turned. */
export function placeAlong(path: Path, seconds: number): { at: Triple; turn: Triple } {
  const [x, y, z, pitch, yaw, roll] = smoothly(...path.map(([time, at, turn = LEVEL]) => [time, [...at, ...turn]] as const))(seconds);
  return { at: [x, y, z], turn: [pitch, yaw, roll] };
}

// -- Ways that things go -----------------------------------------------------

const DEGREE = Math.PI / 180;
/** Something that stays where it is while it leans back over a point behind its middle, such as a rear wheel or hooves. */
const rears = (behind: number, up: number, more: Triple = LEVEL): readonly [Triple, Triple] => [[more[0], more[1] + behind * Math.sin(up * DEGREE), more[2] - behind + behind * Math.cos(up * DEGREE)], [-up, 0, 0]];
/** Flies from one place to another and falls all the while. */
function flies(from: number, start: Triple, until: number, end: Triple): Moment[] {
  const seconds = until - from;
  const steps = Math.max(2, Math.ceil(seconds / 0.06));
  const lift = 4.9 * seconds;
  return Array.from({ length: steps + 1 }, (_, i): Moment => {
    const t = i / steps;
    const fall = lift * t * seconds - 4.9 * (t * seconds) ** 2;
    return [from + t * seconds, [start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t + fall, start[2] + (end[2] - start[2]) * t]];
  });
}
/** Comes towards whoever rides, at an even speed, and is under them at some moment. */
const passes = (speed: number, at: number, seconds: number, y = 0): Moment[] => Array.from({ length: Math.ceil(seconds / 0.1) + 1 }, (_, i): Moment => [i * 0.1, [0, y, (at - i * 0.1) * speed]]);

/** Seconds of the loops, which their animations have too. */
export const LOOPS = { trot: 1.2, gallop: 0.6, pedal: 1, bounce: 0.72 } as const;
const swinging = (seconds: number, count: number, at: (share: number) => readonly [Triple, Triple]): Moment[] => Array.from({ length: count + 1 }, (_, i): Moment => [(i / count) * seconds, ...at(i / count)]);
const wave = (share: number): number => Math.sin(2 * Math.PI * share);

/** The horse at a walk and at a gallop, at some share of a stride. */
export const horseWalks = (share: number): readonly [Triple, Triple] => [[wave(share) * 0.02, wave(2 * share) * 0.015, 0], [wave(2 * share + 0.1) * 1.2, 0, wave(share) * 1.5]];
export const horseRuns = (share: number): readonly [Triple, Triple] => [[0, wave(share) * 0.07, wave(share + 0.25) * 0.05], [wave(share + 0.3) * 5, 0, 0]];
/** Hooves behind the middle of the horse, over which it rears. */
const HOOVES = 0.62;

/** Metres from the ground to the origin of a board that stands on the rail, and how high the rail is. */
export const GRIND_RAIL = 0.4;
const ON_RAIL = GRIND_RAIL - 0.05;
/** The far edge of the box that is opened, and the drawer of a till on a counter. */
const LID: Triple = [0, 0.5, 0.82];
const DRAWER: Triple = [-0.2, 1.01, 0.62];
/** Metres a second at which boards and bicycles pass by things. */
export const SPEEDS = { board: 3, bicycle: 4, horse: 7 } as const;
const REAR_AXLE = 0.73;

/**
 * A car that hits somebody and brakes: metres from the body to its front when it touches the legs, metres a second then, seconds until the
 * brakes work and until it stands, and seconds until whoever it threw off begins to get up.
 */
export const CAR_HIT = { from: 0.25, speed: 4, brakes: 0.1, stands: 1.05, rises: 3.2 } as const;
/** Metres that it has gone some seconds after that. */
export function carGone(seconds: number): number {
  const { speed, brakes, stands } = CAR_HIT;
  const braked = Math.max(0, Math.min(seconds, stands) - brakes);
  return speed * (Math.max(0, Math.min(seconds, brakes)) + braked - braked ** 2 / (2 * (stands - brakes)));
}
/** Metres from the middle of the car that is shown to its front. */
const CAR_LONG = 2.42;
/** `way` is where it drives, in degrees to the left of where the body looks. */
const hits = (way: number): { car: Moment[] } => ({
  car: Array.from({ length: 12 }, (_, i): Moment => {
    const ahead = carGone(i * 0.1) - CAR_HIT.from - CAR_LONG;
    return [i * 0.1, [ahead * Math.sin(way * DEGREE), 0, ahead * Math.cos(way * DEGREE)], [0, way, 0]];
  }),
});

/** How many times as fast people get on and off vehicles in a hurry. */
export const HURRIES = { car: 1.65, bike: 1.6, tank: 1.45 } as const;

/** The same for somebody who tears a window open. */
export const WINDOW_HURRY = 1.8;

/** A bike that somebody picks up: metres from them to its wheels, metres that it lies above the ground, how much of the way up it is after some seconds, and degrees that it leans when it lies there. */
export const PICKED_UP = { from: 1.3, up: 0.13, moments: [[0, 0], [0.95, 0], [1.4, 0.34], [1.8, 0.72], [2.2, 1], [2.9, 1]], lies: 86 } as const;
/** Seen by whoever looks at its wheels. `m` is 1 when it lies on its left side, and its front is to their left then. */
const pickedUp = (m: 1 | -1): { motorbike: Moment[] } => ({ motorbike: PICKED_UP.moments.map(([at, share]): Moment => [at, [0, PICKED_UP.up * (1 - share), PICKED_UP.from], [0, m * 90, -m * PICKED_UP.lies * (1 - share)]]) });

/** A chair that is pulled out, `left` and `ahead` of where somebody begins: seconds, and how far back it is then, as source/chairs.mjs prints it with CHAIRS=1. */
const pulled = (left: number, ahead: number, ...all: readonly (readonly [seconds: number, back: number])[]): { chair: Moment[] } => ({ chair: all.map(([at, back]): Moment => [at, [left, 0, ahead - back]]) });
const pulledFromSide = (left: number) => pulled(left, 0.55, [0, 0], [0.6, 0], [1.1, 0.4], [4.25, 0.4], [4.45, 0.2], [4.8, 0.2], [5, 0]);
const pushed = (left: number) => pulled(left, 0.8, [0, 0.4], [0.4, 0.4], [0.9, 0], [1.5, 0]);
const pulledDrunk = (left: number) => pulled(left, 0.55, [0, 0], [1.6, 0], [1.8, 0.14], [2.2, 0.14], [2.45, 0.45], [2.7, 0.4], [6.54, 0.4], [6.74, 0.2], [7.23, 0.2], [7.43, 0]);

/** Metres that a pane of a window is wide which opens, and to the window. The same are in source/windows.mjs. */
export const PANE = 0.6;
const WINDOW = 0.5;
/** The left pane, in front of the other one: seconds, and how far to the right it is then. */
const slid = (...all: readonly (readonly [seconds: number, right: number])[]): { pane: Moment[] } => ({ pane: all.map(([at, right]): Moment => [at, [PANE - right, 0, WINDOW - 0.02]]) });
/** Two leaves with a hinge between them, which goes out while the left end follows its track: seconds, and the degrees that they are folded. */
const folded = (...all: readonly (readonly [seconds: number, degrees: number])[]): { leaf: Moment[]; pane: Moment[] } => ({
  leaf: all.map(([at, by]): Moment => [at, [-PANE, 0, WINDOW], [0, -by, 0]]),
  pane: all.map(([at, by]): Moment => [at, [PANE * (2 * Math.cos(by * DEGREE) - 1), 0, WINDOW], [0, by, 0]]),
});

const SLID_OPEN = slid([0, 0], [0.72, 0], [0.85, 0.03], [1.3, 0.03], [1.85, 0.56]);
const FOLDED_OPEN = folded([0, 0], [0.8, 0], [1.2, 20], [1.35, 30], [1.5, 40], [1.65, 50], [1.8, 60], [1.95, 70], [2.1, 80]);
const inHurry = (path: readonly Moment[]): Moment[] => path.map(([at, ...rest]): Moment => [at / WINDOW_HURRY, ...rest]);

/** Doors without hinges, in metres. Of a sliding one: how wide each panel is, how far its middle is from that of the wall, how far it is out of the plane of the wall, and how far it slides. */
export const PANEL = { width: 0.87, at: 0.405, across: 0.025, slides: 0.75 };
export const GARAGE_HEIGHT = 2.24;
/** How far the top of a garage door that tilts goes along the ceiling, as a share of its height, and how much lower than shut. */
export const TILT = { in: 0.7, down: 0.05 };
/** Seconds from shut to open. Whoever yanks at a sliding door is quicker. */
export const GLIDE_SECONDS = { slide: 0.9, yank: 0.45, byHand: 1.1, motor: 2.8 };
/** They set off and stop softly. */
export const eased = (share: number): number => share * share * (3 - 2 * share);
/** Metres to the middle of the wall at which somebody begins, and to a door that tilts from outside, where its lower edge comes out. */
export const GLIDES_FROM = { usual: 0.75, tilt: 1.15 };
/** Seconds into an animation at which its door sets off. */
export const SETS_OFF = {
  "open-sliding-door-inside": 0.65, "open-sliding-door-outside": 0.65, "yank-sliding-door-inside": 0.4, "yank-sliding-door-outside": 0.4, "close-sliding-door-inside": 0.7, "close-sliding-door-outside": 0.7,
  "open-garage-door": 1, "open-tilt-door-inside": 1, "open-tilt-door-outside": 1, "close-garage-door": 0.8, "close-tilt-door-inside": 0.8, "close-tilt-door-outside": 0.8,
  "remote-open-garage-door": 0.6, "remote-close-garage-door": 0.6,
} as const;
const GLIDE_STEPS = 12;
/** Where a door is for the share that it is open, on its way to being open or shut. */
function glides(move: keyof typeof SETS_OFF, seconds: number, at: (open: number) => readonly [Triple, Triple?]): Moment[] {
  const isShutting = move.includes("close-");
  return Array.from({ length: GLIDE_STEPS + 1 }, (_, i): Moment => [SETS_OFF[move] + (i / GLIDE_STEPS) * seconds, ...at(eased(isShutting ? 1 - i / GLIDE_STEPS : i / GLIDE_STEPS))]);
}
/** The middle of the panel that moves. From inside it opens to the right, and from outside to the left. */
const panel = (move: keyof typeof SETS_OFF, m: 1 | -1, seconds = GLIDE_SECONDS.slide): { panel: Moment[] } => ({ panel: glides(move, seconds, (open) => [[-m * PANEL.slides * open, 0, GLIDES_FROM.usual - m * PANEL.across]]) });
/** The middle of its lower edge. */
const rolling = (move: keyof typeof SETS_OFF, seconds = GLIDE_SECONDS.byHand): { garage: Moment[] } => ({ garage: glides(move, seconds, (open) => [[0, GARAGE_HEIGHT * open, GLIDES_FROM.usual]]) });
/** The middle of its upper edge, which goes in over whoever is inside (1). */
const tilting = (move: keyof typeof SETS_OFF, m: 1 | -1): { tilt: Moment[] } => ({
  tilt: glides(move, GLIDE_SECONDS.byHand, (open) => [[0, GARAGE_HEIGHT - TILT.down * open, (m > 0 ? GLIDES_FROM.usual : GLIDES_FROM.tilt) - m * GARAGE_HEIGHT * TILT.in * Math.sin((open * Math.PI) / 2)], [-m * 90 * open, 0, 0]]),
});

/** Lids and doors of things that stay where they are, at their hinges: seconds, and the degrees that they are open. */
const lifted = (at: Triple, ...all: readonly (readonly [seconds: number, degrees: number])[]): Moment[] => all.map(([time, by]): Moment => [time, at, [by, 0, 0]]);
const swung = (at: Triple, ...all: readonly (readonly [seconds: number, degrees: number])[]): Moment[] => all.map(([time, by]): Moment => [time, at, [0, by, 0]]);
/** The hinge of a laptop on a table, that of a fridge on its right side, and that of a microwave on a bench on its left side. */
const LAPTOP: Triple = [0, 0.77, 0.27];
const FRIDGE: Triple = [-0.5, 0.1, 0.66];
const MICROWAVE: Triple = [0.25, 0.9, 0.44];
/** The upper edge of the boot of a car, and the degrees at which its lid is shut and open. */
export const BOOT: Triple = [0, 1.3, 1.1];
export const BOOT_SHUT = -42;
const BOOT_OPEN = 34;
/** The same for the bonnet of a car that somebody stands in front of. */
const BONNET: Triple = [0, 0.92, 1.93];
const BONNET_SHUT = -5;
const BONNET_OPEN = 33;
/** The bonnet belongs to the model of its car, so nothing draws these: hands go along with them, and whoever has the model opens and shuts it at the same seconds. */
export const BONNETS = {
  "open-bonnet": lifted(BONNET, [0, BONNET_SHUT], [1.05, BONNET_SHUT], [1.2, BONNET_SHUT + 5], [1.75, BONNET_OPEN], [2, BONNET_OPEN]),
  "close-bonnet": lifted(BONNET, [0, BONNET_OPEN], [0.75, BONNET_OPEN], [1.15, 6], [1.3, BONNET_SHUT + 2], [1.36, BONNET_SHUT]),
};

/** Seconds, and the degrees that a door or lid is turned then. */
export type Turns = readonly (readonly [seconds: number, degrees: number])[];
const times = (turns: Turns, by: number): Turns => turns.map(([at, degrees]) => [at, degrees * by]);
const CLOSET: Turns = [[0, 0], [0.65, 0], [0.85, 30], [1.15, 80], [1.4, 95], [2.3, 95], [2.6, 60], [2.95, 8], [3.1, 0]];
const DUMPSTER: Turns = [[0, 0], [0.55, 0], [0.8, -95], [2.8, -95], [3.1, 0]];
/** Doors and lids of what people hide in or open, as source/hiding.mjs and doors.mjs reach for them. Around y, or for a lid around its hinge at the far side of whoever stands in front of the object. */
export const SWINGS = {
  "hide-in-closet-left": CLOSET, "hide-in-closet-right": times(CLOSET, -1), "hide-in-dumpster-left": DUMPSTER, "hide-in-dumpster-right": DUMPSTER,
  "open-door": [[0, 0], [0.68, 0], [0.8, 8], [0.95, 26], [1.12, 48], [1.45, 85]],
} as const satisfies Record<string, Turns>;

export const PATHS = {
  "table-type-laptop": { laptop: lifted(LAPTOP, [0, 108]) },
  "table-open-laptop": { laptop: lifted(LAPTOP, [0, 0], [0.6, 0], [1, 50], [1.4, 108]) },
  "table-close-laptop": { laptop: lifted(LAPTOP, [0, 108], [0.9, 108], [1.4, 45], [1.75, 0]) },
  "open-fridge": { fridge: swung(FRIDGE, [0, 0], [0.7, 0], [0.85, 6], [1.2, 45], [1.6, 90], [1.9, 100]) },
  "look-in-fridge": { fridge: swung(FRIDGE, [0, 100]) },
  "take-from-fridge": { fridge: swung(FRIDGE, [0, 100]) },
  "close-fridge": { fridge: swung(FRIDGE, [0, 100], [0.6, 100], [1, 62], [1.3, 20], [1.45, 0]) },
  "open-microwave": { microwave: swung(MICROWAVE, [0, 0], [0.6, 0], [0.72, -8], [1.1, -60], [1.4, -100]) },
  "close-microwave": { microwave: swung(MICROWAVE, [0, -100], [0.55, -100], [0.85, -60], [1.1, -10], [1.18, 0]) },
  "push-microwave-buttons": { microwave: swung(MICROWAVE, [0, 0]) },
  "watch-microwave": { microwave: swung(MICROWAVE, [0, 0]) },
  "open-boot": { boot: lifted(BOOT, [0, BOOT_SHUT], [0.75, BOOT_SHUT], [0.9, BOOT_SHUT + 6], [1.4, 4], [1.8, BOOT_OPEN], [1.95, BOOT_OPEN - 3], [2.1, BOOT_OPEN]) },
  "close-boot": { boot: lifted(BOOT, [0, BOOT_OPEN], [0.7, BOOT_OPEN], [1.1, 0], [1.35, BOOT_SHUT + 6], [1.45, BOOT_SHUT]) },
  "put-groceries-in-boot": { boot: lifted(BOOT, [0, BOOT_OPEN]) },
  "put-box-in-boot": { boot: lifted(BOOT, [0, BOOT_OPEN]) },

  "open-sliding-window": SLID_OPEN,
  "open-sliding-window-fast": { pane: inHurry(SLID_OPEN.pane) },
  "close-sliding-window": slid([0, 0.56], [0.85, 0.56], [1.4, 0.05], [1.8, 0.05], [1.88, 0]),
  "open-bifold-window": FOLDED_OPEN,
  "open-bifold-window-fast": { leaf: inHurry(FOLDED_OPEN.leaf), pane: inHurry(FOLDED_OPEN.pane) },
  "close-bifold-window": folded([0, 80], [1, 80], [1.15, 70], [1.3, 60], [1.45, 50], [1.6, 40], [1.75, 30], [1.9, 20], [2.05, 10], [2.2, 0]),
  "open-sliding-door-inside": panel("open-sliding-door-inside", 1),
  "open-sliding-door-outside": panel("open-sliding-door-outside", -1),
  "yank-sliding-door-inside": panel("yank-sliding-door-inside", 1, GLIDE_SECONDS.yank),
  "yank-sliding-door-outside": panel("yank-sliding-door-outside", -1, GLIDE_SECONDS.yank),
  "close-sliding-door-inside": panel("close-sliding-door-inside", 1),
  "close-sliding-door-outside": panel("close-sliding-door-outside", -1),
  "open-garage-door": rolling("open-garage-door"),
  "close-garage-door": rolling("close-garage-door"),
  "open-tilt-door-inside": tilting("open-tilt-door-inside", 1),
  "open-tilt-door-outside": tilting("open-tilt-door-outside", -1),
  "close-tilt-door-inside": tilting("close-tilt-door-inside", 1),
  "close-tilt-door-outside": tilting("close-tilt-door-outside", -1),
  "remote-open-garage-door": rolling("remote-open-garage-door", GLIDE_SECONDS.motor),
  "remote-close-garage-door": rolling("remote-close-garage-door", GLIDE_SECONDS.motor),
  "pull-chair-behind": pulled(0, 1.1, [0, 0], [0.6, 0], [1.15, 0.4], [4.95, 0.4], [5.15, 0.2], [5.5, 0.2], [5.7, 0]),
  "pull-chair-left": pulledFromSide(-0.65),
  "pull-chair-right": pulledFromSide(0.65),
  "push-chair-left": pushed(-0.62),
  "push-chair-right": pushed(0.62),
  "drunk-pull-chair-behind": pulled(0, 1.1, [0, 0], [1.6, 0], [1.75, 0.03], [2, 0.03], [2.3, 0.46], [2.6, 0.4], [7.34, 0.4], [7.54, 0.2], [8.03, 0.2], [8.23, 0]),
  "drunk-pull-chair-left": pulledDrunk(-0.65),
  "drunk-pull-chair-right": pulledDrunk(0.65),

  "horse-ride": { horse: swinging(LOOPS.trot, 12, horseWalks) },
  "horse-gallop": { horse: swinging(LOOPS.gallop, 12, horseRuns) },
  "horse-speed-up": { horse: [[0, LEVEL], [0.35, ...rears(HOOVES, 7)], [0.6, [0, -0.02, 0.04], [4, 0, 0]], [0.85, [0, 0.07, 0.04], [-5, 0, 0]], [1.15, [0, -0.05, 0], [5, 0, 0]], [1.45, [0, 0.07, 0.02], [-5, 0, 0]], [1.8, ...horseRuns(0)]] },
  "horse-slow-down": { horse: [[0, ...horseRuns(0)], [0.3, [0, -0.06, 0], [5, 0, 0]], [0.6, ...rears(HOOVES, 9, [0, -0.08, 0])], [0.95, [0, -0.05, 0], [4, 0, 0]], [1.3, ...rears(HOOVES, 4, [0, -0.03, 0])], [1.7, [0, 0.01, 0], [1, 0, 0]], [2, LEVEL]] },
  "horse-jump": {
    horse: [[0, ...horseRuns(0)], [0.3, [0, -0.08, 0], [4, 0, 0]], [0.55, ...rears(HOOVES, 20)], [0.8, [0, 0.72, 0], [-16, 0, 0]], [1, [0, 0.95, 0], [0, 0, 0]], [1.2, [0, 0.7, 0], [15, 0, 0]], [1.42, [0, 0.08, 0], [16, 0, 0]], [1.6, [0, -0.06, 0], [-3, 0, 0]], [1.9, ...horseRuns(0)]],
    log: passes(SPEEDS.horse, 1, 1.9),
  },
  "horse-shot-fall": { horse: [[0, ...horseRuns(0)], [0.2, [0, 0.03, 0.3], [-4, 0, 0]], [0.55, [0, -0.32, 1.1], [20, 0, 3]], [0.85, [-0.06, -0.55, 1.65], [16, -6, 16]], [1.25, [-0.3, 0.05, 2], [4, -14, 74]], [1.45, [-0.35, 0.18, 2.05], [2, -15, 84]], [3.4, [-0.35, 0.18, 2.05], [2, -15, 84]]] },
  "horse-rear-fall": { horse: [[0, LEVEL], [0.3, [0, -0.03, 0], [5, 0, 0]], [0.85, ...rears(HOOVES, 42)], [1.1, ...rears(HOOVES, 47)], [1.35, ...rears(HOOVES, 44)], [1.85, [0, 0, 0.1], [3, 0, 0]], [2.6, [0, 0, 0.7], [0, 0, 0]], [3.4, [0, 0, 1.1], [0, 0, 0]]] },

  // The bat meets it at 1 second.
  "baseball-hit": { baseball: [...flies(0.55, [-0.72, 1.35, 8], 1, [-0.72, 1.07, 0.74]), ...flies(1.05, [-0.6, 1.25, 1.8], 1.9, [2.5, 5, 13])] },
  "baseball-miss": { baseball: [...flies(0.4, [-0.72, 1.35, 8], 0.95, [-0.75, 0.8, -0.8]), [1.2, [-0.75, 0.05, -2.6]], [3.4, [-0.75, 0.05, -3.4]]] },
  "basketball-bounce": { basketball: [[0, [-0.3, 0.86, 0.34]], [0.1, [-0.3, 0.76, 0.34]], ...flies(0.12, [-0.3, 0.72, 0.34], 0.28, [-0.3, 0.12, 0.36]).filter((_, i, { length }) => i === 0 || i === length - 1), [0.44, [-0.3, 0.6, 0.35]], [0.58, [-0.3, 0.82, 0.34]], [LOOPS.bounce, [-0.3, 0.86, 0.34]]] },
  // It leaves the fingers at 1.05 seconds, and goes through a hoop that is 3 m high.
  "basketball-shoot": { basketball: [...flies(1.05, [-0.08, 2.32, 0.42], 2.05, [0, 3.05, 4]), [2.25, [0, 2.3, 4.05]], [2.5, [0, 0.12, 4.1]], [2.75, [0, 0.8, 4.2]], [3, [0, 0.12, 4.3]], [3.4, [0, 0.12, 4.5]]] },

  // The lid turns around the far edge of the box.
  "open-box": { lid: [[0, LID], [0.75, LID], [1.2, LID, [55, 0, 0]], [1.55, LID, [112, 0, 0]], [1.68, LID, [104, 0, 0]], [1.8, LID, [108, 0, 0]]] },
  "close-box": { lid: [[0, LID, [108, 0, 0]], [0.6, LID, [108, 0, 0]], [0.95, LID, [60, 0, 0]], [1.25, LID, [8, 0, 0]], [1.32, LID]] },
  "put-in-box": { lid: [[0, LID, [108, 0, 0]]] },
  "use-till": { drawer: [[0, DRAWER], [1.95, DRAWER], [2.1, [DRAWER[0], DRAWER[1], DRAWER[2] - 0.2]], [3.15, [DRAWER[0], DRAWER[1], DRAWER[2] - 0.2]], [3.35, DRAWER]] },

  "skate-ride": { board: [[0, LEVEL, [0, 0, -2]], [1.5, LEVEL, [0, 1, 3]], [3, LEVEL, [0, 0, -2]]] },
  "skate-push": { board: [[0, LEVEL], [0.7, [0, 0, 0.05]], [1.4, LEVEL]] },
  "skate-jump": { board: [[0, LEVEL], [0.42, LEVEL], [0.52, [0, 0.12, 0], [-32, 0, 0]], [0.68, [0, 0.42, 0], [-16, 0, 0]], [0.8, [0, 0.52, 0], [0, 0, 0]], [0.92, [0, 0.42, 0], [2, 0, 0]], [1.1, LEVEL], [1.8, LEVEL]] },
  "skate-kickflip": { board: [[0, LEVEL], [0.42, LEVEL], [0.52, [0, 0.12, 0], [-30, 0, 0]], [0.62, [0, 0.3, 0], [-12, 0, 70]], [0.75, [0, 0.44, 0], [0, 0, 220]], [0.88, [0, 0.42, 0], [0, 0, 345]], [0.95, [0, 0.35, 0], [0, 0, 360]], [1.12, [0, 0, 0], [0, 0, 360]], [1.8, [0, 0, 0], [0, 0, 360]]] },
  "skate-jump-to-grind": {
    board: [[0, LEVEL], [0.42, LEVEL], [0.52, [0, 0.12, 0], [-32, 0, 0]], [0.7, [0, 0.48, 0], [-10, 0, 0]], [0.8, [0, 0.52, 0]], [0.95, [0, ON_RAIL, 0]], [1.3, [0, ON_RAIL, 0]]],
    rail: passes(SPEEDS.board, 1.85, 1.3),
  },
  "skate-grind": { board: [[0, [0, ON_RAIL, 0], [0, 0, -2]], [0.5, [0, ON_RAIL, 0], [0, 1.5, 2]], [1, [0, ON_RAIL, 0], [0, 0, -2]]], rail: [[0, LEVEL]] },
  "skate-grind-land": {
    board: [[0, [0, ON_RAIL, 0]], [0.3, [0, ON_RAIL, 0]], [0.4, [0, ON_RAIL + 0.08, 0], [-14, 0, 0]], [0.52, [0, ON_RAIL + 0.1, 0]], [0.78, LEVEL], [1.4, LEVEL]],
    rail: passes(SPEEDS.board, -0.6, 1.4),
  },
  // It stops at a stone, and rolls off upside down.
  "skate-fall": { board: [[0, LEVEL], [0.35, [0, 0, 0.95]], [0.45, [0, 0.02, 1.15], [6, 0, 0]], [0.6, [0.1, 0.12, 1], [-20, 10, 40]], [0.85, [0.35, 0.14, 0.7], [0, 40, 180]], [1.3, [0.5, 0.12, 0.55], [0, 60, 180]], [3.6, [0.5, 0.12, 0.55], [0, 60, 180]]] },

  "car-hit-front": hits(180),
  "car-hit-behind": hits(0),
  "car-hit-left": hits(-90),
  "car-hit-right": hits(90),
  "pick-up-bike-left": pickedUp(1),
  "pick-up-bike-right": pickedUp(-1),
  "bicycle-wheelie": { bicycle: [[0, LEVEL], [0.4, LEVEL, [0, 0, 0]], [0.8, ...rears(REAR_AXLE, 26)], [1.2, ...rears(REAR_AXLE, 34)], [1.6, ...rears(REAR_AXLE, 30)], [2, ...rears(REAR_AXLE, 35)], [2.4, ...rears(REAR_AXLE, 29)], [2.75, ...rears(REAR_AXLE, 12)], [2.95, LEVEL], [3.4, LEVEL]] },
  "bicycle-wheelie-fail": { bicycle: [[0, LEVEL], [0.4, LEVEL], [0.8, ...rears(REAR_AXLE, 34)], [1.1, ...rears(REAR_AXLE, 58)], [1.35, ...rears(REAR_AXLE, 74, [0, 0, 0.35])], [1.75, [0, 0.3, 1.1], [-46, 0, 12]], [2.1, [-0.05, 0.05, 1.6], [0, -10, 40]], [2.4, [-0.25, 0.1, 1.85], [0, -16, 82]], [3.8, [-0.25, 0.1, 1.85], [0, -16, 82]]] },
  "bicycle-lose-balance": { bicycle: [[0, LEVEL], [0.35, [0.03, 0, 0], [0, 10, 9]], [0.75, [-0.05, 0, 0], [0, -14, -13]], [1.15, [0.05, 0, 0], [0, 16, 15]], [1.55, [-0.05, 0, 0], [0, -9, -10]], [1.9, [0.02, 0, 0], [0, 5, 5]], [2.3, [0, 0, 0], [0, -2, -2]], [2.7, LEVEL]] },
  "bicycle-jump": {
    bicycle: [[0, LEVEL], [0.3, LEVEL], [0.55, [0, 0.32, 0], [-20, 0, 0]], [0.7, [0, 0.72, 0], [-18, 0, 0]], [0.95, [0, 1.12, 0], [-6, 0, 0]], [1.2, [0, 0.8, 0], [8, 0, 0]], [1.45, [0, 0.02, 0], [2, 0, 0]], [2.2, LEVEL]],
    ramp: passes(SPEEDS.bicycle, 0.4, 2.2),
  },
  "bicycle-open-stand": { bicycle: [[0, [-0.42, 0, 0.1]], [1.1, [-0.42, 0, 0.1]], [1.5, [-0.42, 0, 0.1], [0, 0, -5]], [2.2, [-0.42, 0, 0.1], [0, 0, -5]]] },
  "bicycle-close-stand": { bicycle: [[0, [-0.42, 0, 0.1], [0, 0, -5]], [0.35, [-0.42, 0, 0.1], [0, 0, -5]], [0.7, [-0.42, 0, 0.1]], [2, [-0.42, 0, 0.1]]] },
} as const satisfies Record<string, Record<string, Path>>;

/** Degrees that the lid of a tank is open after some seconds of an animation, as in source/turrets.mjs. */
const LID_PUSHED: Turns = [[0, 0], [0.4, 0], [0.6, 12], [0.85, 45], [1.15, 100]];
const LID_TAKEN: Turns = [[0, 0], [4.75, 0], [4.9, 12], [5.1, 40], [5.25, 62], [5.45, 100], [7.95, 100], [8.15, 60], [8.4, 0]];
const quicker = (turns: Turns): Turns => turns.map(([at, degrees]) => [at / HURRIES.tank, degrees]);
export const LIDS = {
  "tank-open-lid": LID_PUSHED,
  "tank-close-lid": [[0, 100], [0.95, 100], [1.2, 70], [1.45, 35], [1.7, 0]],
  "tank-get-out": LID_PUSHED,
  "tank-get-in": LID_TAKEN,
  "tank-get-out-fast": quicker(LID_PUSHED),
  "tank-get-in-fast": quicker(LID_TAKEN),
} as const satisfies Record<string, Turns>;
/** How far something is turned after some seconds, straight from one moment to the next. */
export function turnAlong(turns: Turns, seconds: number): number {
  const next = turns.findIndex(([at]) => at > seconds);
  if (next < 0) return turns[turns.length - 1][1];
  if (next === 0) return turns[0][1];
  const [[from, a], [to, b]] = [turns[next - 1], turns[next]];
  return a + ((b - a) * (seconds - from)) / (to - from);
}
