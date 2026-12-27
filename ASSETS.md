# Assets in this folder

All of these were loaded and played on `models.html` on 2026-12-27. Use the names exactly as written, capitals and spaces included. If something is missing, use a simple shape and add it to "Needed" in WHERE_I_AM.md.

## How to load
Look at `models.html`: it is a working example (import map, GLTFLoader, AnimationMixer). three.js is in `vendor/three`; never load it from the internet. Set `frustumCulled = false` on character meshes. Feet are at y = 0. Characters face +Z. 1 unit is about 1 meter.

## Characters (`assets/characters/`)
| File | Height | Triangles | Moves | Good for |
|---|---|---|---|---|
| Rainy_Ruth.glb | 1.53 | 71,989 | full list | HERO |
| Pippa_Postmark.glb | 1.54 | 71,946 | full list | friend |
| Captain_Marlow.glb | 1.80 | 74,039 | full list | friend |
| Gus_Gearbox.glb | 1.57 | 74,355 | full list | friend |
| BonklerBurger.glb | 1.58 | 57,768 | Idle, Walk, Dance, Wave ONLY | chaser |
| MiladyPunk.glb | 1.01 | 18,772 | Idle, Walk, Dance, Wave ONLY | small extra |

These are detailed: keep about 6 on screen at most. Copies of one model need `clone` from `three/addons/utils/SkeletonUtils.js`, never `scene.clone()`.

### Moves on the four "full list" characters
- Basics: Idle, Walk, Jog, Run, Sprint, Sneaky run, Anime run, Walk back, Step left, Step right, Turn around
- Air: Jump, Running jump, Hop, Ninja jump, Backflip, Fall, Glide, Fly, Super fly, Hero landing
- Movement: Roll, Slide, Tumble, Crouch walk, Sneak, Tightrope, Climb ladder, Climb wall, Hang, Rope swing, Wall run, Swim, Tread water
- Fight: Fight stance, Left jab, Right jab, Punch, Hook, Front kick, Side kick, Roundhouse, Spin kick, Bonk, Ground pound, Cast spell, Energy blast, Knocked back, Dodge left, Dodge right, Dodge back
- Doing: Pick up, Throw, Throw ball, Carry, Push, Open door, Press button, Knock, Dig, Hammer, Fix it, Eat
- Feelings: Victory, Cheer, Clap, Wave, Hello, Yes, No way, Confused, Angry, Dizzy, Ouch, Bow, Salute, Dance, Groove, Dab, Air guitar
- Zombie, Zombie walk, Zombie run, Zombie grab, Zombie yell

(`models.html` lists the rest.)

## Sounds (`assets/sounds/`, .wav)
jump, bounce, coin, powerup, hit, land, win, lose, levelup

## Music (`assets/music/`, .ogg)
sunny (70 s, cheerful), fight (32 s). Browsers only allow sound after the first click or key press.

## License rules
- Characters: Viral Public License. If you share or publish the game, the whole game must carry that license text (`assets/characters/LICENSE (Viral Public License).txt`) and nobody may add restrictions.
- Sounds and music: Ninja Adventure by Pixel-Boy and AAA, CC0. Free for anything.
- three.js: MIT, keep `vendor/three/LICENSE`.
