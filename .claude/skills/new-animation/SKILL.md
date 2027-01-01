---
name: new-animation
description: Add or change animations of people in this pack, such as a gesture, an idle habit, a fight, or something done at furniture, doors or vehicles, and check them with stills. Use for /new-animation and whenever somebody lists movements to add or says that one looks wrong.
---

# New animation

Animations are code. `source/*.mjs` say where hips, feet, hands and gun are at a few moments, and `scripts/make.mjs` turns that into `animations/*.json`. Never edit the JSON.

Work through the whole list that was asked for, without a question for each. Take the most likely reading, and say in the reply which one it was.

## 1. Look before you add

- Read the format in `src/animation.ts`, and the tools in `source/rig.mjs` and `source/together.mjs`.
- `ls animations` and read the file in `source/` that is closest. Add to it when the new one belongs there. Otherwise start a file named after its subject, and import it in `scripts/make.mjs`.

## 2. Decide what it is

| Question | Choice |
| --- | --- |
| Can it happen while walking or sitting? | `part: "torso"`. A gesture of the left hand is one call of `gesture` in `signals.mjs` |
| Do the legs do it, and the arms whatever they like? | `part: "legs"`, maybe with a `torso` of its own |
| Does it need all of the body? | `part: "whole"` |
| Does it go on until something else begins? | `repeats: true`, and the last moment leads into the first |
| Does it happen once? | `next` is what follows, mostly `idle`, and it begins and ends in the pose of that |
| Does it lead anywhere? | `travel` or `turn`, with `travelling` or `turning` around the poses, so that feet stay where they stand |
| Does it need both hands? | `gun: [[0, "side"], [seconds - 0.25, "right"]]` |
| Is somebody else in it? | An animation for each, joined by `partners`. Name the other one after the first: `kick-body-kicked` |
| Left and right? | One function with `m`, 1 for left and -1 for right, or `mirrored` |

Names are plain verbs with hyphens, because they are what a game asks for and what the button says. Don't end one with `-left-arm` or another injury unless it replaces the animation for whoever is hurt there.

## 3. Make it readable

People are often seen from far away, so what matters is the outline.

- Give every action a wind-up, the action, and a moment to settle. Hits take 0.1 to 0.2 seconds, wind-ups 0.3 to 0.5, and looks stay for half a second or more.
- Hips and head move with everything that the hands do. Nothing is still for long, and not everything starts at once.
- Believable beats effective: doubt, a glance, a second try.
- A foot either stands or steps. Lift it between two places (`step(x, z, lift)`), and never let both slide. Whoever goes down or gets up goes through `onGround`, which keeps toes, knees and elbows out of the ground, and `carried` hands over from a place at the chest to one in the world.

Numbers that help:

- Standing hips are at 0.84 m, or 0.56 on a seat of 0.45. The mouth is near (0, 1.5, 0.15).
- The shoulder is at (0.17, 1.38, -0.06) and the arm is 0.48 m long to the wrist, so a target farther away is not reached.
- Places of hands are as if the body stood in its T-pose and go along with the chest, unless they go through `world`.
- `fist` is 0 for a loose hand, 45 around something, 78 for a fist and -30 for a flat one, or the name of one of `HANDS` in `rig.mjs`, such as `"open"`, `"point"` or `"pinch"`. In lists of moments the fingers go from one to the next. Mix two with `mixHands`, never with sums, because names are not numbers. A hand with the gun always has a finger at the trigger.

## 4. Things around it

- A wall, a seat, a table or an item is a plain box in `PROPS` in `src/preview/props.ts`, with the same sizes as in the script. `held` puts it between both hands, or into one like a mug. Reuse what is there: the seat of `sit` fits any chair.
- A vehicle goes into the table in `src/preview/vehicles.ts`, with the parts that open.
- A weapon is found by the name of the animation: `NEEDS` in `previewer/weapons.ts`.
- If the grey model for it is missing, use the skill `new-model`.

Buttons on the page appear by themselves. `src/preview/groups.ts` puts them under headings by words in the name, and the first rule that fits counts. What fits none is under "Habits", "Walk and run" or "Friends", so add a word or a heading when that is wrong.

## 5. Check

```bash
npm run make
```

```bash
npm run stills -- /tmp/stills.png --view=left <names>
```

```bash
npm run typecheck
```

The first one takes about a minute. It also keeps limbs out of the body and out of each other (`source/clearing.mjs`): it turns elbows and knees, and moves hands and lifted feet by up to 16 cm. It knows nothing of partners or props, and takes torso animations as if somebody stood. So a hand that lands beside its target was inside of something: change its moments.

The second one draws rows of moments without a browser, and prints jumps and feet in the ground. Look at each new animation from two sides at least (`side`, `front`, `left`, `right`, `back`, `above`), and closer with `--size=300`. Vehicles need `--wide=5 --tall=3.4`. Check that:

- hands reach what they touch, at the moment when something moves because of it
- nothing goes through the body, the ground, a wall or a table
- the gun is somewhere sensible the whole time, and the start and end fit `idle` or `next`
- a torso animation also looks right with `--legs=walk` and `--legs=sit`

When `npm run dev` runs, the tools of the MCP server `placeholder-animations` do more than the stills: `check_animation` finds jumps, feet that slide and limbs in each other with their moments, `find_collisions` also finds partners and props, `render_stills` looks at one bone from close by or from another bone, and its `adjust` tries other turns of a bone before you change the code.

Fix and look again until it is right. Then see with `git status` which animations have changed. On some computers a few others differ by a hair: put those back with `git restore`, after `npm run compare` has shown that they are the same.

## 6. Hand over

A pull request may only change the files that "Send yours" in `README.md` lists, and uses the template in `.github/`. Whoever pushes to `main` directly also corrects the number of animations in `README.md`.

Say which names to type into the filter of the page (`npm run dev`, then http://localhost:5180), show the stills, and say that nobody has seen it move yet.
