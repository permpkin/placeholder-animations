// What hands do with a gun besides holding, aiming and reloading it: what goes wrong with it, others to pick up, and larger ones.
import { AIMED, around, LOWERED, onGun, POUCH, READY, SHOULDERED, sighted, SIGHTED, under } from "./basics.mjs";
import { BENDS, BENT, hand, kneeling, KNEELS, rests, UPRIGHT, upper, whole } from "./moments.mjs";
import { add, keys, make, smooth, track, wave, world } from "./rig.mjs";
import { gunUntil, LOOSE } from "./together.mjs";

const HELD = { ...READY, up: [0, 1, 0] };
/** Tilted to the left before the chest, so that the eyes can see its side. */
const OPEN = { at: [-0.12, 1.2, 0.18], along: [0.42, 0.22, 0.87], up: [-0.35, 1, 0], elbow: READY.elbow };
const shifted = (gun, by) => ({ ...gun, at: add(gun.at, by) });
/** Both hands on a rifle, with the shoulders turned to it. `moves` are how far it nods, looks and tilts the head on top, and `sights` how much of it is as behind the sights. */
function onRifle(name, seconds, guns, left, moves, facts = {}, sights = () => 0) {
  const [gun, hand_, head] = [track(...guns), track(...left), keys(...moves)];
  make(name, { part: "torso", seconds, blend: 0.15, ...facts }, (time) => {
    const [nod, look, tilt] = head(time);
    const body = sighted(sights(time));
    return { ...body, neck: add(body.neck, [nod * 0.4, look * 0.4, tilt * 0.4]), head: add(body.head, [nod * 0.6, look * 0.6, tilt * 0.6]), gun: gun(time), leftHand: hand_(time) };
  });
}
const NONE = [0, 0, 0];
const bolt = { ...under(OPEN, [0.05, 0.08, 0.02]), palm: [-0.8, -0.4, 0.2] };
const bolted = { ...bolt, at: add(bolt.at, [-0.03, 0, -0.09]) };
const magazine = under(OPEN, [0, -0.1, 0.15]);

{
  // Slaps the magazine from below, pulls the bolt, looks into the gun, and pulls it once more. Then it works.
  const below = { ...magazine, at: add(magazine.at, [0.03, -0.13, -0.02]), fist: "flat" };
  const hit = { ...magazine, fist: "flat" };
  onRifle("clear-jam", 3, [[0, HELD], [0.3, OPEN], [0.6, OPEN], [0.68, shifted(OPEN, [0, 0.035, 0])], [0.8, OPEN], [1.18, shifted(OPEN, [0.01, 0, -0.03])], [1.3, OPEN], [2.05, shifted(OPEN, [0, 0.05, 0.02])], [2.2, shifted(OPEN, [0.01, 0, -0.04])], [2.4, OPEN], [3, HELD]],
    [[0, under(HELD)], [0.35, below], [0.52, below], [0.62, hit], [0.72, hit], [1, bolt], [1.15, bolted], [1.28, bolt], [1.5, { ...bolt, at: add(bolt.at, [0.08, -0.03, 0]) }], [1.95, bolt], [2.12, bolted], [2.24, bolt], [3, under(HELD)]],
    [[0, NONE], [0.3, [22, 8, 0]], [1.3, [22, 8, 0]], [1.6, [32, 12, -8]], [1.95, [32, 12, -8]], [2.25, [18, 6, 0]], [2.6, [-4, 0, 0]], [3, NONE]]);
}
{
  // Pulls the trigger twice, and nothing happens. Then it looks at the gun as if that had said something.
  const click = shifted(SHOULDERED, [0, -0.012, -0.012]);
  const stared = { at: [-0.06, 1.3, 0.24], along: [0.6, 0.35, 0.7], up: [-0.6, 0.8, 0], elbow: READY.elbow };
  const guns = [[0, SHOULDERED], [0.2, SHOULDERED], [0.26, click], [0.36, SHOULDERED], [0.6, SHOULDERED], [0.66, click], [0.76, SHOULDERED], [0.95, SHOULDERED], [1.25, stared], [1.45, shifted(stared, [0, 0.03, 0])], [1.55, shifted(stared, [0, -0.02, 0])], [1.65, shifted(stared, [0, 0.03, 0])], [1.8, stared], [2.2, HELD]];
  onRifle("dry-fire", 2.2, guns, guns.map(([time, gun]) => [time, under(gun)]), [[0, NONE], [0.8, NONE], [1.2, [14, 8, 0]], [1.75, [14, 8, -6]], [1.95, [-6, -8, 0]], [2.2, NONE]], {}, (time) => 1 - smooth(0.95, 1.25)(time));
}
{
  // Takes the magazine out, weighs it, looks into it, and knocks it back in.
  const out = { ...magazine, at: add(magazine.at, [0.08, -0.12, 0]) };
  const seen = hand([0.13, 1.36, 0.28], [-0.35, 0.8, 0.4], [-0.6, 0, -0.8], [0.8, -1, 0], 45);
  onRifle("check-magazine", 3.2, [[0, HELD], [0.35, OPEN], [2.35, OPEN], [2.43, shifted(OPEN, [0, 0.03, 0])], [2.6, OPEN], [3.2, HELD]],
    [[0, under(HELD)], [0.4, magazine], [0.55, magazine], [0.75, out], [1.1, seen], [1.3, { ...seen, at: add(seen.at, [0, 0.03, 0]) }], [1.4, { ...seen, at: add(seen.at, [0, -0.01, 0]) }], [1.75, seen], [2.1, out], [2.36, magazine], [2.6, magazine], [3.2, under(HELD)]],
    [[0, NONE], [0.4, [22, 8, 0]], [0.8, [18, 8, 0]], [1.1, [10, 6, 0]], [1.8, [10, 8, -6]], [2.1, [22, 8, 0]], [2.6, [14, 4, 0]], [3.2, NONE]]);
}
{
  // The one that it puts away is gone from the hands when either of these begins. The pistol is at the right hip, and the rifle hangs at the side.
  const holster = { at: [-0.23, 1.0, 0.03], along: [0.05, -1, 0.15], up: [0, 0.15, 1], elbow: [-0.9, -0.2, -0.9] };
  const low = { ...LOWERED, up: [0, 1, 0] };
  const drawn = { at: [-0.2, 1.16, 0.2], along: [0, -0.2, 1], up: [0, 1, 0], elbow: [-0.7, -1, -0.5] };
  const aimed = { ...AIMED, up: [0, 1, 0] };
  const pistol = track([0, holster], [0.18, holster], [0.38, drawn], [0.6, aimed], [0.7, aimed]);
  const joins = track([0, LOOSE.leftHand], [0.35, hand([0.12, 1.2, 0.26], [-0.6, 0.1, 0.8], [-0.7, 0, -0.6], [0.7, -1, 0], 30)], [0.58, around(aimed)], [0.7, around(aimed)]);
  const looks = keys([0, [0, 0]], [0.15, [10, -16]], [0.4, [2, -4]], [0.6, [0, 0]]);
  make("draw-pistol", { part: "torso", seconds: 0.7, blend: 0.1 }, (time) => {
    const [nod, look] = looks(time);
    return { spine: [2, look * 0.2, 0], chest: [2, look * 0.3, 0], neck: [nod * 0.4, look * 0.3, 0], head: [nod * 0.6, look * 0.4, 0], gun: pistol(time), leftHand: joins(time) };
  });
  const side = { at: [-0.24, 1.08, 0.12], along: [0.1, -0.85, 0.5], up: [0, 0.5, 0.85], elbow: [-0.8, -0.6, -0.8] };
  const rifle = track([0, side], [0.42, side], [0.8, HELD], [0.95, HELD]);
  const holds = track([0, around(low)], [0.35, LOOSE.leftHand], [0.75, under(HELD)], [0.95, under(HELD)]);
  const turns = keys([0, [8, -10, 0]], [0.3, [14, -14, 0]], [0.55, [6, -4, 0.6]], [0.85, [0, 0, 1]]);
  make("draw-rifle", { part: "torso", seconds: 0.95, blend: 0.12, gun: [[0, "side"], [0.42, "right"]] }, (time) => {
    const [nod, look, t] = turns(time);
    return { spine: [2, -10 * t, 0], chest: [2, -16 * t, 0], neck: [nod * 0.4, 10 * t + look * 0.4, 0], head: [nod * 0.6, 16 * t + look * 0.6, 0], gun: rifle(time), leftHand: holds(time) };
  });
}
{
  // Looks down at a gun, picks it up, turns it over once, and keeps it. It lies where a gun is that somebody dropped, across the way.
  const lies = world({ at: [-0.12, 0.06, 0.42], along: [0.95, 0, 0.3], up: [0.1, 0.4, -0.9], elbow: [-1, 0.5, -0.4] });
  const lifted = { at: [-0.14, 1.18, 0.28], along: [0.75, 0.1, 0.65], up: [-0.5, 0.85, 0], elbow: [-0.8, -1, -0.2] };
  const over = { ...lifted, along: [0.8, 0.2, 0.55], up: [0.6, 0.8, 0] };
  const reach = hand([-0.12, 0.13, 0.36], [0.3, -0.6, 0.7], [0, -0.6, -0.7], [-1, 0.4, -0.4], 40);
  const on = track([1.05, lies], [1.1, lies]);
  const inHand = track([1.1, { ...lifted, at: [-0.16, 0.98, 0.42] }], [1.7, lifted], [2, lifted], [2.35, over], [2.7, over], [3.2, HELD]);
  whole("take-gun", 3.2, {
    place: [[0, [0, 0.84, 0]], [0.35, [0, 0.82, 0.02]], [0.95, BENDS], [1.15, BENDS], [1.75, [0, 0.82, 0]], [3.2, [0, 0.84, 0]]],
    moves: [[0, [0, 1, 0, 0, 0]], [0.35, [4, 5, 18, -8, 0]], [0.95, BENT], [1.15, BENT], [1.75, [4, 5, 14, 0, 0]], [2.7, [0, 3, 16, 4, 0]], [3.2, [0, 1, 0, 0, 0]]],
    leftFoot: kneeling(1.15).leftFoot, rightFoot: kneeling(1.15).rightFoot,
    right: [[0, LOOSE.rightHand], [0.5, LOOSE.rightHand], [0.95, world(reach)], [1.1, world(reach)]],
    left: [[0, LOOSE.leftHand], [1.3, LOOSE.leftHand], [1.7, under(lifted)], [2, under(lifted)], [2.35, under(over)], [2.7, under(over)], [3.2, under(HELD)]],
    more: (time) => (time < 1.05 ? {} : { gun: time < 1.1 ? on(time) : inHand(time) }),
  }, { gun: [[0, "side"], [1.05, "right"]] });
}

// -- Other guns --------------------------------------------------------------

{
  // Four shells, one by one, from the belt into the tube below the barrel. Then the pump goes back and ahead.
  const seconds = 4.6;
  const low = { at: [-0.12, 1.2, 0.18], along: [0.42, 0.12, 0.9], up: [0.45, 0.9, 0], elbow: READY.elbow };
  const port = under(low, [0.01, -0.05, 0.1]);
  const shell = (time) => [[time, POUCH], [time + 0.12, POUCH], [time + 0.42, { ...port, at: add(port.at, [0.04, -0.04, -0.05]) }], [time + 0.55, port], [time + 0.62, port]].map(([at, it]) => [at, { elbow: [0.6, -1, -0.4], ...it }]);
  const pump = (back) => under(HELD, [0, 0.02, back ? 0.17 : 0.28]);
  const jolts = [0, 1, 2, 3].flatMap((i) => [[0.35 + i * 0.8 + 0.4, low], [0.35 + i * 0.8 + 0.55, shifted(low, [0, 0.015, 0.015])], [0.35 + i * 0.8 + 0.7, low]]);
  onRifle("reload-shotgun", seconds, [[0, HELD], [0.35, low], ...jolts, [3.75, HELD], [3.95, HELD], [4.05, shifted(HELD, [0, 0.02, -0.02])], [4.25, HELD], [seconds, HELD]],
    [[0, under(HELD)], [0.05, under(HELD)], ...[0, 1, 2, 3].flatMap((i) => shell(0.35 + i * 0.8)), [3.85, pump(false)], [4, pump(true)], [4.12, pump(true)], [4.25, pump(false)], [seconds, under(HELD)]],
    [[0, NONE], [0.4, [20, 4, 0]], [1.6, [20, 6, 0]], [1.9, [-2, -10, 0]], [2.3, [-2, 0, 0]], [2.6, [20, 6, 0]], [3.6, [18, 4, 0]], [3.9, [-2, 0, 0]], [seconds, NONE]]);
}
{
  // Behind the machine gun of guns.mjs: opens its lid, takes the end of the old belt out, lays a new one in, shuts the lid with a blow and pulls the bolt.
  const seconds = 5;
  const lid = (up = 0) => world(hand([0.04, 1.0 + up * 0.7, 0.5 - up * 0.2], [-0.7, 0.1, 0.7], [0, -1, 0], [1, 0, -0.3], 10));
  const box = world(hand([0.26, 0.86, 0.5], [-0.5, -0.6, 0.6], [-0.8, 0.2, 0], [1, 0, -0.4], 45));
  const grip = (m) => world(hand([m * 0.13, 0.9, 0.31], [-m * 0.3, 0.2, 1], [-m, 0, 0.2], [m * 0.9, -0.8, -0.3], 58));
  const belt = world(hand([0.12, 0.99, 0.5], [-0.7, -0.1, 0.6], [0, -1, 0], [1, 0.1, -0.3], 35));
  const cock = (z) => world(hand([-0.14, 0.93, z], [0.4, 0, 0.9], [0.6, -0.7, 0], [-1, -0.3, -0.4], 50));
  whole("reload-belt", seconds, {
    place: [[0, [0, 0.46, -0.06]], [0.5, [0, 0.47, 0]], [4, [0, 0.47, 0]], [seconds, [0, 0.46, -0.06]]],
    moves: [[0, [10, 8, -18, 0, 0]], [0.5, [5, 6, 14, 6, 0]], [1.6, [6, 8, 14, 18, 0]], [2.6, [7, 8, 16, 6, 0]], [3.3, [6, 6, 6, 0, 0]], [4, [14, 10, -10, -6, 0]], [seconds, [10, 8, -18, 0, 0]]],
    leftFoot: [[0, { at: [0.19, 0.095, 0.22], turn: [0, 14], knee: [0.35, 0.3, 1] }]], rightFoot: [[0, { at: [-0.16, 0.17, -0.42], turn: [62, -8], knee: [-0.35, -0.6, 1], toes: -50 }]],
    left: [[0, grip(1)], [0.45, lid()], [0.75, lid(0.14)], [1, box], [1.5, box], [2, belt], [2.5, belt], [2.75, lid(0.14)], [3, lid()], [3.2, lid()], [3.6, grip(1)]],
    right: [[0, grip(-1)], [1.9, grip(-1)], [2.2, world(hand([-0.05, 1.0, 0.5], [0.6, -0.1, 0.7], [0, -1, 0], [-1, 0.1, -0.3], 35))], [2.6, world(hand([-0.05, 1.0, 0.5], [0.6, -0.1, 0.7], [0, -1, 0], [-1, 0.1, -0.3], 35))], [3.4, cock(0.42)], [3.6, cock(0.42)], [3.8, cock(0.27)], [4, cock(0.42)], [4.4, grip(-1)]],
  }, { next: "man-gun", gun: [[0, "side"]] });
}
{
  // The tube lies on the right shoulder. One hand has the grip below it and the other one the front, and a tube goes between both.
  const front = (z = 0.33) => hand([0.0, 1.38, z], [-0.75, 0.2, 0.6], [-0.2, 1, 0], [0.7, -1, 0.1], 48);
  const back = (z = 0.13) => hand([-0.2, 1.36, z], [0.1, 0.7, 0.7], [0.8, 0.3, 0], [-0.6, -1, 0], 55);
  const AIMS = [0, 3, 2, 0, -8];
  upper("aim-launcher", 4, { moves: [[0, AIMS], [2, add(AIMS, [0, -1, 1, 2, 0])], [4, AIMS]], left: [[0, front()]], right: [[0, back()]] }, { repeats: true, blend: 0.4 });
  // The blast comes out at the back, so it only rocks a little, and then the tube sinks.
  upper("fire-launcher", 1.8, { moves: [[0, AIMS], [0.4, add(AIMS, [0, 1, 2, 0, 0])], [0.48, [0, -7, -6, 0, -4]], [0.75, [0, 5, 4, 0, -8]], [1.1, AIMS], [1.45, [0, 0, -8, 0, 0]], [1.8, AIMS]], left: [[0, front()], [0.42, front()], [0.48, front(0.29)], [0.75, front()]], right: [[0, back()], [0.42, back()], [0.48, back(0.09)], [0.75, back()]] }, { blend: 0.1, gun: [[0, "side"]] });
  // Down on a knee, the tube stands before it, a round goes in at the front, and it comes back to the shoulder.
  const held = hand([-0.16, 1.18, 0.24], [0.5, 0.1, 0.85], [0.8, 0.3, 0], [-0.8, -1, 0], 55);
  const round = [hand([0.22, 0.98, -0.02], [0, -0.9, -0.3], [-1, 0, 0], [0.8, 0, -1], 45), hand([0.1, 1.42, 0.36], [-0.6, 0.6, 0.5], [-0.6, -0.4, -0.5], [0.8, -0.8, 0.2], 45), hand([0.06, 1.3, 0.36], [-0.6, 0.4, 0.6], [-0.6, -0.4, -0.5], [0.8, -0.8, 0.2], 45)];
  whole("reload-launcher", 4.4, {
    place: [[0, [0, 0.84, 0]], [0.6, KNEELS], [3.6, KNEELS], [4.4, [0, 0.84, 0]]],
    moves: [[0, AIMS], [0.6, [10, 10, 6, 0, 0]], [1.1, [8, 9, 6, 26, 0]], [1.7, [8, 10, 4, 0, 0]], [2.6, [9, 11, 8, 0, 0]], [3.1, [8, 8, -16, -14, 0]], [3.6, [8, 8, -16, 0, 0]], [4.4, AIMS]],
    ...kneeling(3.6),
    left: [[0, front()], [0.5, hand([0.08, 1.28, 0.32], [-0.75, 0.2, 0.6], [-0.2, 1, 0], [0.7, -1, 0.1], 48)], [1, round[0]], [1.3, round[0]], [1.8, round[1]], [2.05, round[2]], [2.2, round[1]], [2.4, round[2]], [2.7, round[2]], [3.2, front()], [4.4, front()]],
    right: [[0, back()], [0.6, held], [2.7, held], [3.3, back()], [4.4, back()]],
  }, { gun: gunUntil(4.4) });
}
{
  // Keeps the gun at the shoulder, and only the right hand leaves it for the bolt: up, back, ahead and down.
  const seconds = 1.3;
  const gun = track([0, SHOULDERED], [0.25, SHOULDERED], [0.45, { ...SHOULDERED, at: add(SHOULDERED.at, [-0.01, -0.02, -0.02]), up: [-0.15, 1, 0] }], [0.9, { ...SHOULDERED, up: [-0.1, 1, 0] }], [seconds, SHOULDERED]);
  const from = onGun(SHOULDERED, [0, 0, 0]).toArray();
  const at = (x, y, z) => hand(add(from, [x, y, z]), [0.4, 0.2, 0.9], [0.8, -0.5, 0], [-1, -0.2, -0.2], 50);
  const right = track([0, at(-0.05, -0.06, -0.09)], [0.18, at(-0.09, 0.03, -0.05)], [0.3, at(-0.08, 0.07, -0.05)], [0.45, at(-0.1, 0.07, -0.13)], [0.6, at(-0.1, 0.07, -0.13)], [0.75, at(-0.08, 0.07, -0.04)], [0.88, at(-0.09, 0.02, -0.05)], [seconds, at(-0.05, -0.06, -0.09)]);
  const nods = keys([0, [0]], [0.45, [1]], [0.9, [0.6]], [seconds, [0]]);
  make("work-bolt", { part: "torso", seconds, blend: 0.1, gun: [[0, "right"], [0.02, "left-as-is"], [seconds - 0.05, "right"]] }, (time) => {
    const [t] = nods(time);
    return { ...SIGHTED, neck: add(SIGHTED.neck, [t * 2, 0, -t * 4]), head: add(SIGHTED.head, [t * 3, 0, -t * 7]), leftHand: under(gun(time)), ...(time < 0.03 || time > seconds - 0.06 ? { gun: gun(time) } : { rightHand: right(time) }) };
  });
}
for (const [name, isOn] of [["fit-silencer", true], ["remove-silencer", false]]) {
  // The gun points up to the left, and the left hand turns at its end. Then it checks whether that holds.
  const seconds = 3.4;
  const up = { at: [-0.16, 1.12, 0.2], along: [0.62, 0.55, 0.45], up: [-0.6, 0.7, 0], elbow: READY.elbow };
  const muzzle = (turns) => ({ at: add(onGun(up, [0, 0.03, 0.44]).toArray(), [0.0, -0.02, 0]), fingers: [-0.6, 0.5 + turns * 0.5, 0.5], palm: [-0.4, -0.4 + turns, -0.8], elbow: [0.9, -0.8, 0], fist: 45 });
  const twists = [0, 1, 2].flatMap((i) => [[0.95 + i * 0.5, muzzle(-0.3)], [1.2 + i * 0.5, muzzle(0.3)]]);
  const pouch = { elbow: [0.6, -1, -0.4], ...POUCH };
  onRifle(name, seconds, [[0, HELD], [0.4, up], [2.8, up], [seconds, HELD]], [[0, under(HELD)], ...(isOn ? rests([0.35, 0.5, pouch]) : []), ...twists, ...(isOn ? [[2.6, muzzle(0.3)]] : rests([2.5, 2.7, pouch])), [seconds, under(HELD)]],
    [[0, NONE], [0.45, [16, 14, 0]], [1.4, [14, 16, 0]], [1.75, [-2, -20, 0]], [2.1, [14, 16, 0]], [2.7, [12, 14, -8]], [seconds, NONE]]);
}
