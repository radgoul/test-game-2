# Where I am

**Game: "Ruth's Pocket Party"**
Rainy_Ruth explores three colorful floating islands and gathers five glowing pocket parts for Pippa_Postmark. Run, jump and find every part to trigger Pippa's celebration.

**Start it:** double-click `Play.cmd`.

## What works
- Step 1: 3D island, Rainy_Ruth and Pippa_Postmark.
- WASD or arrows move, and Space jumps.
- 5 collectible parts, jump and coin sounds, win message and restart.
- Step 2: cheerful sunny music that starts after a click or key press, plus a mute button.
- Step 3: BonklerBurger dances and MiladyPunk waves as island visitors.
- Fixed: Rainy_Ruth's Idle and Walk animations now keep playing; jump can restart, looping moves repeat, landing while moving resumes Walk.
- Step 4: three decorated islands, five parts spread between them, mouse-drag camera orbit with camera-relative movement, and falling below the islands plays the lose sound and returns Ruth to her last island checkpoint. The full jump distance from the current speed, jump strength and gravity is about 3.1 meters; island gaps are about 0.8 meters.
- Browser-tested 2026-12-27: the game can be won and restarted without errors.
- Step 5: start screen with Play/Enter, goal and controls; timer starts on Play, stops at victory, and best time is saved safely in localStorage. Play again resets the timer.
- Finished: added LICENSE, CREDITS.md and README.md for sharing. The README includes Windows play instructions and the controls. A signature comment was added in game.js.

## Plan, one step at a time
1. Done: one island, 5 parts, win and restart.
2. Done: short sunny soundtrack and mute button.
3. Done: add BonklerBurger and MiladyPunk visitors.
4. Done: add two more islands and a falling reset.
5. Done: add a start screen and simple best-time score.
6. Done: final sharing and credits files.

## Rules for whoever works on it
- One step per turn. Keep it working with `Play.cmd` and without internet.
- Plain JavaScript modules, no build step, no downloads.
- Move by time passed, not by frames.
- Do not change `assets/`, `vendor/`, `serve.py`, `Play.cmd` or `models.html`.
- Use the exact character file names and move names from `ASSETS.md`.

## Known problems
- No known game problems. The sharing files were not browser-tested.
