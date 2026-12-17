import { HEX } from '../../kit/palette.js';
import { drawSprite, seeded } from '../../kit/pixels.js';
import { GAME_W, GROUND_Y, HUD_H } from '../config.js';

// Living-city details (none of them can be crashed into). Background things
// stay small, soft and "far away", so they never look like obstacles. Real
// birds to dodge come in later levels and will look clearly different
// (bigger, darker, in front).

const BIRD = [
  ['B...B', '.B.B.', '..B..'],
  ['.....', 'BB.BB', '..B..'],
];
const BALLOON = [
  '..HHH..',
  '.HYYYH.',
  'HHYYYHH',
  'HHYYYHH',
  '.HYYYH.',
  '..HYH..',
  '...D...',
  '..D.D..',
  '..UUU..',
];
const BLIMP = [
  '....LLLLLLLL....',
  '..LLLLLLLLLLLL.D',
  '.LLLLLLLLLLLLLDD',
  '.RRRRRRRRRRRRRRD',
  '..LLLLLLLLLLLL.D',
  '....LLLLLLLL....',
  '......MMM.......',
];
const CAR = ['.XXX...', 'XXXXXXX', '.D...D.'];
// Small palm tree at street level (9x11). Kept low: street level is the
// ground zone, so it never looks like something in the air to dodge.
export const PALM = [
  '.GG...GG.',
  'GGGG.GGGG',
  'G..GUG..G',
  '....U....',
  '...U.....',
  '...U.....',
  '...U.....',
  '....U....',
  '....U....',
  '....U....',
  '...UUU...',
];
const CAR_COLOURS = ['R', 'Y', 'C', 'W', 'O', 'B'];
// At night: dark car, yellow headlight at the front, red taillight at the back.
const NIGHT_CAR = ['.DDD...', 'RDDDDDY', '.K...K.'];
const carSprite = (c, flip, night = false) => (night ? NIGHT_CAR : CAR).map((r) => {
  const row = r.replace(/X/g, c);
  return flip ? [...row].reverse().join('') : row;
});

// Night details (level 4)
export const STREET_LIGHT = ['YY.', '.M.', '.M.', '.M.', '.M.', '.M.', '.M.', '.M.', '.M.', '.M.', '.M.', 'MMM'];
export const AMBULANCE = [
  ['....B.......', '.WWWWWWWWW..', 'WWWWWRWWWWWW', 'WWWWRRRWWWCW', 'WWWWWRWWWWWW', '.KK......KK.'],
  ['....C.......', '.WWWWWWWWW..', 'WWWWWRWWWWWW', 'WWWWRRRWWWCW', 'WWWWWRWWWWWW', '.KK......KK.'],
];

// How far-away things are drawn (picked on the picks page):
//   blue  = soft blue silhouettes, the same colour as the far skyline
//   grey  = light grey silhouettes
//   color = in full colour
export const SILHOUETTES = {
  blue: { name: 'Soft blue silhouettes', note: 'Same colour as the far skyline: reads as "far away"' },
  grey: { name: 'Light grey silhouettes', note: 'Grey shapes, no colour' },
  color: { name: 'In colour', note: 'Full colour (most eye-catching)' },
};
const silhouette = (rows, style) =>
  style === 'color' ? rows : rows.map((r) => r.replace(/[^.]/g, style === 'grey' ? 'L' : 'B'));
const cache = new Map();
const look = (name, rows, style) => {
  const key = name + style;
  if (!cache.has(key)) cache.set(key, silhouette(rows, style));
  return cache.get(key);
};

export const DETAILS = {
  birds: { name: 'Birds in the distance', note: 'A small flock, soft blue, far away' },
  balloon: { name: 'Hot-air balloon', note: 'Far away, slowly drifting up and down' },
  blimp: { name: 'Blimp', note: 'High up, slowly floating' },
  cars: { name: 'Cars on the road', note: 'Little cars driving both ways' },
  antennaLights: { name: 'Blinking antenna lights', note: 'Red lights on the antennas' },
  windows: { name: 'Windows switching on and off', note: 'Now and then a window lights up' },
  palms: { name: 'Palm trees at street level', note: 'Small palms between the buildings, at street level' },
  // night (level 4)
  warningLights: { name: 'Blinking red warning lights (night)', note: 'On top of tall buildings and crane arms, like real skyscrapers' },
  stars: { name: 'Twinkling stars (night)', note: 'A few stars slowly light up and fade' },
  plane: { name: 'Plane far away (night)', note: 'Only its blinking wing lights, high in the sky' },
  nightCars: { name: 'Cars with headlights (night)', note: 'Yellow headlights at the front, red at the back' },
  streetLights: { name: 'Streetlights (night)', note: 'Along the road, each with a little pool of light' },
  ambulance: { name: 'Ambulance at the helipad (night)', note: 'Waiting with flashing blue lights' },
};

// Cars: fixed set, deterministic, spread over the level.
export function makeCars(levelWidth, night = false) {
  const rnd = seeded(42);
  const cars = [];
  for (let i = 0; i < Math.ceil(levelWidth / 90); i++) {
    const right = i % 2 === 0;
    cars.push({
      x: rnd() * levelWidth,
      y: right ? GROUND_Y + 4 : GROUND_Y + 10,
      speed: (right ? 1 : -1) * (24 + rnd() * 26),
      sprite: carSprite(CAR_COLOURS[i % CAR_COLOURS.length], !right, night),
    });
  }
  return cars;
}

// Draw all enabled details for this frame onto a 2D canvas.
//   on: { birds: true, ... }   cam: camera x   t: time in seconds
//   level: { width, windows, lights } (from levelCanvas info)
// ---- shared movement (used by the picks page and the game) ----
const acrossSky = (t, cam, speed, parallax, span, offset) =>
  GAME_W + 20 - ((((t * speed + cam * parallax + offset) % span) + span) % span);
const FLOCK = [[0, 0], [9, -3]]; // two birds (Jozo, 2026-12-15)

// Bird positions on screen: [{ x, y, frame }]
export function birdFlock(cam, t) {
  const baseX = Math.round(acrossSky(t, cam, 16, 0.2, GAME_W + 160, 60));
  const baseY = HUD_H + 56 + Math.round(Math.sin(t * 0.6) * 6);
  return FLOCK.map(([dx, dy], i) => ({ x: baseX + dx, y: baseY + dy, frame: Math.floor(t * 4 + i) % 2 }));
}
// The two bird frames as pixel rows, facing left (they fly right-to-left).
export function birdFrames(style = 'blue') {
  return BIRD.map((f) => silhouette(f, style === 'color' ? 'blue' : style).map((r) => [...r].reverse().join('')));
}
// A car's x in the world at time t.
export function carX(c, t, width) {
  return (((c.x + c.speed * t) % width) + width) % width;
}
export const antennaLightOn = (t) => Math.floor(t * 1.5) % 2 === 0;
// Slow warning-light blink: on 0.6 s, off 0.6 s.
export const warningLightOn = (t) => Math.floor(t / 0.6) % 2 === 0;

// Twinkling stars: fixed spots in the sky, each with its own rhythm.
const starRnd = seeded(321);
export const TWINKLES = Array.from({ length: 14 }, () => ({
  x: Math.floor(starRnd() * GAME_W),
  y: HUD_H + 4 + Math.floor(starRnd() * 150),
  period: 1.5 + starRnd() * 2.5,
  phase: starRnd() * 6,
}));
export const twinkleOn = (s, t) => Math.sin((t + s.phase) * ((2 * Math.PI) / s.period)) > 0.4;

// The far-away plane: only lights, crossing right-to-left high up.
export function planeLights(cam, t) {
  const span = GAME_W + 200;
  const x = Math.round(GAME_W + 40 - ((((t * 7 + cam * 0.05) % span) + span) % span));
  const y = HUD_H + 22;
  const strobe = (t % 1.2) < 0.08;
  return [
    { x, y, color: HEX.red },
    { x: x + 7, y, color: HEX.green },
    ...(strobe ? [{ x: x + 3, y: y - 1, color: HEX.white }] : []),
  ];
}

export function createDetails(level) {
  const cars = makeCars(level.width);
  const nightCars = makeCars(level.width, true);
  const winRnd = seeded(7);
  const winOn = new Map(); // window index -> until time
  return {
    // Things far away (drawn behind the buildings).
    drawFar(g, on, cam, t, style = 'blue') {
      // Everything far away moves right-to-left across the sky: its own slow
      // speed plus a little parallax from the camera.
      const across = (speed, parallax, span, offset) =>
        GAME_W + 20 - ((((t * speed + cam * parallax + offset) % span) + span) % span);
      if (on.blimp) {
        const x = Math.round(across(6, 0.05, GAME_W + 60, 0));
        drawSprite(g, look('blimp', BLIMP, style), x, HUD_H + 10 + Math.round(Math.sin(t * 0.4) * 2));
      }
      if (on.balloon) {
        const x = Math.round(across(2, 0.1, GAME_W + 220, 120));
        drawSprite(g, look('balloon', BALLOON, style), x, Math.round(HUD_H + 40 + Math.sin(t * 0.25) * 10));
      }
      if (on.birds) {
        const frames = birdFrames(style);
        for (const b of birdFlock(cam, t)) drawSprite(g, frames[b.frame], b.x, b.y);
      }
    },
    // Night sky details (screen positions, behind everything else far away).
    drawSky(g, on, cam, t) {
      if (on.stars) {
        g.fillStyle = HEX.white;
        for (const s of TWINKLES) if (twinkleOn(s, t)) g.fillRect(s.x, s.y, 1, 1);
      }
      if (on.plane) for (const l of planeLights(cam, t)) {
        g.fillStyle = l.color;
        g.fillRect(l.x, l.y, 1, 1);
      }
    },
    // Things on the buildings and road (drawn on top of the level picture).
    drawNear(g, on, cam, t) {
      if (on.windows) {
        // now and then one window lights up white for a few seconds
        if (winRnd() < 0.04 && level.windows.length) {
          winOn.set(Math.floor(winRnd() * level.windows.length), t + 2 + winRnd() * 4);
        }
        for (const [i, until] of winOn) {
          if (t > until) {
            winOn.delete(i);
            continue;
          }
          const [wx, wy] = level.windows[i];
          if (wx - cam > -4 && wx - cam < GAME_W + 4) {
            g.fillStyle = HEX.yellow;
            g.fillRect(wx - cam, wy, 2, 3);
          }
        }
      }
      if (on.antennaLights && antennaLightOn(t)) {
        g.fillStyle = HEX.white;
        for (const [lx, ly] of level.lights) if (lx - cam > -2 && lx - cam < GAME_W + 2) g.fillRect(lx - cam, ly, 1, 1);
      }
      if (on.palms) {
        for (const [px, py] of level.palms || []) if (px - cam > -10 && px - cam < GAME_W + 2) drawSprite(g, PALM, px - cam, py);
      }
      if (on.streetLights) {
        for (const [sx, sy] of level.streetLights || []) {
          if (sx - cam < -6 || sx - cam > GAME_W + 2) continue;
          drawSprite(g, STREET_LIGHT, sx - cam, sy);
          g.fillStyle = HEX.yellow; // little pool of light on the road
          for (let k = -3; k <= 4; k += 2) g.fillRect(sx - cam + k, sy + 13, 1, 1);
        }
      }
      if (on.warningLights && warningLightOn(t)) {
        g.fillStyle = HEX.red;
        for (const [wx, wy] of level.warn || []) if (wx - cam > -2 && wx - cam < GAME_W + 2) g.fillRect(wx - cam, wy, 2, 1);
      }
      if (on.ambulance && level.ambulance) {
        const [ax, ay] = level.ambulance;
        drawSprite(g, AMBULANCE[Math.floor(t * 4) % 2], ax - cam, ay);
      }
      if (on.cars || on.nightCars) {
        for (const c of on.nightCars ? nightCars : cars) {
          const x = carX(c, t, level.width) - cam;
          if (x > -8 && x < GAME_W + 8) drawSprite(g, c.sprite, Math.round(x), c.y);
        }
      }
    },
  };
}
