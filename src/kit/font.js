import Phaser from 'phaser';

// Press Start 2P is bundled (src/assets/fonts). We turn it into a hard-edged
// bitmap font at startup: each glyph is drawn 8x larger, then every one of its
// 8x8 pixels is sampled at its centre and made fully on or fully off.
// Result: crisp, unsmoothed arcade letters at any whole multiple of 8 px.

export const FONT_KEY = 'arcade';
export { FONT_FAMILY, loadFontFace, fontAtlasCanvas, FONT_CHARS } from './fontAtlas.js';
import { fontAtlasCanvas, FONT_CHARS } from './fontAtlas.js';
const CHARS = FONT_CHARS;
const CELL = 8;
const COLS = 16;

export function buildArcadeFont(scene) {
  if (scene.cache.bitmapFont.exists(FONT_KEY)) return;
  const out = fontAtlasCanvas();
  scene.textures.addCanvas('arcade-font', out);

  // Parse() returns a ready cache entry: { data, texture, frame }.
  const entry = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: 'arcade-font',
    width: CELL,
    height: CELL,
    chars: CHARS,
    charsPerRow: COLS,
    spacing: { x: 0, y: 0 },
    offset: { x: 0, y: 0 },
    lineSpacing: 0,
  });
  scene.cache.bitmapFont.add(FONT_KEY, entry);
}
