// Press Start 2P as a hard-edged 8x8 glyph atlas (no Phaser needed, so the
// picks page and the cabinet panels can use it too). Each glyph is drawn 8x
// larger, then every one of its 8x8 pixels is sampled at its centre and made
// fully on or fully off: crisp, unsmoothed arcade letters.
export const FONT_FAMILY = 'Press Start 2P';
// ' ' .. '~' (same order as Phaser's RetroFont TEXT_SET1)
export const FONT_CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const CELL = 8;
const COLS = 16;
const ZOOM = 8;
const BASELINE = 8; // the baseline sits 8 pixels below the top of the cell

export async function loadFontFace(url) {
  const face = new FontFace(FONT_FAMILY, `url(${url})`);
  await face.load();
  document.fonts.add(face);
}

let atlas = null;
export function fontAtlasCanvas() {
  if (atlas) return atlas;
  const BIG = CELL * ZOOM;
  const scratch = document.createElement('canvas');
  scratch.width = BIG;
  scratch.height = BIG;
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  sctx.font = `${BIG}px "${FONT_FAMILY}"`;
  sctx.textBaseline = 'alphabetic';
  sctx.textAlign = 'left';
  sctx.fillStyle = '#FFFFFF';
  const rows = Math.ceil(FONT_CHARS.length / COLS);
  const out = document.createElement('canvas');
  out.width = COLS * CELL;
  out.height = rows * CELL;
  const octx = out.getContext('2d');
  const img = octx.createImageData(out.width, out.height);
  for (let i = 0; i < FONT_CHARS.length; i++) {
    sctx.clearRect(0, 0, BIG, BIG);
    sctx.fillText(FONT_CHARS[i], 0, BASELINE * ZOOM);
    const src = sctx.getImageData(0, 0, BIG, BIG).data;
    const ox = (i % COLS) * CELL;
    const oy = Math.floor(i / COLS) * CELL;
    for (let py = 0; py < CELL; py++) {
      for (let px = 0; px < CELL; px++) {
        const a = src[((py * ZOOM + ZOOM / 2) * BIG + px * ZOOM + ZOOM / 2) * 4 + 3];
        if (a >= 128) {
          const o = ((oy + py) * out.width + ox + px) * 4;
          img.data[o] = img.data[o + 1] = img.data[o + 2] = img.data[o + 3] = 255;
        }
      }
    }
  }
  octx.putImageData(img, 0, 0);
  // Only keep it once the real font is loaded (otherwise try again next time).
  const ready = !document.fonts || document.fonts.check(`8px "${FONT_FAMILY}"`);
  if (ready) atlas = out;
  return out;
}

// Draw text on a plain 2D canvas with the atlas (capitals, 8 px cells).
const tinted = new Map();
function tintedAtlas(color) {
  if (!atlas) tinted.clear(); // font not ready yet: don't keep tinted copies either
  if (!tinted.has(color) || !atlas) {
    const a = fontAtlasCanvas();
    const c = document.createElement('canvas');
    c.width = a.width;
    c.height = a.height;
    const g = c.getContext('2d');
    g.drawImage(a, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    tinted.set(color, c);
  }
  return tinted.get(color);
}
export function drawText2D(ctx, str, x, y, color) {
  const a = tintedAtlas(color);
  [...String(str).toUpperCase()].forEach((ch, i) => {
    const idx = FONT_CHARS.indexOf(ch);
    if (idx < 0) return;
    ctx.drawImage(a, (idx % COLS) * CELL, Math.floor(idx / COLS) * CELL, CELL, CELL, Math.round(x + i * CELL), Math.round(y), CELL, CELL);
  });
}
