import { HEX } from './palette.js';

// Chunky 3D pixel letters for logos (style guide §8: own hand-drawn letters,
// not Press Start 2P). Each letter is 9x11 pixels with 3-pixel strokes.
// Rendered with a black outline, a "depth" edge underneath (3D block effect)
// and a shadow. Letters available: the ones in BLOCK_FONT (add more as needed).
const X = 'X';
export const BLOCK_FONT = {
  R: ['XXXXXXXX.', 'XXXXXXXXX', 'XXX...XXX', 'XXX...XXX', 'XXXXXXXXX', 'XXXXXXXX.', 'XXX.XXX..', 'XXX..XXX.', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX'],
  O: ['.XXXXXXX.', 'XXXXXXXXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXXXXXXXX', '.XXXXXXX.'],
  T: ['XXXXXXXXX', 'XXXXXXXXX', '...XXX...', '...XXX...', '...XXX...', '...XXX...', '...XXX...', '...XXX...', '...XXX...', '...XXX...', '...XXX...'],
  E: ['XXXXXXXXX', 'XXXXXXXXX', 'XXX......', 'XXX......', 'XXXXXXX..', 'XXXXXXX..', 'XXX......', 'XXX......', 'XXX......', 'XXXXXXXXX', 'XXXXXXXXX'],
  S: ['.XXXXXXXX', 'XXXXXXXXX', 'XXX......', 'XXX......', 'XXXXXXXX.', '.XXXXXXXX', '......XXX', '......XXX', '......XXX', 'XXXXXXXXX', 'XXXXXXXX.'],
  C: ['.XXXXXXXX', 'XXXXXXXXX', 'XXX......', 'XXX......', 'XXX......', 'XXX......', 'XXX......', 'XXX......', 'XXX......', 'XXXXXXXXX', '.XXXXXXXX'],
  U: ['XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXX...XXX', 'XXXXXXXXX', '.XXXXXXX.'],
};
const LW = 9;
const LH = 11;
const GAP = 1;
const DEPTH = 3; // depth edge thickness (down-right)

// Style: { face: colour or [colours per row top->bottom], highlight, depth, shadow, outline }
export const LOGO_STYLES = {
  A: { name: 'Classic', note: 'Yellow letters, red depth edge, purple shadow (the sketch colours)', face: HEX.yellow, highlight: HEX.white, depth: HEX.red, shadow: HEX.deepPurple, outline: HEX.black },
  B: { name: 'Hot pink', note: 'White letters with a hot pink depth edge', face: HEX.white, highlight: HEX.white, depth: HEX.hotPink, shadow: HEX.deepPurple, outline: HEX.black },
  C: {
    name: 'Sunset stripes',
    note: 'Letters filled with sunset stripes: yellow, orange, pink',
    face: [HEX.yellow, HEX.yellow, HEX.yellow, HEX.yellow, HEX.orange, HEX.orange, HEX.orange, HEX.hotPink, HEX.hotPink, HEX.hotPink, HEX.hotPink],
    highlight: HEX.white,
    depth: HEX.deepPurple,
    shadow: HEX.midnight,
    outline: HEX.black,
  },
};

// Size of one rendered letter cell (letter + outline + depth + shadow).
export const LOGO_CELL = { w: LW + 2 + DEPTH + 1, h: LH + 2 + DEPTH + 1 };

// Render one letter into its own canvas (so letters can be animated one by one).
// part: 'back' = shadow + depth edge, 'front' = outline + face, 'all' = both.
// When letters sit next to each other, draw ALL backs first, then all fronts,
// otherwise a letter covers the depth edge of the one before it.
export function logoLetterCanvas(ch, style, part = 'all') {
  const rows = BLOCK_FONT[ch];
  if (!rows) throw new Error(`Logo letter ${ch} missing in BLOCK_FONT`);
  const c = document.createElement('canvas');
  c.width = LOGO_CELL.w;
  c.height = LOGO_CELL.h;
  const g = c.getContext('2d');
  const on = (x, y) => y >= 0 && y < LH && x >= 0 && x < LW && rows[y][x] === X;
  const near = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) return true;
    return false;
  };
  const px = (x, y, col) => {
    g.fillStyle = col;
    g.fillRect(x + 1, y + 1, 1, 1);
  };
  const each = (fn) => {
    for (let y = -1; y <= LH; y++) for (let x = -1; x <= LW; x++) fn(x, y);
  };
  if (part !== 'front') {
    // shadow: the outlined shape pushed down-right past the depth edge
    each((x, y) => near(x, y) && px(x + DEPTH + 1, y + DEPTH + 1, style.shadow));
    // depth edge: black border, then the letter shape stacked down-right
    each((x, y) => near(x, y) && px(x + DEPTH, y + DEPTH, style.outline));
    for (let d = DEPTH; d >= 1; d--) each((x, y) => on(x, y) && px(x + d, y + d, style.depth));
  }
  if (part !== 'back') {
    // outline around the face, then the face with a 1-pixel top highlight
    each((x, y) => near(x, y) && !on(x, y) && px(x, y, style.outline));
    for (let y = 0; y < LH; y++) {
      for (let x = 0; x < LW; x++) {
        if (!on(x, y)) continue;
        const face = Array.isArray(style.face) ? style.face[y] : style.face;
        px(x, y, y === 0 || (y === 1 && !on(x, 0)) ? style.highlight : face);
      }
    }
  }
  return c;
}

// x positions of each letter in a word (1x scale), and the word width.
export function logoLayout(word) {
  const step = LW + GAP;
  return { xs: [...word].map((_, i) => i * step), width: word.length * step - GAP + 2 + DEPTH + 1 };
}

// Whole word on one canvas (for previews).
export function logoWordCanvas(word, style, scale = 1) {
  const { xs, width } = logoLayout(word);
  const c = document.createElement('canvas');
  c.width = width * scale;
  c.height = LOGO_CELL.h * scale;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  for (const part of ['back', 'front']) {
    [...word].forEach((ch, i) => g.drawImage(logoLetterCanvas(ch, style, part), xs[i] * scale, 0, LOGO_CELL.w * scale, LOGO_CELL.h * scale));
  }
  return c;
}
