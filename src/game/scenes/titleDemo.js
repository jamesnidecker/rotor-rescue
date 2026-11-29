import { TEXT, HEX } from '../../kit/palette.js';
import { text } from '../../kit/text.js';
import { drawBuilding } from '../art/city.js';
import { GAME_W } from '../config.js';

// Mini "attract mode" demo for the title screen, like old arcade machines:
// the helicopter flies over a few rooftops, swoops down, picks up a waving
// person (+100) and climbs again. Scripted (no physics), so it never crashes.
// It loops forever on the black title background.

const LOOP_W = 360; // the rooftop strip repeats every 360 px
const SPEED = 42; // px per second
const HELI_X = 40; // helicopter's screen position

// Rooftops in one loop: x, width, height above the strip's ground line.
const ROOFS = [
  { x: 10, w: 44, h: 26 },
  { x: 74, w: 52, h: 40, person: 96 },
  { x: 150, w: 38, h: 22 },
  { x: 206, w: 60, h: 34 },
  { x: 286, w: 48, h: 18, person: 304 },
];

export function createTitleDemo(scene, top, ground) {
  // Rooftops: one canvas twice as wide, so it can scroll and wrap.
  const key = 'title-demo-roofs';
  if (!scene.textures.exists(key)) {
    const c = document.createElement('canvas');
    c.width = LOOP_W * 2;
    c.height = ground - top + 2;
    const g = c.getContext('2d');
    for (const copy of [0, LOOP_W]) {
      ROOFS.forEach((r, i) => drawBuilding(g, copy + r.x, c.height - 2 - r.h, r.w, r.h, i % 3, r.person ? 0 : i + 1));
    }
    g.fillStyle = HEX.green;
    g.fillRect(0, c.height - 2, c.width, 2);
    scene.textures.addCanvas(key, c);
  }
  const roofs = scene.add.image(0, top, key).setOrigin(0);
  const roofTop = (r) => ground - r.h;

  const people = ROOFS.filter((r) => r.person).map((r) => ({
    worldX: r.person,
    roofY: roofTop(r),
    spr: scene.add.sprite(0, roofTop(r) - 7, 'person', 0).setOrigin(0),
    picked: false,
  }));
  const heli = scene.add.sprite(HELI_X, top + 10, 'heli', 0).setOrigin(0);
  let heliY = top + 10;
  const cruiseY = top + 8;
  const popups = [];
  let lastLoop = -1;

  return {
    update(time, dt) {
      const scroll = (time / 1000) * SPEED;
      const loop = Math.floor(scroll / LOOP_W);
      const off = scroll % LOOP_W;
      roofs.setX(-Math.round(off));
      if (loop !== lastLoop) {
        lastLoop = loop;
        people.forEach((p) => (p.picked = false)); // new loop: everyone is back
      }

      // Where is each person on screen? Swoop down for the next one.
      let targetY = cruiseY;
      for (const p of people) {
        let sx = p.worldX - off;
        if (sx < -20) sx += LOOP_W;
        p.spr.setPosition(Math.round(sx), p.roofY - 7).setFrame(Math.floor(time / 350) % 2);
        p.spr.setVisible(!p.picked && sx > -6 && sx < GAME_W);
        const d = sx - HELI_X;
        if (!p.picked && d > -6 && d < 70) targetY = p.roofY - 16; // fly low over them
        if (!p.picked && d > 2 && d < 12 && heliY > p.roofY - 26) {
          p.picked = true;
          const t = text(scene, Math.round(sx) + 2, p.roofY - 18, '+100', TEXT.number, 8, 'center');
          popups.push({ t, y: t.y, age: 0 });
        }
      }
      // Never lower than the roofs under (or just ahead of) the helicopter.
      for (const r of ROOFS) {
        for (const copy of [0, LOOP_W]) {
          const rx = r.x + copy - off;
          if (rx < HELI_X + 30 && rx + r.w > HELI_X - 4) targetY = Math.min(targetY, roofTop(r) - 16);
        }
      }
      // Smooth up and down, a bit faster going down (like letting go).
      const rate = targetY > heliY ? 3.2 : 5;
      heliY += (targetY - heliY) * Math.min(1, dt * rate);
      heli.setPosition(HELI_X, Math.round(heliY)).setFrame(Math.floor(time / 60) % 2);

      for (const p of popups) {
        p.age += dt;
        p.t.setY(Math.round(p.y - p.age * 18));
        if (p.age > 0.8) p.t.destroy();
      }
      for (let i = popups.length - 1; i >= 0; i--) if (popups[i].age > 0.8) popups.splice(i, 1);
    },
  };
}
