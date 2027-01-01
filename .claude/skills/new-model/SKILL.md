---
name: new-model
description: Add or change a plain grey model in the previewer of this pack, such as a vehicle, a gun, a tool or another thing that people use in an animation, with parts that open. Use for /new-model and whenever an animation happens at something that isn't drawn yet.
---

# New model

Models here are placeholders. They show what hands, feet and seats have to meet, and nothing more: plain grey, a little see-through, with white lines along their edges. They are code, without textures or files.

## 1. Look before you add

- A box may be enough: `PROPS` in `src/preview/props.ts` has walls, doors, tables, chairs and what is held in a hand.
- `previewer/shapes.ts` has the tools: `rod` for bars and wheels, `cut` for an outline seen from the side, `block`, `wheel`, `ring`, `group`, `both` for what is the same on both sides, and `hinged` for parts that open.
- Read the closest one in `previewer/vehicles.ts` or `previewer/weapons.ts`. Another one is another entry there. What only it has is an option of the function that builds it, never a second copy.

## 2. Sizes come from the animations

Metres, +x to the left, +y up, +z ahead. The ground is y = 0, and the middle of a vehicle is x = z = 0. People are 1.72 m tall.

Take seats, handles, pegs and steering wheels from the script of the animation in `source/`, such as `vehicles.mjs`, `bikes.mjs` or `helicopter.mjs`. Import the numbers that `src/` exports, and never guess them. Everything else only has to look right from across a street.

## 3. Build it

- Few large shapes: 10 to 40 for a vehicle, 5 to 10 for a weapon. `GREY` for the body, `DARK` for tyres, seats and grips, and `CLEAR` for what would hide somebody inside.
- Leave windows open, so that whoever sits there can be seen.
- A part that opens is `hinged` with the name that animations use: `door-left`, `door-right`, `door-cabin-left`, `door-cabin-right`, `lid-right`, `bonnet` or `tailgate`.
- `outlined` in `src/preview/outline.ts` makes things that stand around see-through and draws the white lines. Weapons in hands stay solid.
- A weapon is given from its grip, with the barrel along +z and its top along +y, or the blade along +y. Its entry in `WEAPONS` names the animations to hold and aim it.

## 4. Put it where it is needed

- **Vehicle:** a new `VehicleKind`, and a line for each animation in the table of `src/preview/vehicles.ts`: where it stands as seen from the person, and which part opens from when to when. Then its model in `MAKES` in `previewer/vehicles.ts`. The type check finds what is missing.
- **Weapon:** an entry in `WEAPONS`, and the words that animations about it have in their names in `NEEDS`. The button appears by itself.

## 5. Check

```bash
npm run typecheck
```

```bash
npm run stills -- /tmp/stills.png --view=left --wide=5 --tall=3.4 <animations>
```

Look from two sides at least (`side`, `front`, `left`, `right`, `back`, `above`), and closer with `--size=300`. The stills draw it solid and leave out `CLEAR` parts and lines. Check that hands are on what they hold, that feet stand on floors and pegs, that nobody sits in a wall, and that parts open before somebody goes through. If a hand misses, the model is wrong, not the animation.

To see it with its lines, run `npm run dev`, open http://localhost:5180 and type the name of the animation into the filter.

A pull request may only change the files that "Send yours" in `README.md` lists, and uses the template in `.github/`.
