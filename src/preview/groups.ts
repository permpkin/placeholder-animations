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
/** More than one person. */
const GROUP: readonly Rule[] = [
  [/^(open-)?handcuff/, "Arrests", "Handcuffs"], [/captive|^put-in-vehicle|^pull-from-vehicle|^shove-into/, "Arrests", "Captives"], [/^arrest|^search|papers/, "Arrests", "Stop and search"],
  [/^drag-out-of-car(?!-right)/, "Drag out", "Car, left door"], [/^drag-out-of-car/, "Drag out", "Car, right door"], [/^drag-out-of-vehicle(?!-right)/, "Drag out", "Humvee, left door"], [/^drag-out-of-vehicle/, "Drag out", "Humvee, right door"],
  [/^choke/, "Fights", "Chokes"], [/stab|^cut-throat/, "Fights", "Stabs"], [/^strike/, "Fights", "Strikes"], [/^punch|^tackle|^spar|^push-away|^grab|over-wall/, "Fights", "By hand"],
  [/body-shoulder/, "Bodies", "On the shoulder"], [/^(tap|inspect|kick)-/, "Bodies", "Check"], [/body/, "Bodies", "Carry and drag"],
  [/^treat|compressions|friend$|^comfort|^help/, "Care"],
  [/around/, "Make way"],
  [/^/, "Friends"],
];
const UPPER: readonly Rule[] = [
  [/^(aim|hold|ready|draw)-(?!leash)/, "Weapons", "Hold and aim"], [/^reload|magazine|jam$|bolt$|silencer|^clean-rifle|^dry-fire/, "Weapons", "Reload and care"], [/^(blind-)?fire|^throw|^toss-sidearm|detonator/, "Weapons", "Fire and throw"], [/^swing|^stab/, "Weapons", "Strike"],
  [/^signal-(point|come|move)/, "Signals", "Directions"], [/^signal-(one|two|three|many|countdown)/, "Signals", "Numbers"], [/^signal/, "Signals", "Orders"],
  [/^threaten|^demand|^order|^yell|^lower-gun/, "Talk and gestures", "Threats and demands"], [/^phone|^radio|^call|^talk|^shout|^beg|^plead/, "Talk and gestures", "Speak"], [/^nod|^thumbs|^up-yours|^no-way|^shrug|^damn|^point|shoulder$|^cup-ear/, "Talk and gestures", "Gestures"],
  [/binoculars|photo|film|letter|coin|flare|mines|^bandage/, "Things", "Use"], [/^eat|^smoke|cigarette/, "Things", "Eat and smoke"], [/^torch/, "Things", "Torch"], [/mask/, "Things", "Mask"], [/carry|leash/, "Things", "Carry"],
  [/^cry|^cower|^cover-face|^listen/, "Feelings"], [/^/, "Habits"],
];
const LOWER: readonly Rule[] = [
  [/^idle|^crouch$/, "Stand and crouch"], [/^aim-from/, "Out of a vehicle"], [/^stairs/, "Stairs and escalators", "Stairs"], [/^escalator/, "Stairs and escalators", "Escalator"], [/^sit|^stand/, "Sit"], [/door/, "Doors"],
  [/corner/, "Cover", "Corners"], [/^crouch.*(cover|peek|shuffle)/, "Cover", "Crouching"], [/cover|peek|shuffle/, "Cover", "Standing"],
  [/^/, "Walk and run"],
];
const BIKES: readonly Rule[] = ([["bicycle", "Bicycle"], ["motorbike", "Motorbike"], ["dirt-bike", "Dirt bike"], ["cruiser", "Cruiser"], ["scooter", "Scooter"]] as const).map(([word, heading]) => [new RegExp(`^(?!dance).*-${word}(-|$)|^${word}`), "Vehicles", "Bikes", heading]);
const seated = (word: string, heading: string): readonly Rule[] => [
  [new RegExp(`^get-(in|out).*-${word}`), "Vehicles", heading, "Get in and out"], [new RegExp(`^(open|close)-${word}-door`), "Vehicles", heading, "Doors"], [new RegExp(`^lean-.*-${word}`), "Vehicles", heading, "Lean in and out"], [new RegExp(`^(?!dance).*-${word}$`), "Vehicles", heading, "Inside"],
];
const FULL: readonly Rule[] = [
  [/^crawl|^dive-to-crawl|^roll/, "Move", "Crawl and roll"], [/^swim|^wade|water$|^cannonball/, "Move", "Swim"], [/^ladder/, "Move", "Ladder"], [/^ledge/, "Move", "Ledge"], [/^abseil|^climb|^vault|^window-dive|^squeeze|slope|^press-flat|^corner-dive|^balance|^falling/, "Move", "Climb, jump and squeeze"],
  [/^bang-on-car|^lying-in-boot|boot$|bonnet|^inspect-engine|^repair|^refuel|^change-tyre/, "Vehicles", "Boot, bonnet and repairs"],
  [/^drive-car/, "Vehicles", "Car", "Inside"], [/^drive$/, "Vehicles", "Humvee", "Inside"], ...seated("car", "Car"), ...seated("vehicle", "Humvee"), ...BIKES, [/^(fall|kick|pick).*-bike/, "Vehicles", "Bikes", "Fall and pick up"],
  [/^tank/, "Vehicles", "Tank"], [/^helicopter|^man-door-gun|^fire-door-gun|^rope|^slide-rope/, "Vehicles", "Helicopter and rope"], [/turret|truck-gun/, "Vehicles", "Mounted guns"], [/^horse/, "Vehicles", "Horse"], [/^skate/, "Vehicles", "Skateboard"],
  [/^drunk/, "Drunk"],
  [/garage/, "Doors and windows", "Garage door"], [/sliding-(door|lock)/, "Doors and windows", "Sliding door"], [/tilt-door/, "Doors and windows", "Tilting door"], [/window/, "Doors and windows", "Windows"], [/door|keyhole|pick-lock/, "Doors and windows", "Door"],
  [/^aim-prone/, "Fight", "Aim lying down"], [/^blind-fire|gun|^reload|mortar/, "Fight", "Guns"], [/knife/, "Fight", "Knife"], [/mine|tripwire|charge$|wire|grenade|explosive/, "Fight", "Mines and grenades"], [/^cautious|^peek|^binoculars|^study|^draw-in|^sandbag|sandbag|^give-up|^alert|drone/, "Fight", "Scout and dig in"],
  [/^surrender/, "Give up", "Surrender"], [/^hands-/, "Give up", "Hands up"], [/cuff/, "Give up", "Handcuffed"],
  [/^table-drunk|drunk$/, "Drunk"],
  [/^table|^plan-at/, "Sit", "At a table"], [/chair/, "Sit", "Chair"], [/toilet|^pee|pee$|^wet/, "Sit", "Toilet"], [/tv$/, "Sit", "Television"],
  [/^hide|hide$|^stuck-in-box/, "Hide"],
  [/^wake|^jump-out-of-bed|^doze|^lie-in-bed/, "Lie and sleep", "Sleep and wake up"], [/^fetal/, "Lie and sleep", "Curled up"], [/^lying|^lie-|^trip-get|^fall-flat|^slump/, "Lie and sleep", "On the ground"],
  [/^bandage|wounded|^pain|painkiller|tourniquet|^reach-for-help|^wince/, "Wounded"],
  [/^shadow/, "Free time", "Exercise"], [/^clerk|till$|^pay/, "Work", "Shop"], [/^bartender/, "Work", "Bar"], [/groceries/, "Work", "Groceries"], [/box/, "Work", "Boxes"], [/fridge|microwave/, "Work", "Kitchen"], [/^(pick-up|place|drop)-/, "Work", "Pick up and put down"], [/switch|power|disguise|guard|^stand-at|^salute|aircon/, "Work", "Duty and switches"],
  [/^dance/, "Free time", "Dance"], [/^push-ups|^sit-ups|^squats|^jumping|^stretch|^meditate/, "Free time", "Exercise"], [/^baseball|^basketball/, "Free time", "Sport"], [/^eat|^drink/, "Free time", "Eat and drink"], [/^boo$|^laugh|^hold-laugh|^air-guitar|^slap|^fart|animal|^look-thumbs|^kick-ground|poo$/, "Free time", "Fun and animals"],
  [/^/, "Habits"],
];
/** What each part of the body is called, and how its animations are sorted. */
const BODY: Readonly<Record<AnimationPart, readonly [heading: string, rules: readonly Rule[]]>> = {
  torso: ["Upper torso", UPPER], legs: ["Lower torso", LOWER], whole: ["Full torso", FULL], hit: ["Hits", []],
};

/** Animations as branches of a menu: what somebody does, by the part of the body, and what happens to them, and apart from that where they are hit. */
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
