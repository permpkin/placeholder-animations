<!-- Only animations and the grey models of the previewer can be merged. A check refuses changes to anything else: please open an issue for those. -->

## What it adds or changes

<!-- The names to type into the filter of the page, and what each one shows. -->

- 

## Pictures

<!-- From two sides at least: npm run stills -- stills.png --view=left <names>. Vehicles need --wide=5 --tall=3.4. -->

## For animations

- [ ] They are made in `source/`, and `npm run make` wrote `animations/`. No JSON was changed by hand.
- [ ] Only the animations that I meant to change are in it. On some computers `npm run make` changes a few others by a hair, and those are left out.
- [ ] Feet don't slide, and nothing goes through the body, the ground or what stands around.
- [ ] It ends in the pose of `next`, or its last moment leads into the first.

## For grey models

- [ ] They are plain shapes in code, without files or textures.
- [ ] Hands, feet and seats meet them in every animation that uses them.

## Licence

- [ ] I made this myself. It isn't taken or converted from a game, a shop or a motion capture library.
- [ ] It may be shared under [CC BY 4.0](../blob/main/LICENSE), like the rest.
