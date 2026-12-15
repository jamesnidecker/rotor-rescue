import { HEX } from '../../kit/palette.js';
import { drawText2D } from '../../kit/fontAtlas.js';
import { logoLetterCanvas, LOGO_STYLES, LOGO_CELL } from '../../kit/logo.js';
import { drawSprite } from '../../kit/pixels.js';

// Arcade cabinet side panels for iPad / wide screens (design doc §2).
// Three versions to pick from. All drawn in game pixels, palette colours only.
export const CABINET_STYLES = {
  A: { name: 'A: Marquee', note: 'Purple panels with the logo letters standing up: ROTOR left, RESCUE right, sunset stripes at the bottom' },
  B: { name: 'B: Score panels', note: 'Black panels with your score and hi-score (left), level and lives (right)' },
  C: { name: 'C: Neon stripes', note: 'Dark blue with sunset stripes along the edge and 8BLIP ARCADE standing up' },
};

const score6 = (n) => String(Math.max(0, Math.floor(n || 0)) % 1000000).padStart(6, '0');

// Sunset stripes at the bottom: bands that get thinner, like 80s cabinet art.
function sunsetStripes(g, w, h) {
  const bands = [
    [HEX.yellow, 6],
    [HEX.orange, 5],
    [HEX.hotPink, 4],
    [HEX.deepPurple, 3],
  ];
  let y = h - 44;
  for (const [col, t] of bands) {
    g.fillStyle = col;
    g.fillRect(0, y, w, t);
    y += t + 3;
  }
}

// Text helpers for narrow panels: centred, or stacked one letter per line.
const centre = (g, w, str, y, col) => drawText2D(g, str, Math.round((w - str.length * 8) / 2), y, col);
function stacked(g, w, str, y, col) {
  [...str].forEach((ch, i) => ch !== ' ' && drawText2D(g, ch, Math.round((w - 8) / 2), y + i * 9, col));
}
// A 6-digit score in two lines of 3 when the panel is narrow.
function score(g, w, value, y, col) {
  const s = score6(value);
  if (w >= 52) centre(g, w, s, y, col);
  else {
    centre(g, w, s.slice(0, 3), y, col);
    centre(g, w, s.slice(3), y + 9, col);
  }
}

export function drawCabinet(g, side, w, h, data, styleKey = 'A', heliFrame = null) {
  const inner = side === 'left' ? w - 1 : 0; // the edge next to the play area
  if (styleKey === 'A') {
    g.fillStyle = HEX.deepPurple;
    g.fillRect(0, 0, w, h);
    g.fillStyle = HEX.hotPink;
    g.fillRect(inner, 0, 1, h);
    g.fillRect(side === 'left' ? 2 : w - 3, 0, 1, h);
    // logo letters standing up, one under the other
    const word = side === 'left' ? 'ROTOR' : 'RESCUE';
    const st = LOGO_STYLES[data.logo || 'A'];
    // twice as big when the panel is wide enough (whole multiples only)
    const k = w >= LOGO_CELL.w * 2 + 10 && 18 + word.length * (LOGO_CELL.h + 1) * 2 < h - 50 ? 2 : 1;
    [...word].forEach((ch, i) =>
      g.drawImage(logoLetterCanvas(ch, st), Math.round((w - LOGO_CELL.w * k) / 2), 18 + i * (LOGO_CELL.h + 1) * k, LOGO_CELL.w * k, LOGO_CELL.h * k)
    );
    sunsetStripes(g, w, h);
    return;
  }
  if (styleKey === 'B') {
    g.fillStyle = HEX.black;
    g.fillRect(0, 0, w, h);
    g.fillStyle = HEX.cyan;
    g.fillRect(inner, 0, 1, h);
    if (side === 'left') {
      centre(g, w, '1UP', 30, HEX.cyan);
      score(g, w, data.score, 42, HEX.yellow);
      centre(g, w, 'HI', 76, HEX.cyan);
      score(g, w, data.hiScore, 88, HEX.yellow);
      stacked(g, w, 'ROTOR', 130, HEX.white);
    } else {
      centre(g, w, 'LV', 30, HEX.cyan);
      centre(g, w, String(data.level || 1).padStart(2, '0'), 42, HEX.yellow);
      for (let i = 0; i < (data.lives ?? 3); i++) if (heliFrame) drawSprite(g, heliFrame, Math.round((w - 16) / 2), 70 + i * 14);
      stacked(g, w, 'RESCUE', 130, HEX.white);
    }
    sunsetStripes(g, w, h);
    return;
  }
  // C: neon stripes
  g.fillStyle = HEX.midnight;
  g.fillRect(0, 0, w, h);
  const cols = [HEX.yellow, HEX.orange, HEX.hotPink, HEX.deepPurple];
  cols.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(side === 'left' ? w - 3 - i * 4 : 1 + i * 4, 0, 2, h);
  });
  const text = side === 'left' ? '8BLIP' : 'ARCADE';
  const free = w - 18; // room next to the stripes
  const cx = side === 'left' ? Math.round((free - 8) / 2) : 18 + Math.round((free - 8) / 2);
  [...text].forEach((ch, i) => drawText2D(g, ch, Math.max(1, cx), 40 + i * 10, HEX.cyan));
}
