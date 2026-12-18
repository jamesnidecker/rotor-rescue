// What Jozo and the kids picked on the picks page (preview.html), 2026-11-26.
// Change a letter here to switch to another version.
import { SFX } from './audio/sfx.js';
import { TITLE_THEMES } from './audio/titleTheme.js';

export const CHOICES = {
  heli: 'B', // Bubble
  // Sky and clouds are now set per level, in its look (src/game/art/looks.js).
  theme: 3, // Draft 3 — Sunny
  cabinet: 'B', // Score panels
  logo: 'A', // Classic: yellow / red / purple (back to the original, Jozo 2026-12-18); no animation
  // Living-city details (picks page 2026-11-28)
  // Details for all levels; a level file can switch some on/off for itself (level.details).
  details: { birds: true, cars: true, antennaLights: true, palms: false, balloon: false, blimp: false, windows: false },
  silhouettes: 'blue', // far-away things as soft blue silhouettes
  // Music while flying is set per level, in each level file (level.music).
  sfx: {
    tap: 'A', // Blip
    pickup: 'B', // Happy arpeggio
    crash: 'G', // Mega explosion (kids' pick, round 3)
    countdown: 'A', // Classic beeps
    landing: 'B', // Touchdown
    levelClear: 'B', // Bouncy
    click: 'B', // Blip
    bump: 'B', // Soft thud
    victory: 'C', // Happy landing
    gameOver: 'C', // Falling arpeggio
    oneUp: 'A', // Classic 1UP — Claude's pick until the kids choose
  },
};

export const CHOSEN_SFX = Object.fromEntries(Object.entries(CHOICES.sfx).map(([k, v]) => [k, SFX[k][v].v]));
export const CHOSEN_THEME = TITLE_THEMES[CHOICES.theme - 1];
