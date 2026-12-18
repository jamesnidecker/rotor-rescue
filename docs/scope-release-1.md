# Rotor Rescue — Scope for release 1 (DRAFT, for Jozo to confirm)

**Version:** 0.3 · 2026-12-15 · Playbook phase 4 "Scope freeze"
Level 1 approved as "this is the game" (Jozo, 2026-12-15). After Jozo confirms
this list, everything new goes on the **Later** list at the bottom, unless it
fixes a real problem found in playtesting.

## In release 1

**Levels (12, design doc §6)** — each built with the 4 steps, tuned with `?stats=1`
| Level | Setting | New thing | Status |
|---|---|---|---|
| 1 | City, morning | Buildings and gaps (tutorial) | ✅ done |
| 2 | City, afternoon | Narrower gaps, crates | ✅ done |
| 3 | City, sunset — building site | First tunnels and overhangs (static): unfinished skyscrapers with an open floor, construction cranes | ✅ approved by Jozo |
| 4 | City, night (lit windows) | Longer tunnels: unfinished skyscrapers side by side, open floors at different heights; built in sections | ✅ approved by Jozo (music: Night Flight) |
| 5 | Harbour, foggy morning | Swinging crane hooks | |
| 6 | Harbour, sunset | Crane hooks in tighter spots | |
| 7 | Snowy mountain town, day | Birds flying across | |
| 8 | Snowy mountain town, snowfall | Birds + narrow passes | |
| 9 | Desert canyon, day | Moving platforms in tunnels | |
| 10 | Desert canyon, dusk | Moving platforms + narrow tunnels | |
| 11 | City in a storm | Everything combined | |
| 12 | Neon futuristic city | Drones and laser fences, narrowest gaps | |

**Game rules and flow**
- Tap / hold / let go, hover gauge, soft ceiling, forgiving hitbox ✅
- People and crates to pick up, PERFECT RESCUE bonus, helipad ✅
- 3 lives, GAME OVER → title screen ✅
- **Extra life every 10,000 points ("1UP!"), max 5 lives** ✅ (awarded on the score screen when the points are banked)
- **After level 12: loop back to level 1, faster** (+15% per loop, max +45%, "LOOP 2" banner) — to build
- **Pickup spots vary per run** (2–3 possible spots per pickup) — to build
- **From loop 2: building sections shuffled** from hand-made pieces — to build (DECIDED: in release 1)

**Screens**
- Title with logo, mini demo, hi-score, sound switches ✅
- Intro card per level ✅, score screen ✅, pause menu ✅
- **Info screen "How to play"** (3 small animated panels) — to build
- **Ghost hand** on the very first play only — to build
- iPad cabinet panels ✅, turn-your-device screen ✅

**Sound**
- Title theme ✅, music per level/location, jingles ✅, sound effects ✅
- **Music for the other locations** (harbour, mountains, canyon, storm, neon) — to make, picked like before

**Release**
- App Store build with Capacitor, app icon, screenshots, privacy policy, TestFlight soft launch (playbook launch checklist)

## Questions for Jozo before the freeze
1. ~~Online high score list~~ → **DECIDED: in release 1** (Jozo, 2026-12-15). Built near the end; Claude proposes the setup (service, privacy) first (design doc §10).
2. ~~Shuffled building sections from loop 2~~ → **DECIDED: in release 1** (Jozo, 2026-12-15). "Loop 2" = the second time through, after level 12. Loop 1 stays exactly as designed; from loop 2 each level is put together from its hand-made sections in a different order.
   - **Consequence for building levels:** from now on every level is made of **sections** (pieces that start and end at a safe, open height, so any order works). Levels 1–3 get split into sections later. `npm run check` will test that every shuffled order is still finishable.
3. ~~Easy mode~~ → **DECIDED: Later** (Jozo, 2026-12-15).

## Later (ideas parked, not in release 1)
- Easy mode for younger kids (softer flying, smaller hitbox)
- A rare "1UP" item to pick up (e.g. a heart or fuel can) in a tricky but fair spot in some levels — on top of the extra life every 10,000 points
- Cosmetic extra helicopters / planes (design doc §12)
- Levels 13–42 and the 2027 seasons (design doc §11)
- Balloon, blimp and windows switching on (made, switched off; can return as per-level details)
- Phone buzz (haptics) on a crash
- Android version
