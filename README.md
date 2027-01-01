# Human animation pack

1,099 animations for human characters, the code that makes them, and a page to look at them. They are plain JSON, so any engine can read them, and there is a small player for Three.js.

They cover walking, running, crawling and swimming, sitting, eating and sleeping, talking and waving, fights, injuries, work at tables and counters, doors, windows, ladders and stairs, cars, bikes, a tank and a helicopter, and much that two people do together. Many have variations for somebody with a hurt arm or leg.

If they are useful to you, you can [support the work on Ko-fi](https://ko-fi.com/permpkin2498).

## Look at them

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5180. Type into the filter to find something. Whoever else an animation needs appears by themselves, doors, chairs and other things are drawn as plain boxes, and vehicles, guns and blades as simple grey models. An animation that is about a weapon has one that fits in the hands. At the top of the list you can choose another one or none for all of them.

The body is Xbot from [Mixamo](https://www.mixamo.com/). Its file isn't part of this repository: the page loads it from the examples of Three.js, so it needs the internet, and `previewer/xbot.ts` gives it the sizes that the animations are made for.

## What is where

| Folder | Holds |
| --- | --- |
| `animations/` | One JSON file for each animation, and `animations.json` with all names. Written by `npm run make`, so never change them by hand |
| `source/` | The code that says where hips, feet, hands and gun are at a few moments of each |
| `scripts/make.mjs` | Turns that into `animations/` |
| `src/` | The format and its parser, the skeleton, the rest pose, and where things such as doors and horses are during an animation |
| `src/view/` | `Clip` and `Hands`, which read an animation and bend fingers with Three.js |
| `src/preview/` | What a previewer needs: the list of buttons, partners, and the boxes around an animation |
| `previewer/` | The page, and the body that it shows |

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
git submodule add https://github.com/permpkin/human-animation-pack.git packages/human-animation-pack
```

```ts
import { parseAnimation } from "human-animation-pack";
import { Clip, Hands } from "human-animation-pack/view";
```

`previewer/mannequin.ts` is a short example of a character that plays legs, torso and hits at the same time. A project with characters and models of its own can build its page from `human-animation-pack/preview`: give `Props` an `Actor` and some `Surroundings`. `vehiclesAround` says where vehicles stand, and `HOOKS` how a gun lies in a hand. `previewer/surroundings.ts` uses both.

It is TypeScript without a build step, so the project needs a bundler that reads it, such as Vite.

## Make new ones

Find the file in `source/` that is closest, add to it, and run:

```bash
npm run make
```

That takes about a minute and writes all of `animations/` again. `source/rig.mjs` has the tools and `source/together.mjs` those for two people. A new file has to be imported in `scripts/make.mjs`. Afterwards `source/clearing.mjs` gets arms and legs out of the body and out of each other, so the result differs a little from the moments.

- Give every action a wind-up, the action and a moment to settle. Hits take 0.1 to 0.2 seconds, wind-ups 0.3 to 0.5.
- Hips and head move with everything that the hands do. Nothing is still for long.
- A foot either stands or steps. Lift it between two places, and never let both slide.
- Standing hips are at 0.84 m. The shoulder is at (0.17, 1.38, -0.06) and the arm is 0.48 m long to the wrist, so a target farther away is not reached.

## Licence

[Creative Commons Attribution 4.0](LICENSE): use, change and share all of this, also in something that you sell, as long as you give credit and say if you changed it. This is enough:

> Human animation pack by permpkin, https://github.com/permpkin/human-animation-pack, CC BY 4.0

Xbot isn't part of this and has the terms of Mixamo.
