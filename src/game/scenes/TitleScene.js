import Phaser from 'phaser';
import { PAL, TEXT } from '../../kit/palette.js';
import { centerText, score6, blink } from '../../kit/text.js';
import { GAME_W, GAME_H } from '../config.js';
import { store } from '../store.js';
import { sound } from '../sound.js';
import { spriteCanvas } from '../../kit/pixels.js';
import { ICON_MUSIC, ICON_SPEAKER, offVersion } from '../../kit/icons.js';
import { createTitleDemo } from './titleDemo.js';
import { createLogo } from './titleLogo.js';
import { CHOICES } from '../choices.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    this.cameras.main.setBackgroundColor(PAL.black);
    this.game.events.emit('cabinet', { hiScore: store.getHiScore() });

    // The logo: chunky 3D pixel letters that drop in, then a shine sweeps across.
    createLogo(this, CHOICES.logo, 16);

    // Mini demo between the title and the hi-score.
    this.demo = createTitleDemo(this, 118, 200);

    centerText(this, 216, 'HI-SCORE', TEXT.label);
    centerText(this, 228, score6(store.getHiScore()), TEXT.number);

    const tap = centerText(this, 260, 'TAP TO PLAY', TEXT.message);
    // Blink about twice per second.
    blink(this, tap);

    centerText(this, GAME_H - 24, '8BLIP ARCADE', PAL.midGrey);

    // Small MUSIC and SFX icons in the bottom corners (same settings as the
    // pause menu). White = on, grey with a red stripe = off.
    const iconTex = (key, rows) => {
      if (!this.textures.exists(key)) this.textures.addCanvas(key, spriteCanvas(rows));
      return key;
    };
    const toggle = (x, key, rows) => {
      const on = iconTex(`icon-${key}-on`, rows);
      const off = iconTex(`icon-${key}-off`, offVersion(rows));
      const img = this.add.image(x, GAME_H - 20, store.getSettings()[key] ? on : off).setOrigin(0);
      // Bigger invisible touch area around the small icon.
      const zone = this.add.zone(x - 9, GAME_H - 32, 28, 30).setOrigin(0).setInteractive();
      zone.isUI = true;
      zone.on('pointerdown', () => {
        const st = store.getSettings();
        st[key] = !st[key];
        store.setSettings(st);
        img.setTexture(st[key] ? on : off);
        sound.applySettings();
        if (key === 'music' && st.music) sound.music('title');
        sound.play('click');
      });
    };
    toggle(8, 'music', ICON_MUSIC);
    toggle(GAME_W - 17, 'sfx', ICON_SPEAKER);

    // Title theme. Browsers only allow sound after a tap, so on the very first
    // visit the first tap starts the music and the next tap starts the game.
    // (Later visits: music plays right away and one tap starts the game.)
    sound.music('title');
    let waitingForMusic = !sound.unlocked && store.getSettings().music;
    const start = (pointer, over) => {
      if (over && over.some((o) => o.isUI)) return; // tapped a switch
      if (waitingForMusic) {
        waitingForMusic = false; // this tap unlocked the sound; the theme starts now
        return;
      }
      sound.play('click');
      sound.stopMusic();
      this.scene.start('game', { fresh: true });
    };
    this.input.on('pointerdown', start);
    this.input.keyboard?.on('keydown-SPACE', () => start());
  }

  update(time, delta) {
    this.demo.update(time, Math.min(delta / 1000, 0.05));
  }
}
