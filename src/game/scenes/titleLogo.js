import { LOGO_STYLES, LOGO_CELL, logoLetterCanvas, logoLayout } from '../../kit/logo.js';
import { GAME_W } from '../config.js';

const SCALE = 2; // logo pixels are 2x2 game pixels (whole multiples only)
const LINES = ['ROTOR', 'RESCUE'];

// Title logo: chunky 3D letters, standing still (Jozo, 2026-12-15: no letter
// animation — no drop-in, no shine).
export function createLogo(scene, styleKey = 'A', top = 16) {
  const style = LOGO_STYLES[styleKey] || LOGO_STYLES.A;
  const letters = [];
  LINES.forEach((word, line) => {
    const { xs, width } = logoLayout(word);
    const x0 = Math.round((GAME_W - width * SCALE) / 2);
    const y = top + line * (LOGO_CELL.h * SCALE + 2);
    [...word].forEach((ch, i) => {
      const imgs = ['back', 'front'].map((part) => {
        const key = `logo-${styleKey}-${ch}-${part}`;
        if (!scene.textures.exists(key)) scene.textures.addCanvas(key, logoLetterCanvas(ch, style, part));
        // all backs below all fronts, so no letter covers its neighbour's edge
        return scene.add.image(x0 + xs[i] * SCALE, y, key).setOrigin(0).setScale(SCALE).setDepth(part === 'back' ? 1 : 2);
      });
      letters.push(imgs[1]);
    });
  });
  return letters;
}
