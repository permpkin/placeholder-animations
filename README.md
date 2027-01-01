# Placeholder animations

1,115 animations for human characters, the code that makes them, and a page to look at them. They are plain JSON, so any engine can read them, and there is a small player for Three.js.

They cover walking, running, crawling and swimming, sitting, eating and sleeping, talking and waving, fights, injuries, work at tables and counters, doors, windows, ladders and stairs, cars, bikes, a tank and a helicopter, and much that two people do together. Many have variations for somebody with a hurt arm or leg.

If they are useful to you, you can [support the work on Ko-fi](https://ko-fi.com/permpkin2498).

## Look at them

On the web: https://permpkin.github.io/placeholder-animations/

Or on your own computer:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5180. The menu on the left has everything that people do, by the part of the body that moves, or under "Situational" when it needs something around them or in their hands, such as a car, a door or a torch. It also has what several people do together and how they react. The one on the right has what happens to them: physics, tools to push them, hits and injuries. What is going on is marked, and another click on it ends it. Type into a filter to find something: it also looks at the headings. Below the view is a timeline of each animation that you chose. Drag its handle to see any moment, press its name to play it again, or its cross to end only that one. Space pauses everything. The yellow lines are where a movement ends and the next one begins. They are found from how fast the body moves (`previewer/moments.ts`), because the files only have poses at an even rate. Whoever else an animation needs appears by themselves, doors, chairs and other things are drawn as plain boxes, and vehicles, guns and blades as simple grey models. An animation that is about a weapon has one that fits in the hands. "Attachments" in the menu has others for all of them, or none.

"Physics" lets the body fall limp with [Rapier](https://rapier.rs), each time from how its animation begins. Under "Reactions" on the left are those in which it isn't limp for good: falls with muscles that follow an animation until it gets up again, being thrown by a car, and flinches above the hips. Chairs, walls and vehicles are solid to whoever falls. With "Push" under "Tools", click any part of a body to push it there, away from you: a nudge, a push that makes it fall and get up, or a shove after which it stays down. Press the tool again to put it away. The cross of the physics in the timeline gives the body back to its animation.

"Injuries" hurts an arm, a leg or both. Animations that have a variation for that use it from then on, and the timeline shows its name. Each injury is also a button above the timeline, which takes it away. Those are standing, walking, running, crouching and crawling for legs, and holding, aiming, reloading and throwing for arms. All others stay as they are.

The page begins with the basic animations and the physics. Every other animation is loaded when you choose it for the first time, together with what plays along with it or after it.

The body is made of plain blocks, with the joints of the skeleton drawn over them. The bar above the view shows or hides those, the floor and the grid, and draws everything as a wireframe.

## Let an assistant look at them

`npm run dev` also has an [MCP](https://modelcontextprotocol.io) server at http://localhost:5180/mcp, for Claude Code and other assistants. Claude Code finds it by itself in this folder (`.mcp.json`). Elsewhere, while the page runs:

```bash
claude mcp add --transport http placeholder-animations http://localhost:5180/mcp
```

It only looks: nothing there writes files.

| Tool | Gives |
| --- | --- |
| `list_animations` | Animations by words in their name or heading |
| `read_animation` | Key moments, how far each bone turns, partners, who has the gun, the lines of `source/` that make it, and the raw numbers of bones |
| `read_skeleton` | Bones, parents, joints in the T-pose and sizes of the blocks |
| `sample_bones` | Places, turns, directions and speeds of bones at any moments, also as seen from another bone |
| `measure` | The distance between two bones or places over time, or the angle at a joint |
| `find_collisions` | What goes into the body itself, partners, props, vehicles, the weapon or the ground: from when to when, how deep and where |
| `check_animation` | Usual faults: jumps, feet that slide, limbs in each other, a round or an end that doesn't fit |
| `render_stills` | Pictures of any moments from any cameras, without a browser |
| `page` | What the page in the browser shows now, or shows something there |

Cameras can go around the body or a bone at any angle and distance, stand anywhere, or sit on a bone and look along it or at another one, with perspective or without. `adjust` turns or moves bones after the animation has, in every tool that looks at a moment, so a change can be seen and measured before the code is written. You can just ask: "show kick-body from the head at the second kick, and the same with the right knee bent 15 degrees more".

## What is where

| Folder | Holds |
| --- | --- |
| `animations/` | One JSON file for each animation, and `animations.json` with all names. Written by `npm run make`, so never change them by hand |
| `source/` | The code that says where hips, feet, hands and gun are at a few moments of each |
| `scripts/make.mjs` | Turns that into `animations/` |
| `scripts/compare.mjs` | Says whether `animations/` is what `source/` makes, after `npm run make` |
| `scripts/stills.mjs` | Draws moments of animations into a picture, without a browser |
| `src/` | The format and its parser, the skeleton, the rest pose, and where things such as doors and horses are during an animation |
| `src/view/` | `Clip` and `Hands`, which read an animation and bend fingers with Three.js |
| `src/physics/` | `Ragdoll` and `Reflex`, which let Rapier have a body, or a part of one for a moment |
| `src/preview/` | What a previewer needs: the menu, its headings and icons, partners, and the boxes around an animation |
| `mcp/` | The server for assistants, and the drawing of pictures without a browser |
| `previewer/` | The page, the body that it shows, and the grey vehicles and weapons |
| `.claude/skills/` | Instructions for Claude Code to make more of it |

## The format

Metres, seconds and degrees. +x is to the left of the body, +y up and +z ahead. The body begins in a T-pose in which no bone is turned. `src/skeleton.ts` has the names of the bones and `src/rest.ts` their places. `src/animation.ts` describes every field. The most important ones:

- `part`: what it moves. `legs` can have anything of the `torso` over it, `whole` needs the whole body, and a `hit` turns bones a little further than everything else does.
- `turns`: for each bone a list of turns from the T-pose, evenly spread over `seconds`. Around z first, then y, then x, which is the Euler order `XYZ` in Three.js. One item means that it stays like that.
- `hips`: how far the hips are from where they rest.
- `hands`: six numbers for each hand, which `Hands` turns into fifteen bones.
- `travel` and `turn`: how far the body gets in that time. The poses leave it out, so the game moves the character.
- `next`: what follows an animation that doesn't repeat.
- `partners`: who else is in it, and where they have to stand when it begins.
- `gun`: which hand has the gun, if there is one, from which second on.

A name that ends in an injury, such as `walk-left-upper-leg`, takes the place of `walk` for somebody who is hurt there.

## Use them in a project

As a submodule in a project with npm workspaces:

```bash
git submodule add https://github.com/permpkin/placeholder-animations.git packages/placeholder-animations
```

```ts
import { parseAnimation } from "placeholder-animations";
import { Clip, Hands } from "placeholder-animations/view";
```

`previewer/mannequin.ts` is a short example of a character that plays legs, torso and hits at the same time. A project with characters and models of its own can build its page from `placeholder-animations/preview`: give `Props` an `Actor` and some `Surroundings`. `vehiclesAround` says where vehicles stand, and `HOOKS` how a gun lies in a hand. `previewer/surroundings.ts` uses both.

`placeholder-animations/physics` needs `@dimforge/rapier3d-compat`, which nothing else here does. `previewer/physics.ts` is an example: it gives `Ragdoll` and `Reflex` a world and somebody with bones.

It is TypeScript without a build step, so the project needs a bundler that reads it, such as Vite.

## Make new ones

Find the file in `source/` that is closest, add to it, and run:

```bash
npm run make
```

That takes about a minute and writes all of `animations/` again. `npm run make -- <animation>...` only writes those, which is faster while you try something. `source/rig.mjs` has the tools and `source/together.mjs` those for two people. A new file has to be imported in `scripts/make.mjs`. Afterwards `source/clearing.mjs` gets arms and legs out of the body and out of each other, so the result differs a little from the moments.

To look at some without a browser, draw a row of moments for each:

```bash
npm run stills -- stills.png --view=left walk kick-body
```

It also prints how fast hands, feet and head get, which shows jumps, and the lowest point of the body, which shows feet in the ground. `--view` is `side`, `other-side`, `front`, `back`, `left`, `right` or `above`. `--weapon`, `--legs`, `--moments`, `--size`, `--wide` and `--tall` change the rest. Vehicles need `--wide=5 --tall=3.4`.

- Give every action a wind-up, the action and a moment to settle. Hits take 0.1 to 0.2 seconds, wind-ups 0.3 to 0.5.
- Hips and head move with everything that the hands do. Nothing is still for long.
- A foot either stands or steps. Lift it between two places, and never let both slide.
- Standing hips are at 0.84 m. The shoulder is at (0.17, 1.38, -0.06) and the arm is 0.48 m long to the wrist, so a target farther away is not reached.

## Send yours

Pull requests with new or better animations and grey models are welcome. Checks refuse everything else, and compare `animations/` with what `source/` makes. On some computers `npm run make` changes a few others by a hair: leave those out. These files may change:

- `source/` and `animations/`, and a line in `scripts/make.mjs` that imports a new file
- `src/preview/props.ts` and `src/preview/vehicles.ts`: what stands around an animation
- `src/preview/groups.ts`: under which heading of the menu it is
- `previewer/shapes.ts`, `surroundings.ts`, `vehicles.ts` and `weapons.ts`: the grey models

For anything else, please open an issue. What is merged into `main` is on the web page a few minutes later.

## With Claude Code

There are two skills in `.claude/skills/`. Open this folder in [Claude Code](https://claude.com/claude-code) and type one of them, or just ask for what you need:

| Skill | Does |
| --- | --- |
| `/new-animation` | Makes or changes animations in `source/`, writes them, and checks them with stills. `/new-animation somebody ties their shoe, and looks up in between` |
| `/new-model` | Adds a plain grey vehicle, weapon or other thing to the previewer, in the size that the animations need. `/new-model a forklift` |

They are plain text, so they also read well as a guide for people.

## Licence

The icons of the page are from [Lucide](https://lucide.dev) (ISC), and its physics are [Rapier](https://rapier.rs) (Apache 2.0). Everything else here is under [Creative Commons Attribution 4.0](LICENSE). Use, change and share all of this, also in something that you sell, as long as you give credit and say if you changed it. This is enough:

> Placeholder animations by permpkin, https://github.com/permpkin/placeholder-animations, CC BY 4.0
