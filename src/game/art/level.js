import { HEX } from '../../kit/palette.js';
import { GAME_W, GAME_H, GROUND_Y } from '../config.js';
import { drawBuilding, drawSky, drawClouds, drawSkyline } from './city.js';
import { drawText2D } from '../../kit/fontAtlas.js';

// Draws a whole level (buildings, helipad, ground) into one canvas.
// Roofs with people get no rooftop details, so nothing hides a person.
// `info` (optional) receives { windows, lights } positions for animated details.
export function levelCanvas(world, info = null, look = {}) {
  if (info) Object.assign(info, { windows: info.windows || [], lights: info.lights || [], palms: info.palms || [], warn: [], streetLights: [], ambulance: null });
  const c = document.createElement('canvas');
  c.width = world.length + GAME_W;
  c.height = GAME_H;
  const g = c.getContext('2d');
  world.solids.forEach((s, i) => {
    if (s.group) {
      // an unfinished skyscraper (building site): steel frame + safety netting,
      // with one completely empty floor you can fly through
      drawUnfinished(g, s.x, s.y, s.w, s.h);
      if (s.hole) drawOpenFloor(g, s.x, s.hole.y, s.w, s.hole.h);
    } else if (s.kind === 'craneArm') {
      drawCrane(g, s.crane);
    } else if (s.kind === 'craneCable' || s.kind === 'craneLoad') {
      // drawn together with the crane arm
    } else if (s.kind === 'building' || s.kind === 'floor') {
      const hasPerson = world.people.some((p) => p.x >= s.x && p.x <= s.x + s.w);
      // towers up to the top of the screen and tunnel floors get no rooftop details
      const details = hasPerson || s.tower || s.kind === 'floor' ? 0 : i + 1;
      drawBuilding(g, s.x, s.y, s.w, s.h, s.shade, details, info, look);
      if (s.hole) drawTunnel(g, s.x, s.hole.y, s.w, s.hole.h);
    } else if (s.kind === 'overhang') {
      drawSign(g, s.x, s.y, s.w, s.h);
    } else {
      g.fillStyle = HEX.darkGrey;
      g.fillRect(s.x, s.y, s.w, s.h);
      g.fillStyle = HEX.midGrey;
      g.fillRect(s.x, s.y + 4, s.w, 2);
      g.fillStyle = HEX.orange;
      g.fillRect(s.x, s.y, s.w, 4);
    }
  });
  // Night details: warning lights on tall roofs and crane arm ends, streetlights
  // along the road (not in front of the helipad), an ambulance by the helipad.
  if (info) {
    for (const s of world.solids) {
      if (s.kind === 'building' && !s.tower && s.h >= 120) info.warn.push([s.x + Math.floor(s.w / 2) - 1, s.y - 1]);
      if (s.kind === 'craneArm') info.warn.push([s.x, s.y + 3], [s.x + s.w - 2, s.y + 3]);
    }
    for (let x = 30; x < world.length; x += 64) {
      if (x > world.pad.x - 40 && x < world.pad.x + world.pad.w + 10) continue;
      info.streetLights.push([x, GROUND_Y - 12]);
    }
    info.ambulance = [world.pad.x - 30, GROUND_Y - 6];
  }
  // Palm tree spots: the middle of each gap between buildings that is wide
  // enough, never right in front of the helipad. (Drawn as a detail.)
  if (info) {
    const bs = world.solids.filter((s) => s.kind === 'building').sort((a, b) => a.x - b.x);
    for (let i = 1; i < bs.length; i++) {
      const gapL = bs[i - 1].x + bs[i - 1].w;
      const gap = bs[i].x - gapL;
      if (gap >= 30) info.palms.push([Math.round(gapL + gap / 2 - 4), GROUND_Y - 11]);
    }
  }
  g.fillStyle = HEX.darkGrey;
  g.fillRect(0, GROUND_Y, c.width, GAME_H - GROUND_Y);
  g.fillStyle = HEX.green;
  g.fillRect(0, GROUND_Y, c.width, 2);
  g.fillStyle = HEX.midGrey;
  for (let x = 0; x < c.width; x += 12) g.fillRect(x, GROUND_Y + 8, 6, 1);
  return c;
}

// Building site (level 3): an unfinished skyscraper. Grey concrete floor slabs,
// orange steel columns, and safety netting closing the floors off — so it
// clearly reads as solid, except the one empty floor (drawOpenFloor).
function drawUnfinished(g, x, y, w, h) {
  g.fillStyle = HEX.darkGrey; // netting base
  g.fillRect(x, y, w, h);
  g.fillStyle = HEX.midGrey; // netting mesh
  for (let py = y; py < y + h; py++) for (let px = x + ((py - y) % 2); px < x + w; px += 2) g.fillRect(px, py, 1, 1);
  g.fillStyle = HEX.orange; // steel columns
  for (let cx = x; cx < x + w; cx += 15) g.fillRect(Math.min(cx, x + w - 2), y, 2, h);
  g.fillRect(x + w - 2, y, 2, h);
  g.fillStyle = HEX.lightGrey; // concrete floor slabs every 16 px (from the ground up)
  for (let sy = y + h - 16; sy > y - 2; sy -= 16) g.fillRect(x, Math.max(y, sy), w, 2);
  g.fillRect(x, y + h - 2, w, 2);
}

// The one empty floor of an unfinished skyscraper: dark inside, work lights
// on the ceiling, concrete above and below, open at both ends.
function drawOpenFloor(g, x, y, w, h) {
  g.fillStyle = HEX.midnight;
  g.fillRect(x, y, w, h);
  g.fillStyle = HEX.deepPurple; // far wall
  g.fillRect(x, y + 4, w, h - 8);
  g.fillStyle = HEX.lightGrey; // concrete slab above and floor below
  g.fillRect(x, y - 2, w, 2);
  g.fillRect(x, y + h, w, 2);
  g.fillStyle = HEX.yellow; // work lights
  for (let lx = x + 5; lx < x + w - 4; lx += 12) g.fillRect(lx, y, 3, 1);
}

// A construction crane: yellow lattice arm along the top, two cables, and a
// bundle of red steel beams on a spreader bar.
function drawCrane(g, c) {
  const { x, w, armY, armH, loadY, loadH } = c;
  const ax = x - 10;
  const aw = w + 20;
  g.fillStyle = HEX.yellow; // top and bottom chords
  g.fillRect(ax, armY, aw, 2);
  g.fillRect(ax, armY + armH - 2, aw, 2);
  for (let i = 0; i < aw; i += 6) {
    // zigzag lattice
    for (let k = 0; k < armH - 4; k++) g.fillRect(ax + i + Math.floor((k * 3) / (armH - 4)), armY + 2 + k, 1, 1);
  }
  g.fillStyle = HEX.darkGrey; // cables
  for (const cx of [x + 6, x + w - 8]) g.fillRect(cx, armY + armH, 2, loadY - (armY + armH));
  g.fillRect(x + 2, loadY - 2, w - 4, 2); // spreader bar
  // steel beams: three red I-beams with dark flanges
  const beamH = Math.floor(loadH / 3);
  for (let b = 0; b < 3; b++) {
    const by = loadY + b * beamH;
    g.fillStyle = HEX.red;
    g.fillRect(x, by, w, beamH);
    g.fillStyle = HEX.brown;
    g.fillRect(x, by + beamH - 1, w, 1);
    g.fillRect(x, by, 2, beamH);
    g.fillRect(x + w - 2, by, 2, beamH);
  }
  g.fillStyle = HEX.black;
  g.fillRect(x, loadY + loadH - 1, w, 1);
}

// The inside of a passage through a building: dark, with lights in its ceiling.
// Open at both ends (no walls drawn), so it clearly reads as a way through.
function drawTunnel(g, x, y, w, h) {
  g.fillStyle = HEX.midnight;
  g.fillRect(x, y, w, h);
  g.fillStyle = HEX.deepPurple; // back wall, a bit lighter in the middle
  g.fillRect(x, y + 4, w, h - 8);
  g.fillStyle = HEX.black; // underside of the building above
  g.fillRect(x, y, w, 2);
  g.fillStyle = HEX.yellow; // ceiling lights
  for (let lx = x + 4; lx < x + w - 3; lx += 10) g.fillRect(lx, y + 2, 3, 1);
}

// A big billboard hanging down from the top of the screen: one solid block
// (frame + sign face), so it never looks like you could fly through it.
function drawSign(g, x, y, w, h) {
  g.fillStyle = HEX.darkGrey; // steel frame
  g.fillRect(x, y, w, h);
  g.fillStyle = HEX.midGrey;
  g.fillRect(x, y, 2, h);
  const fy = Math.max(y + 4, y + h - 22); // sign face at the bottom
  g.fillStyle = HEX.hotPink;
  g.fillRect(x + 2, fy, w - 4, y + h - 2 - fy);
  g.fillStyle = HEX.deepPurple;
  g.fillRect(x + 4, fy + 2, w - 8, y + h - 6 - fy);
  if (w >= 48 && y + h - 6 - fy >= 10) drawText2D(g, '8BLIP', Math.round(x + w / 2 - 20), Math.round(fy + (y + h - 4 - fy) / 2 - 4), HEX.yellow);
  g.fillStyle = HEX.yellow; // little lights along the bottom edge
  for (let lx = x + 3; lx < x + w - 2; lx += 6) g.fillRect(lx, y + h - 2, 2, 1);
  g.fillStyle = HEX.black;
  g.fillRect(x, y + h - 1, w, 1);
}

// Level picture + positions of windows and antenna lights, made once per level.
const artCache = new Map();
export function levelArt(world, look = {}) {
  const key = `${world.id}-${look.buildings}-${look.windows}`;
  if (!artCache.has(key)) {
    const info = {};
    const canvas = levelCanvas(world, info, look);
    artCache.set(key, { key, canvas, info });
  }
  return artCache.get(key);
}

// Background layers (all repeat every 720 px horizontally).
export const BG_REPEAT = 720;

export function skyCanvas(key, top, bottom) {
  const c = document.createElement('canvas');
  c.width = GAME_W;
  c.height = GAME_H;
  drawSky(c.getContext('2d'), GAME_W, top, bottom, key);
  return c;
}

export function skylineCanvas(tone = 'blue') {
  const c = document.createElement('canvas');
  c.width = BG_REPEAT + GAME_W;
  c.height = GAME_H;
  drawSkyline(c.getContext('2d'), c.width, GROUND_Y, 7, tone);
  // make the strip wrap seamlessly: copy the start to the end
  c.getContext('2d').drawImage(c, 0, 0, GAME_W, GAME_H, BG_REPEAT, 0, GAME_W, GAME_H);
  return c;
}

export function cloudsCanvas(key, tint = null) {
  const c = document.createElement('canvas');
  c.width = BG_REPEAT + GAME_W;
  c.height = 140;
  const g = c.getContext('2d');
  drawClouds(g, key, tint);
  g.drawImage(c, 0, 0, GAME_W, 140, BG_REPEAT, 0, GAME_W, 140);
  return c;
}
