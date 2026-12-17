import { HEX } from '../../kit/palette.js';
import { ditherRect, ditherGradient, pixelCircle, seeded, recolor } from '../../kit/pixels.js';

// City art for level 1 ("city, morning"), drawn in code.
// Rule: everything you can crash into is clear and strong; the background is
// soft and low in contrast, so it can never be mistaken for an obstacle.

// Building colour sets (per level "look"). Each building takes one by its shade.
export const BUILDING_STYLES = {
  grey: [
    { body: HEX.midGrey, lit: HEX.lightGrey, dark: HEX.darkGrey },
    { body: HEX.lightGrey, lit: HEX.white, dark: HEX.midGrey },
    { body: HEX.darkGrey, lit: HEX.midGrey, dark: HEX.black },
  ],
  // sunset: darker buildings with orange sunlit edges
  dusk: [
    { body: HEX.darkGrey, lit: HEX.orange, dark: HEX.black },
    { body: HEX.deepPurple, lit: HEX.hotPink, dark: HEX.midnight },
    { body: HEX.brown, lit: HEX.orange, dark: HEX.black },
  ],
  // night: dark buildings, edges just visible
  night: [
    { body: HEX.darkGrey, lit: HEX.midGrey, dark: HEX.black },
    { body: HEX.deepPurple, lit: HEX.midGrey, dark: HEX.midnight },
    { body: HEX.midnight, lit: HEX.darkGrey, dark: HEX.black },
  ],
  // warm brick buildings mixed with grey ones
  brick: [
    { body: HEX.brown, lit: HEX.orange, dark: HEX.darkGrey },
    { body: HEX.lightGrey, lit: HEX.white, dark: HEX.midGrey },
    { body: HEX.brown, lit: HEX.orange, dark: HEX.black },
  ],
};

// Window colours: [chance, colour] from top to bottom; the rest is the last one.
export const WINDOW_STYLES = {
  morning: [[0.12, HEX.white], [0.55, HEX.skyBlue], [1, HEX.royalBlue]], // sky reflections
  glare: [[0.3, HEX.white], [0.45, HEX.yellow], [0.75, HEX.skyBlue], [1, HEX.royalBlue]], // sun on the glass
  warm: [[0.2, HEX.yellow], [0.4, HEX.white], [0.7, HEX.royalBlue], [1, HEX.skyBlue]], // warm afternoon light
  dusk: [[0.25, HEX.yellow], [0.45, HEX.orange], [0.75, HEX.deepPurple], [1, HEX.midnight]], // lights coming on
  night: [[0.45, HEX.yellow], [0.5, HEX.white], [0.8, HEX.midnight], [1, HEX.black]], // lit windows
};

// One building (x, y = top-left on the canvas, w x h). Windows, edges and a
// few rooftop details, all from the palette. `seed` keeps it the same each time.
// `info` (optional) collects window and antenna-light positions, for animation.
// `look` (optional): { buildings: 'grey' | 'brick', windows: 'morning' | 'glare' | 'warm' }.
export function drawBuilding(ctx, x, y, w, h, shadeIndex = 0, seed = 1, info = null, look = {}) {
  const shades = BUILDING_STYLES[look.buildings] || BUILDING_STYLES.grey;
  const windows = WINDOW_STYLES[look.windows] || WINDOW_STYLES.morning;
  const s = shades[shadeIndex % shades.length];
  const rnd = seeded(seed * 7919 + w * 31 + h);
  ctx.fillStyle = s.body;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = s.lit; // lit left side and top ledge
  ctx.fillRect(x, y, 2, h);
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = s.dark; // shadow side and ledge underline
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillRect(x + 2, y + 2, w - 4, 1);

  // Windows: 2x3, every 5 px across and 6 px down. Morning: sky reflections.
  for (let wy = y + 6; wy + 3 < y + h - 4; wy += 6) {
    for (let wx = x + 4; wx + 2 < x + w - 3; wx += 5) {
      const r = rnd();
      ctx.fillStyle = windows.find(([chance]) => r < chance)[1];
      ctx.fillRect(wx, wy, 2, 3);
      if (info) info.windows.push([wx, wy, ctx.fillStyle]);
    }
  }

  // Rooftop details (never on roofs with people: pass seed 0 to skip them).
  if (seed && w >= 30) {
    const kind = Math.floor(rnd() * 3);
    if (kind === 0) {
      // water tank on legs
      const tx = x + 6 + Math.floor(rnd() * (w - 20));
      ctx.fillStyle = HEX.brown;
      ctx.fillRect(tx, y - 7, 7, 5);
      ctx.fillStyle = HEX.darkGrey;
      ctx.fillRect(tx + 1, y - 2, 1, 2);
      ctx.fillRect(tx + 5, y - 2, 1, 2);
      ctx.fillRect(tx - 1, y - 8, 9, 1);
    } else if (kind === 1) {
      // antenna with a red light
      const ax = x + w - 8;
      ctx.fillStyle = HEX.darkGrey;
      ctx.fillRect(ax, y - 9, 1, 9);
      ctx.fillStyle = HEX.red;
      ctx.fillRect(ax, y - 10, 1, 1);
      if (info) info.lights.push([ax, y - 10]);
    } else {
      // air conditioning box
      const bx = x + 4 + Math.floor(rnd() * (w - 16));
      ctx.fillStyle = s.lit;
      ctx.fillRect(bx, y - 4, 8, 4);
      ctx.fillStyle = s.dark;
      ctx.fillRect(bx + 2, y - 3, 4, 1);
    }
  }
}

// A smooth sky: colour stops from top (0) to bottom (1). Skies are the one
// place where colours between the palette colours are allowed (style guide 0.3).
function smoothSky(ctx, w, top, bottom, stops) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  for (const [at, col] of stops) g.addColorStop(at, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, w, bottom - top);
}

// Stars (fixed; some twinkle on top in the game) and a crescent moon.
export const STAR_SEED = 99;
function nightStarsAndMoon(ctx, w, top, bottom) {
  const h = bottom - top;
  const rnd = seeded(STAR_SEED);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = rnd() < 0.3 ? HEX.white : HEX.lightGrey;
    ctx.fillRect(Math.floor(rnd() * w), top + Math.floor(rnd() * h * 0.6), 1, 1);
  }
  const mx = Math.round(w * 0.78);
  ctx.fillStyle = HEX.lightGrey;
  pixelCircle(ctx, mx, top + 34, 8);
  ctx.fillStyle = HEX.white;
  pixelCircle(ctx, mx - 1, top + 33, 7);
  const g = ctx.createLinearGradient(0, top, 0, bottom); // bite out of the moon in sky colour
  g.addColorStop(0, HEX.black);
  g.addColorStop(0.5, HEX.midnight);
  g.addColorStop(1, '#2C2352');
  ctx.fillStyle = g;
  pixelCircle(ctx, mx + 4, top + 31, 6);
}

// Sunset helpers: colour bands with soft edges, and the setting sun.
const SUNSET_4 = [
  [0.0, HEX.deepPurple],
  [0.22, HEX.hotPink],
  [0.42, HEX.orange],
  [0.66, HEX.yellow],
];
// mode 'dither': long ordered-dither blends; 'stripes': horizontal lines of the
// next colour that get thicker (no dots). edge = height of each blend in px.
function sunsetBands(ctx, w, top, bottom, bands, mode, edge) {
  const h = bottom - top;
  const ys = bands.map(([f]) => top + Math.round(h * f));
  bands.forEach(([, col], i) => {
    const y1 = i + 1 < bands.length ? ys[i + 1] : bottom;
    ctx.fillStyle = col;
    ctx.fillRect(0, ys[i], w, y1 - ys[i]);
  });
  for (let i = 1; i < bands.length; i++) {
    const from = bands[i - 1][1];
    const to = bands[i][1];
    const y0 = Math.max(top, ys[i] - Math.round(edge / 2));
    if (mode === 'dither') ditherGradient(ctx, 0, y0, w, edge, from, to);
    else {
      // stripes: in each row block of 4, the next colour takes 0..4 rows
      ctx.fillStyle = from;
      ctx.fillRect(0, y0, w, edge);
      ctx.fillStyle = to;
      for (let y = 0; y < edge; y++) {
        const share = Math.floor((y / edge) * 5); // 0..4 rows out of 4
        if (y % 4 < share) ctx.fillRect(0, y0 + y, w, 1);
      }
    }
  }
}
function sunsetSun(ctx, w, bottom) {
  ctx.fillStyle = HEX.white;
  pixelCircle(ctx, Math.round(w * 0.68), bottom - 62, 16);
}

// Morning sky versions to pick from. All keep the lower sky (where you fly)
// plain and calm.
export const SKIES = {
  A: {
    name: 'Smooth fade',
    note: 'Royal blue at the top fading into sky blue, with a fine dither (no stripes)',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      ctx.fillStyle = HEX.skyBlue;
      ctx.fillRect(0, top, w, h);
      ditherGradient(ctx, 0, top, w, Math.round(h * 0.45), HEX.royalBlue, HEX.skyBlue);
    },
  },
  B: {
    name: 'Retro lines',
    note: 'Classic 80s: royal blue lines that get thinner and further apart',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      ctx.fillStyle = HEX.royalBlue;
      ctx.fillRect(0, top, w, Math.round(h * 0.08));
      ctx.fillStyle = HEX.skyBlue;
      let y = top + Math.round(h * 0.08);
      ctx.fillRect(0, y, w, bottom - y);
      // alternating bands: blue line, then a growing gap
      let line = 5;
      let gap = 2;
      ctx.fillStyle = HEX.royalBlue;
      while (line > 0 && y < top + h * 0.5) {
        y += gap;
        ctx.fillRect(0, y, w, line);
        y += line;
        line -= 1;
        gap += 3;
      }
    },
  },
  D: {
    name: 'Deep afternoon blue',
    note: 'Deep royal blue high up, slowly fading to sky blue: later in the day than the morning',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      ctx.fillStyle = HEX.skyBlue;
      ctx.fillRect(0, top, w, h);
      ditherGradient(ctx, 0, top, w, Math.round(h * 0.7), HEX.royalBlue, HEX.skyBlue);
    },
  },
  F: {
    name: 'Soft bands',
    note: 'A calm band of darker blue at the top, a very short soft edge, then plain sky blue (far fewer dots)',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      ctx.fillStyle = HEX.skyBlue;
      ctx.fillRect(0, top, w, h);
      const band = Math.round(h * 0.16);
      ctx.fillStyle = HEX.royalBlue;
      ctx.fillRect(0, top, w, band);
      // short soft edge: 3, 2, 1 in 4 pixels blue, two rows each
      [3, 2, 1].forEach((level, i) => ditherRect(ctx, 0, top + band + i * 2, w, 2, HEX.skyBlue, HEX.royalBlue, level));
    },
  },
  S: {
    name: 'Sunset bands',
    note: 'Purple, pink, orange and yellow bands with short soft edges, a big sun low behind the skyline',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      const bands = [
        [0.0, HEX.deepPurple],
        [0.22, HEX.hotPink],
        [0.42, HEX.orange],
        [0.66, HEX.yellow],
      ];
      bands.forEach(([from, col], i) => {
        const y0 = top + Math.round(h * from);
        const y1 = i + 1 < bands.length ? top + Math.round(h * bands[i + 1][0]) : bottom;
        ctx.fillStyle = col;
        ctx.fillRect(0, y0, w, y1 - y0);
        if (i > 0) [3, 2, 1].forEach((lv, j) => ditherRect(ctx, 0, y0 + j * 2, w, 2, col, bands[i - 1][1], lv));
      });
      // big sun, low, half hidden behind the far skyline
      ctx.fillStyle = HEX.white;
      pixelCircle(ctx, Math.round(w * 0.68), bottom - 62, 16);
    },
  },
  // ---- sunset versions to compare (Jozo: the bands change too abruptly) ----
  S2: {
    name: 'Long soft edges',
    note: 'Same colours, but every change is a long, gradual dot pattern',
    draw(ctx, w, top, bottom) {
      sunsetBands(ctx, w, top, bottom, SUNSET_4, 'dither', 26);
      sunsetSun(ctx, w, bottom);
    },
  },
  S3: {
    name: 'Stripe blend',
    note: 'Classic 80s: thin lines of the next colour that get thicker — no dots',
    draw(ctx, w, top, bottom) {
      sunsetBands(ctx, w, top, bottom, SUNSET_4, 'stripes', 30);
      sunsetSun(ctx, w, bottom);
    },
  },
  S4: {
    name: 'Calm two-tone',
    note: 'Just purple above and orange below, with one long soft change',
    draw(ctx, w, top, bottom) {
      sunsetBands(ctx, w, top, bottom, [[0, HEX.deepPurple], [0.45, HEX.orange]], 'dither', 60);
      sunsetSun(ctx, w, bottom);
    },
  },
  S5: {
    name: 'More steps',
    note: 'An extra colour in between (purple, pink, red, orange, yellow): smaller jumps',
    draw(ctx, w, top, bottom) {
      sunsetBands(ctx, w, top, bottom, [[0, HEX.deepPurple], [0.2, HEX.hotPink], [0.38, HEX.red], [0.55, HEX.orange], [0.74, HEX.yellow]], 'dither', 16);
      sunsetSun(ctx, w, bottom);
    },
  },
  // ---- smooth morning skies to compare (level 1) ----
  M1: {
    name: 'Soft morning',
    note: 'Sky blue fading smoothly to a soft white-blue at the horizon',
    smooth: true,
    draw(ctx, w, top, bottom) {
      smoothSky(ctx, w, top, bottom, [[0, HEX.skyBlue], [0.55, HEX.skyBlue], [1, '#DDEFFF']]);
    },
  },
  M2: {
    name: 'Deep to pale',
    note: 'Deeper blue high up, sky blue in the middle, pale near the horizon',
    smooth: true,
    draw(ctx, w, top, bottom) {
      smoothSky(ctx, w, top, bottom, [[0, '#3F86E8'], [0.45, HEX.skyBlue], [1, '#DDEFFF']]);
    },
  },
  M3: {
    name: 'Morning glow',
    note: 'Sky blue with a soft warm glow at the horizon, like the sun just came up',
    smooth: true,
    draw(ctx, w, top, bottom) {
      smoothSky(ctx, w, top, bottom, [[0, HEX.skyBlue], [0.6, HEX.skyBlue], [0.85, '#BFE0F4'], [1, '#FFE9A8']]);
    },
  },
  M4: {
    name: 'Soft morning + glow',
    note: 'M1 and M3 together: soft white-blue towards the horizon, a warm glow right at the bottom',
    smooth: true,
    draw(ctx, w, top, bottom) {
      smoothSky(ctx, w, top, bottom, [[0, HEX.skyBlue], [0.55, HEX.skyBlue], [0.84, '#DDEFFF'], [1, '#FFEDB8']]);
    },
  },
  DS: {
    name: 'Smooth afternoon',
    note: 'Deep blue at the top fading smoothly into sky blue (smooth sky, allowed since 2026-12-15)',
    smooth: true,
    draw(ctx, w, top, bottom) {
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, HEX.royalBlue);
      g.addColorStop(0.6, HEX.skyBlue);
      g.addColorStop(1, HEX.skyBlue);
      ctx.fillStyle = g;
      ctx.fillRect(0, top, w, bottom - top);
    },
  },
  SM: {
    name: 'Smooth gradient',
    note: 'A real smooth gradient (purple, pink, orange, yellow). Picked for sunset (2026-12-15)',
    smooth: true,
    draw(ctx, w, top, bottom) {
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, HEX.deepPurple);
      g.addColorStop(0.3, HEX.hotPink);
      g.addColorStop(0.6, HEX.orange);
      g.addColorStop(1, HEX.yellow);
      ctx.fillStyle = g;
      ctx.fillRect(0, top, w, bottom - top);
      sunsetSun(ctx, w, bottom);
    },
  },
  NS: {
    name: 'Smooth night',
    note: 'Black at the top fading smoothly to midnight blue and a hint of purple at the horizon, stars, a crescent moon',
    smooth: true,
    draw(ctx, w, top, bottom) {
      smoothSky(ctx, w, top, bottom, [[0, HEX.black], [0.5, HEX.midnight], [1, '#2C2352']]);
      nightStarsAndMoon(ctx, w, top, bottom);
    },
  },
  N: {
    name: 'Night',
    note: 'Midnight blue with a deeper top, stars and a moon',
    draw(ctx, w, top, bottom) {
      const h = bottom - top;
      ctx.fillStyle = HEX.midnight;
      ctx.fillRect(0, top, w, h);
      ctx.fillStyle = HEX.black;
      ctx.fillRect(0, top, w, Math.round(h * 0.14));
      [3, 2, 1].forEach((lv, j) => ditherRect(ctx, 0, top + Math.round(h * 0.14) + j * 2, w, 2, HEX.midnight, HEX.black, lv));
      const rnd = seeded(99);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = rnd() < 0.3 ? HEX.white : HEX.lightGrey;
        ctx.fillRect(Math.floor(rnd() * w), top + Math.floor(rnd() * h * 0.6), 1, 1);
      }
      ctx.fillStyle = HEX.lightGrey; // moon
      pixelCircle(ctx, Math.round(w * 0.78), top + 34, 8);
      ctx.fillStyle = HEX.white;
      pixelCircle(ctx, Math.round(w * 0.78) - 1, top + 33, 7);
      ctx.fillStyle = HEX.midnight; // crescent bite
      pixelCircle(ctx, Math.round(w * 0.78) + 4, top + 31, 6);
    },
  },
  E: {
    name: 'Deep blue + haze',
    note: 'The deep afternoon blue, with thin haze lines low behind the far skyline',
    draw(ctx, w, top, bottom) {
      SKIES.D.draw(ctx, w, top, bottom);
      SKIES.H.draw(ctx, w, top, bottom, true);
    },
  },
  H: {
    name: 'Hazy',
    note: 'Sky blue with thin haze lines low over the city (afternoon)',
    draw(ctx, w, top, bottom, hazeOnly = false) {
      const h = bottom - top;
      if (!hazeOnly) {
        ctx.fillStyle = HEX.skyBlue;
        ctx.fillRect(0, top, w, h);
      }
      // 80s haze: thin light lines that get closer together towards the horizon.
      ctx.fillStyle = HEX.lightGrey;
      // Only low down, behind the far skyline, so it never looks like wires
      // in the flying area.
      let y = top + Math.round(h * 0.8);
      for (const gap of [6, 5, 4, 3, 3, 2, 2, 1, 1]) {
        if (y >= bottom) break;
        ctx.fillRect(0, y, w, 1);
        y += gap + 1;
      }
      if (y < bottom) ctx.fillRect(0, y, w, bottom - y);
    },
  },
  C: {
    name: 'Plain',
    note: 'Just sky blue: the calmest, most classic look',
    draw(ctx, w, top, bottom) {
      ctx.fillStyle = HEX.skyBlue;
      ctx.fillRect(0, top, w, bottom - top);
    },
  },
};

export function drawSky(ctx, w, top, bottom, key = 'A') {
  (SKIES[key] || SKIES.A).draw(ctx, w, top, bottom);
}

// Cloud versions to pick from. Each draws one cloud of about width w.
function puffy(ctx, x, y, w, rnd) {
  const r = Math.max(3, Math.round(w / 6));
  const n = Math.max(3, Math.round(w / (r * 1.4)));
  const centers = [];
  for (let i = 0; i < n; i++) {
    const cx = x + r + Math.round(((w - 2 * r) * i) / (n - 1));
    const lift = i === 0 || i === n - 1 ? 0 : Math.round(r * (0.4 + rnd() * 0.6));
    const rr = i === 0 || i === n - 1 ? r - 1 : r + Math.round(rnd() * 2);
    centers.push([cx, y + r * 2 - lift, rr]);
  }
  ctx.fillStyle = HEX.lightGrey; // soft grey underside, 1 px lower
  for (const [cx, cy, rr] of centers) pixelCircle(ctx, cx, cy + 1, rr);
  ctx.fillRect(x + r, y + r * 2 + 1, w - 2 * r, r);
  ctx.fillStyle = HEX.white;
  for (const [cx, cy, rr] of centers) pixelCircle(ctx, cx, cy, rr);
  ctx.fillRect(x + r, y + r * 2, w - 2 * r, r);
}

export const CLOUDS = {
  A: {
    name: 'Puffy',
    note: 'Round, soft clouds with a light grey underside',
    layout: [[10, 30, 44], [150, 62, 30], [300, 22, 56], [470, 78, 36], [640, 40, 48], [800, 70, 32]],
    draw: puffy,
  },
  B: {
    name: 'Streaks',
    note: 'Long, thin morning clouds — very calm',
    layout: [[0, 30, 70], [130, 58, 46], [260, 20, 90], [420, 72, 54], [560, 40, 80], [740, 64, 60]],
    draw(ctx, x, y, w) {
      ctx.fillStyle = HEX.lightGrey;
      ctx.fillRect(x + 3, y + 3, w - 6, 1);
      ctx.fillStyle = HEX.white;
      ctx.fillRect(x + 4, y, w - 14, 1);
      ctx.fillRect(x, y + 1, w, 2);
      ctx.fillRect(x + 10, y - 1, Math.round(w / 3), 1);
    },
  },
  C: {
    name: 'Few and small',
    note: 'Just a couple of small puffy clouds — least busy',
    layout: [[60, 40, 26], [420, 66, 22], [700, 30, 28]],
    draw: puffy,
  },
};

// All clouds of one version into a wide strip (canvas context), repeating.
// tint (optional): recolour the clouds, e.g. pink for sunset, purple at night.
export const CLOUD_TINTS = {
  sunset: { [HEX.white]: HEX.deepPurple, [HEX.lightGrey]: HEX.midnight },
  night: { [HEX.white]: HEX.deepPurple, [HEX.lightGrey]: HEX.midnight },
};
export function drawClouds(ctx, key = 'A', tint = null) {
  const c = CLOUDS[key] || CLOUDS.A;
  c.layout.forEach(([x, y, w], i) => c.draw(ctx, x, y, w, seeded(i + 11)));
  if (tint && CLOUD_TINTS[tint]) recolor(ctx.canvas, CLOUD_TINTS[tint]);
}

// Old single cloud helper (puffy), used by the close-up.
export function drawCloud(ctx, x, y, w, seed = 1) {
  puffy(ctx, x, y, w, seeded(seed));
}

// Far-away skyline: soft, lightly dithered (mostly sky blue with a little royal
// blue), low and low-contrast so it reads as "far away", never as an obstacle.
// tone: 'blue' | 'grey' (dotted, soft) or 'purple' (solid silhouette, for sunset/night)
export function drawSkyline(ctx, width, baseY, seed = 3, tone = 'blue') {
  const far = tone === 'grey' ? HEX.lightGrey : HEX.royalBlue;
  const solid = tone === 'purple' ? HEX.deepPurple : null;
  const rnd = seeded(seed);
  let x = 0;
  while (x < width) {
    const w = 8 + Math.floor(rnd() * 16);
    const h = 16 + Math.floor(rnd() * 40);
    if (solid) {
      ctx.fillStyle = solid;
      ctx.fillRect(x, baseY - h, w, h);
    } else ditherRect(ctx, x, baseY - h, w, h, HEX.skyBlue, far, 1);
    x += w + Math.floor(rnd() * 3);
  }
}
