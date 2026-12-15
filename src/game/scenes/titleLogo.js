import Phaser from 'phaser';
import { PAL } from '../../kit/palette.js';
import { LOGO_STYLES, LOGO_CELL, logoLetterCanvas, logoLayout } from '../../kit/logo.js';
import { GAME_W } from '../config.js';

const SCALE = 2; // logo pixels are 2x2 game pixels (whole multiples only)
const LINES = ['ROTOR', 'RESCUE'];

// Title logo: letters drop in one by one with a little bounce, then a white
// shine sweeps across the letters every few seconds (style guide §8).
export function createLogo(scene, styleKey = 'A', top = 16) {
  const style = LOGO_STYLES[styleKey] || LOGO_STYLES.A;
  const letters = [];
  let order = 0;
  LINES.forEach((word, line) => {
    const { xs, width } = logoLayout(word);
    const x0 = Math.round((GAME_W - width * SCALE) / 2);
    const y = top + line * (LOGO_CELL.h * SCALE + 2);
    [...word].forEach((ch, i) => {
      const imgs = ['back', 'front'].map((part) => {
        const key = `logo-${styleKey}-${ch}-${part}`;
        if (!scene.textures.exists(key)) scene.textures.addCanvas(key, logoLetterCanvas(ch, style, part));
        // all backs below all fronts, so no letter covers its neighbour's edge
        return scene.add.image(x0 + xs[i] * SCALE, y - 140, key).setOrigin(0).setScale(SCALE).setDepth(part === 'back' ? 1 : 2);
      });
      scene.tweens.add({ targets: imgs, y, duration: 520, delay: 120 + order * 90, ease: Phaser.Math.Easing.Bounce.Out, onUpdate: () => imgs.forEach((im) => im.setY(Math.round(im.y))) });
      letters.push(imgs[1]); // the front flashes for the shine
      order++;
    });
  });
  // Shine: each letter flashes white for a moment, left to right, line by line.
  const shine = () =>
    letters.forEach((img, i) =>
      scene.time.delayedCall(i * 45, () => {
        img.setTintFill(PAL.white);
        scene.time.delayedCall(70, () => img.clearTint());
      })
    );
  scene.time.delayedCall(120 + order * 90 + 600, shine);
  scene.time.addEvent({ delay: 5000, loop: true, startAt: 0, callback: shine });
  return letters;
}
