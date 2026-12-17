# Rotor Rescue

An 8-bit arcade rescue helicopter game by **8Blip Arcade**.
Fly over the city, pick people up from the rooftops and land on the helipad.

## Play

- **Play:** https://jamesnidecker.github.io/rotor-rescue/
- **Tuning panel:** https://jamesnidecker.github.io/rotor-rescue/?tune=1
- **Playtest stats:** https://jamesnidecker.github.io/rotor-rescue/?stats=1
- **Art & sound picks (milestone 2):** https://jamesnidecker.github.io/rotor-rescue/preview.html
- **Start at a level (testing):** `?level=2`, `?level=3`, `?level=4`, e.g. https://jamesnidecker.github.io/rotor-rescue/?level=4 (combine: `?level=4&tune=1`)

Tap = up a little · hold = hover · let go = drop. On a computer, the mouse
button or the space bar is your finger (Esc or P pauses).

Tip for iPhone: Share → "Add to Home Screen" for full-screen play.

Every push to `main` builds and publishes the game automatically
(GitHub Actions → GitHub Pages).

## Status

Milestone 1: **grey-box** level 1 (boxes instead of art, no sound) to judge the
controls. See `docs/build-brief-milestone-1.md`.

## Run it on your own computer

Needs [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (also works on a phone on the same Wi-Fi).

```bash
npm run build
```

builds the static game into `dist/`.

```bash
npm run check
```

checks that every level can be finished and every person can be saved with the
default tuning.

```bash
npm run levels
```

prints how tight each rescue is per level (dive and climb room), to compare
levels: later levels should be tighter.

## How the code is organised

| Folder | What |
|---|---|
| `src/kit/` | **8Blip Kit**: reusable parts for all our games (palette, font, pixel-art drawing, 8-bit synthesiser and music player, HUD, pause menu, page setup / side strips, tuning and stats panels). Knows nothing about helicopters |
| `src/game/` | Rotor Rescue itself: flight physics, collisions, scenes |
| `src/game/levels/` | One data file per level (buildings, people, helipad) |
| `src/game/art/`, `src/game/audio/` | Pixel art (drawn in code) and sound/music candidates |
| `src/preview/` | The art & sound picks page (`preview.html`) |
| `docs/` | Design, style guide, playbook, build briefs |

## Credits

Font: Press Start 2P by CodeMan38, SIL Open Font License 1.1
(`src/kit/assets/fonts/OFL.txt`).
