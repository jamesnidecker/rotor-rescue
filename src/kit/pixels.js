import { HEX } from './palette.js';

// Pixel art drawn in code. A sprite is a list of strings, one character per
// pixel. Each character names a palette colour; '.' is transparent.
// Only palette colours can be used, so art always stays inside the 16 colours.
export const PIXEL_KEYS = {
  K: HEX.black,
  N: HEX.midnight,
  P: HEX.deepPurple,
  B: HEX.royalBlue,
  S: HEX.skyBlue,
  C: HEX.cyan,
  W: HEX.white,
  L: HEX.lightGrey,
  M: HEX.midGrey,
  D: HEX.darkGrey,
  R: HEX.red,
  O: HEX.orange,
  Y: HEX.yellow,
  G: HEX.green,
  H: HEX.hotPink,
  U: HEX.brown,
};

export function spriteSize(rows) {
  return { w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}

// Draw a sprite onto a 2D canvas context (whole pixels, no smoothing).
export function drawSprite(ctx, rows, x, y, scale = 1, flipX = false) {
  const { w } = spriteSize(rows);
  for (let py = 0; py < rows.length; py++) {
    const row = rows[py];
    for (let px = 0; px < row.length; px++) {
      const c = PIXEL_KEYS[row[px]];
      if (!c) continue;
      const dx = flipX ? w - 1 - px : px;
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x + dx * scale), Math.round(y + py * scale), scale, scale);
    }
  }
}

// A sprite as its own canvas (e.g. to add as a Phaser texture).
export function spriteCanvas(rows, scale = 1) {
  const { w, h } = spriteSize(rows);
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  drawSprite(c.getContext('2d'), rows, 0, 0, scale);
  return c;
}

// Several animation frames side by side in one canvas (a sprite sheet).
export function sheetCanvas(frames, scale = 1) {
  const { w, h } = spriteSize(frames[0]);
  const c = document.createElement('canvas');
  c.width = w * scale * frames.length;
  c.height = h * scale;
  const ctx = c.getContext('2d');
  frames.forEach((f, i) => drawSprite(ctx, f, i * w * scale, 0, scale));
  return c;
}

// 80s-style "gradient": two palette colours mixed with an ordered dither.
// level 0..4: 0 = all colour A, 2 = checkerboard, 4 = all colour B.
const BAYER = [
  [0, 2],
  [3, 1],
];
export function ditherRect(ctx, x, y, w, h, colA, colB, level) {
  ctx.fillStyle = colA;
  ctx.fillRect(x, y, w, h);
  if (level <= 0) return;
  ctx.fillStyle = colB;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (BAYER[(y + py) & 1][(x + px) & 1] < level) ctx.fillRect(x + px, y + py, 1, 1);
    }
  }
}

// Small deterministic random generator, so generated art is the same every time.
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

// Smooth 80s-style vertical gradient between two palette colours, using a 4x4
// ordered dither (17 steps), so there are no visible stripes.
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
export function ditherGradient(ctx, x, y, w, h, colTop, colBottom) {
  for (let py = 0; py < h; py++) {
    const level = Math.round((16 * py) / Math.max(1, h - 1)); // 0 = top colour, 16 = bottom colour
    for (let px = 0; px < w; px++) {
      const useBottom = BAYER4[(y + py) & 3][(x + px) & 3] < level;
      ctx.fillStyle = useBottom ? colBottom : colTop;
      ctx.fillRect(x + px, y + py, 1, 1);
    }
  }
}

// Filled pixel circle (for round shapes like clouds).
export function pixelCircle(ctx, cx, cy, r) {
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy) + 0.3);
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

// Palette swap on a finished canvas: replace colours, e.g. { '#FFFFFF': '#FF4FA3' }.
export function recolor(canvas, map) {
  const g = canvas.getContext('2d');
  const img = g.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const pairs = Object.entries(map).map(([from, to]) => [rgb(from), rgb(to)]);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    for (const [f, t] of pairs) {
      if (d[i] === f[0] && d[i + 1] === f[1] && d[i + 2] === f[2]) {
        d[i] = t[0];
        d[i + 1] = t[1];
        d[i + 2] = t[2];
        break;
      }
    }
  }
  g.putImageData(img, 0, 0);
  return canvas;
}
