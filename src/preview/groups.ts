import type { AnimationPart } from "../animation";
import { type Library, offered } from "./actors";
import type { Branch, Choice } from "./panel";

/** Words in the name of an animation, and the headings that it is under because of them, from the outside in. */
type Rule = readonly [words: RegExp, ...headings: string[]];

/** In all of these lists the first that fits counts, and their order is that of the menu. */
const HITS: readonly Rule[] = [
  [/^hit-head/, "Head"], [/^hit-chest/, "Chest"], [/^hit-shoulder-left/, "Left shoulder"], [/^hit-shoulder-right/, "Right shoulder"], [/^hit-leg-left/, "Left leg"], [/^hit-leg-right/, "Right leg"], [/^hit-/, "Elsewhere"],
];
/** What else happens to somebody, whatever part of the body it moves. */
const REACTIONS: readonly Rule[] = [
  [/^shot-/, "Shot down"],
  [/^near-miss-front/, "Near misses", "Front"], [/^near-miss-behind/, "Near misses", "Behind"], [/^near-miss-left/, "Near misses", "Left"], [/^near-miss-right/, "Near misses", "Right"],
  [/^car-hit|^run-down/, "Hit by a vehicle"],
  [/tasered/, "Tasered"],
  [/grenade-(left|right)$|^blinded|^ears-ringing|gas$|^on-fire|^stop-drop|^brace-for/, "Blasts, gas and fire"],
  [/flinch/, "Startled", "Flinches"], [/^shocked|^startled|startled$|^double-take|^duck-scared|^scared-trip|^freeze-panic/, "Startled", "Shocks"],
  [/^alerted|^spot-/, "Alerted"],
];
const VEHICLES = ["Situational", "Vehicles"] as const;
const BIKES: readonly Rule[] = ([["bicycle", "Bicycle"], ["motorbike", "Motorbike"], ["dirt-bike", "Dirt bike"], ["cruiser", "Cruiser"], ["scooter", "Scooter"]] as const).map(([word, heading]) => [new RegExp(`-${word}(-|$)|^${word}`), ...VEHICLES, "Bikes", heading]);
const seated = (word: string, heading: string): readonly Rule[] => [
  [new RegExp(`^get-(in|out).*-${word}`), ...VEHICLES, heading, "Get in and out"], [new RegExp(`^(open|close)-${word}-door`), ...VEHICLES, heading, "Doors"], [new RegExp(`^aim-from-${word}`), ...VEHICLES, heading, "Aim out"],
  [new RegExp(`^lean-.*-${word}`), ...VEHICLES, heading, "Lean in and out"], [new RegExp(`^drag-out-of-${word}(?!-right)`), ...VEHICLES, heading, "Drag out, left door"], [new RegExp(`^drag-out-of-${word}`), ...VEHICLES, heading, "Drag out, right door"], [new RegExp(`^(?!phone).*-${word}$`), ...VEHICLES, heading, "Inside"],
];
/** What needs something around somebody or in their hands, other than a weapon that anybody can have, for any part of the body and any number of people. */
const SITUATIONS: readonly Rule[] = [
  [/^(put-in|pull-from)-vehicle|^shove-into-box|body-(into|in|out)-/, "Situational", "Bodies and captives"],
  [/^handcuffed|-cuffs$/, "Situational", "Handcuffed"],
  [/^bang-on-car|^lying-in-boot|boot$|bonnet|^inspect-engine|^repair|^refuel|^change-tyre/, ...VEHICLES, "Boot, bonnet and repairs"],
  [/^drive-car/, ...VEHICLES, "Car", "Inside"], [/^drive$/, ...VEHICLES, "Humvee", "Inside"], ...seated("car", "Car"), ...seated("vehicle", "Humvee"), ...BIKES, [/^(fall|kick|pick).*-bike/, ...VEHICLES, "Bikes", "Fall and pick up"],
  [/^tank/, ...VEHICLES, "Tank"], [/^helicopter|^man-door-gun|^fire-door-gun|^rope|^slide-rope/, ...VEHICLES, "Helicopter and rope"], [/turret|truck-gun/, ...VEHICLES, "Mounted guns"], [/^horse/, ...VEHICLES, "Horse"], [/^skate/, ...VEHICLES, "Skateboard"],
  [/^drunk-carry/, "Situational", "Things", "Carry"], [/^drunk|drunk$|^table-drunk/, "Situational", "Drunk"],
  [/garage/, "Situational", "Doors and windows", "Garage door"], [/sliding-(door|lock)/, "Situational", "Doors and windows", "Sliding door"], [/tilt-door/, "Situational", "Doors and windows", "Tilting door"], [/window/, "Situational", "Doors and windows", "Windows"], [/door|keyhole|pick-lock/, "Situational", "Doors and windows", "Door"],
  [/^stairs/, "Situational", "Stairs and ladders", "Stairs"], [/^escalator/, "Situational", "Stairs and ladders", "Escalator"], [/^ladder/, "Situational", "Stairs and ladders", "Ladder"],
  [/^torch/, "Situational", "Things", "Torch"],
  [/^ledge/, "Situational", "Walls and fences", "Ledge"], [/^abseil|^climb|^vault|over-wall|^boost-up|^pull-up-wall/, "Situational", "Walls and fences", "Climb"], [/^squeeze-(left|right)|^press-flat|^corner-dive|^balance|^crawl-under/, "Situational", "Walls and fences", "Squeeze and balance"], [/^(lean-on|knock)-wall|^slump-down|^sit-wounded/, "Situational", "Walls and fences", "Against a wall"],
  [/corner/, "Situational", "Cover", "Corners"], [/^crouch-(to-)?(cover|peek|shuffle)/, "Situational", "Cover", "Crouching"], [/^(run-to-)?(cover|peek|shuffle)-(left|right)/, "Situational", "Cover", "Standing"],
  [/^drink|^eat|cigarette|^smoke|^cheers/, "Situational", "Things", "Eat, drink and smoke"],
  [/^hide|hide$|^stuck-in-box|^duck-into/, "Situational", "Hiding places"],
  [/^table|^plan-at/, "Situational", "Furniture", "Table"], [/chair|^sit$|^sit-down|^stand-up/, "Situational", "Furniture", "Chair"], [/toilet-sit|onto-toilet|^pee-|^wet/, "Situational", "Furniture", "Toilet"], [/tv$/, "Situational", "Furniture", "Television"], [/bed$/, "Situational", "Furniture", "Bed"],
  [/^clerk|till$|^pay/, "Situational", "Work", "Shop"], [/trolley$|trolley-(left|right)$/, "Situational", "Things", "Shopping trolley"], [/^bartender/, "Situational", "Work", "Bar"], [/fridge|microwave/, "Situational", "Work", "Kitchen"], [/switch|power|aircon/, "Situational", "Work", "Switches"],
  [/animal|poo$/, "Situational", "Animals"],
  [/^carry(?!-body)|leash/, "Situational", "Things", "Carry"], [/groceries/, "Situational", "Things", "Groceries"], [/^(?!shadow).*box$/, "Situational", "Things", "Boxes"], [/^(pick-up|place)-(item|small)/, "Situational", "Things", "Pick up and put down"], [/^(throw-underarm|toss-sidearm)/, "Situational", "Things", "Throw"],
  [/mask/, "Situational", "Things", "Mask"], [/binoculars|photo|film|letter|coin|flare|drone|^bandage(?!-leg)/, "Situational", "Things", "Use"],
  [/launcher/, "Situational", "Weapons", "Launcher"], [/^man-gun|^reload-belt|mortar/, "Situational", "Weapons", "Machine gun and mortar"], [/mine|tripwire|charge$|wire$|explosive|detonator|sandbag/, "Situational", "Weapons", "Mines, wire and sandbags"],
  [/^baseball/, "Situational", "Sport", "Baseball"], [/^basketball/, "Situational", "Sport", "Basketball"],
];
/** More than one person. */
const GROUP: readonly Rule[] = [
  [/^(open-)?handcuff/, "Arrests", "Handcuffs"], [/captive/, "Arrests", "Captives"], [/^arrest|^search|papers/, "Arrests", "Stop and search"],
  [/^choke/, "Fights", "Chokes"], [/stab|^cut-throat/, "Fights", "Stabs"], [/^strike/, "Fights", "Strikes"], [/^punch|^tackle|^spar|^push-away|^grab/, "Fights", "By hand"],
  [/body-shoulder/, "Bodies", "On the shoulder"], [/^(tap|inspect|kick)-/, "Bodies", "Check"], [/body/, "Bodies", "Carry and drag"],
  [/^treat|compressions|friend$|^comfort|^help/, "Care"],
  [/around/, "Make way"],
  [/^/, "Friends"],
];
const UPPER: readonly Rule[] = [
  [/^(aim|hold|ready|draw)-/, "Weapons", "Hold and aim"], [/^reload|magazine|jam$|bolt$|silencer|^clean-rifle|^dry-fire/, "Weapons", "Reload and care"], [/^blind-fire|^throw/, "Weapons", "Fire and throw"], [/^swing|^stab/, "Weapons", "Strike"],
  [/^signal-(point|come|move)/, "Signals", "Directions"], [/^signal-(one|two|three|many|countdown)/, "Signals", "Numbers"], [/^signal/, "Signals", "Orders"],
  [/^hands-/, "Give up"], [/^threaten|^demand|^order|^yell|^lower-gun/, "Talk and gestures", "Threats and demands"], [/^phone|^radio|^call|^talk|^shout|^beg|^plead/, "Talk and gestures", "Speak"], [/^nod|^thumbs|^up-yours|^no-way|^shrug|^damn|^point|shoulder$|^cup-ear/, "Talk and gestures", "Gestures"],
  [/^cry|^cower|^cover-face|^listen/, "Feelings"], [/^/, "Habits"],
];
const LOWER: readonly Rule[] = [[/^hands-/, "Give up"], [/^idle|^crouch$/, "Stand and crouch"], [/^/, "Walk and run"]];
const FULL: readonly Rule[] = [
  [/^crawl|^dive-to-crawl|^roll/, "Move", "Crawl and roll"], [/^swim|^wade|^cannonball/, "Move", "Swim"], [/slope|^falling/, "Move", "Fall and slide"],
  [/^aim-prone/, "Fight", "Aim lying down"], [/^blind-fire|gun/, "Fight", "Guns"], [/knife/, "Fight", "Knife"], [/^cautious|^peek|^study|^draw-in|^give-up|grenade/, "Fight", "Scout"],
  [/^surrender/, "Give up", "Surrender"], [/^hands-/, "Give up", "Hands up"],
  [/^wake|^doze/, "Lie and sleep", "Sleep and wake up"], [/^fetal/, "Lie and sleep", "Curled up"], [/^lying|^lie-|^trip-get|^fall-flat/, "Lie and sleep", "On the ground"],
  [/^bandage|^pain|painkiller|tourniquet|^reach-for-help|^wince/, "Wounded"],
  [/^dance/, "Free time", "Dance"], [/^shadow|^push-ups|^sit-ups|^squats|^jumping|^stretch|^meditate/, "Free time", "Exercise"], [/^boo$|^laugh|^hold-laugh|^air-guitar|^slap|^fart|^look-thumbs|^kick-ground/, "Free time", "Fun"],
  [/disguise|guard|^stand-at|^salute/, "Duty"],
  [/^/, "Habits"],
];
/** What each part of the body is called, and how its animations are sorted. */
const BODY: Readonly<Record<AnimationPart, readonly [heading: string, rules: readonly Rule[]]>> = {
  torso: ["Upper torso", UPPER], legs: ["Lower torso", LOWER], whole: ["Full torso", FULL], hit: ["Hits", []],
};

/** Animations as branches of a menu: what somebody does, by the part of the body or else by the things that it needs, and what happens to them, and apart from that where they are hit. */
export function grouped(library: Library, choice: (animation: string, part: AnimationPart) => Choice, without: ReadonlySet<string> = new Set()): { readonly actions: readonly Branch[]; readonly hits: readonly Branch[] } {
  const names = offered(library);
  const [actions, hits]: { title: string; order: number; choices: Choice[]; branches: typeof actions }[][] = [[], []];
  const put = (branches: typeof actions, [title, ...inside]: readonly string[], order: number, added: Choice): void => {
    let branch = branches.find((it) => it.title === title);
    if (!branch) branches.push((branch = { title, order, choices: [], branches: [] }));
    branch.order = Math.min(branch.order, order);
    if (inside.length > 0) put(branch.branches, inside, order, added);
    else branch.choices.push(added);
  };
  const sort = (branches: typeof actions): void => {
    branches.sort((a, b) => a.order - b.order);
    for (const branch of branches) sort(branch.branches);
  };
  const fitting = (rules: readonly Rule[], name: string): number => rules.findIndex(([words]) => words.test(name));
  (["torso", "legs", "whole", "hit"] as const).forEach((part, k) => {
    for (const name of names(part).sort()) {
      if (without.has(name)) continue;
      const added = choice(name, part);
      const hit = fitting(HITS, name);
      if (hit >= 0) {
        const [, ...where] = HITS[hit];
        put(hits, where, hit, added);
        continue;
      }
      const reaction = fitting(REACTIONS, name);
      if (reaction >= 0) {
        const [, ...what] = REACTIONS[reaction];
        // They come last.
        put(actions, ["Reactions", ...what], 10_000 + reaction, added);
        continue;
      }
      const situation = fitting(SITUATIONS, name);
      if (situation >= 0) {
        const [, ...where] = SITUATIONS[situation];
        put(actions, where, 9500 + situation, added);
        continue;
      }
      const isGroup = library.partnersOf(name).length > 0;
      const [heading, rules] = isGroup ? ["Group", GROUP] as const : BODY[part];
      const order = fitting(rules, name);
      const [, ...headings] = rules[order];
      // Groups come after all of what one person does.
      put(actions, [heading, ...headings], (isGroup ? 9 : k) * 1000 + order, added);
    }
  });
  sort(actions);
  sort(hits);
  return { actions, hits };
}
