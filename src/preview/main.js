// Art & sound picks for milestone 2. Open: preview.html
// Shows the candidate art and sounds; Jozo picks, then taps "Copy my picks".
import './preview.css';
import { HEX } from '../kit/palette.js';
import { drawSprite, spriteSize } from '../kit/pixels.js';
import { createSynth } from '../kit/audio/synth.js';
import { createMusicPlayer } from '../kit/audio/music.js';
import { createStore } from '../kit/storage.js';
import { copyText } from '../kit/dev/clipboard.js';
import { HELICOPTERS } from '../game/art/helicopters.js';
import { PERSON_FRAMES, CRATE } from '../game/art/people.js';
import { drawBuilding, drawSky, drawCloud, drawClouds, drawSkyline, SKIES, CLOUDS } from '../game/art/city.js';
import { SFX } from '../game/audio/sfx.js';
import { TITLE_THEMES } from '../game/audio/titleTheme.js';
import { LEVEL_THEMES } from '../game/audio/levelMusic.js';
import { buildWorld } from '../game/world.js';
import { getLevel } from '../game/levels/index.js';
import { levelCanvas } from '../game/art/level.js';
import { createDetails, DETAILS, SILHOUETTES } from '../game/art/details.js';
import { LOOKS, AFTERNOON_SKIES, SUNSET_SKIES } from '../game/art/looks.js';
import { LOGO_STYLES, logoWordCanvas } from '../kit/logo.js';
import { CABINET_STYLES, drawCabinet } from '../game/art/cabinet.js';
import { loadFontFace } from '../kit/fontAtlas.js';
import fontUrl from '../kit/assets/fonts/PressStart2P.woff2';
import { GAME_W, GAME_H, GROUND_Y, HUD_H } from '../game/config.js';

loadFontFace(fontUrl).catch(() => {});
const store = createStore('rotor-rescue.');
const picks = { heli: 'A', sky: 'A', clouds: 'A', details: { palms: true }, silhouettes: 'blue', ...store.load('picks.v1', {}) };
picks.details = picks.details || {};
const savePicks = () => store.save('picks.v1', picks);
const synth = createSynth({ volume: 0.35 });
const music = createMusicPlayer(synth);

const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  Object.assign(e, props);
  for (const k of kids) e.append(k);
  return e;
};
const app = document.body;

app.append(
  el('h1', {}, 'Rotor Rescue'),
  el('p', { className: 'note' }, 'Art & sound picks for level 1. Tap your favourites, then "Copy my picks" at the bottom and paste it to Claude. Sound: turn the silent switch off and the volume up.')
);

// ---------------------------------------------------------------- live scenes
// A self-flying preview of a level. getLook() says how it should look now.
function liveScene(levelId, getLook) {
  const canvas = el('canvas', { className: 'scene', width: GAME_W, height: GAME_H });
  const world = buildWorld(getLevel(levelId));
  let looks = '';
  let strip, sky, skyline, clouds, details;
  function rebuild(look) {
    const info = {};
    strip = levelCanvas(world, info, look);
    details = createDetails({ width: world.length + GAME_W, ...info });
    sky = el('canvas', { width: GAME_W, height: GAME_H });
    drawSky(sky.getContext('2d'), GAME_W, HUD_H, GROUND_Y, look.sky);
    skyline = el('canvas', { width: 900, height: GAME_H });
    drawSkyline(skyline.getContext('2d'), 900, GROUND_Y, 7, look.skyline);
    clouds = el('canvas', { width: 900, height: 140 });
    drawClouds(clouds.getContext('2d'), look.clouds, look.cloudTint);
  }
  const safeHeight = (x) => {
    let top = 190; // open sky: cruise at a comfortable height
    for (const s of world.solids) if (s.x < x + 40 && s.x + s.w > x - 6) top = Math.min(top, s.y);
    return Math.max(HUD_H + 16, top - 26);
  };
  let heliX = 30;
  let heliY = 150;
  let last = performance.now();
  function frame(now) {
    const look = getLook();
    const key = JSON.stringify(look);
    if (key !== looks) {
      looks = key;
      rebuild(look);
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    heliX += 60 * dt;
    if (heliX > world.pad.x + 20) heliX = 30;
    heliY += (safeHeight(heliX) + Math.sin(now / 400) * 3 - heliY) * Math.min(1, dt * 3);
    const cam = Math.max(0, Math.min(world.length - GAME_W, Math.round(heliX - 40)));
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(sky, 0, 0);
    const cx = Math.round((now / 1000) * 4 + cam * 0.1) % 720;
    g.drawImage(clouds, -cx, HUD_H);
    g.drawImage(clouds, 720 - cx, HUD_H);
    const sx = Math.round(cam * 0.3) % 720;
    g.drawImage(skyline, -sx, 0);
    g.drawImage(skyline, 720 - sx, 0);
    const on = { ...picks.details, ...(look.details || {}) }; // a look can bring its own details (night)
    details.drawSky(g, on, cam, now / 1000);
    details.drawFar(g, on, cam, now / 1000, picks.silhouettes);
    g.drawImage(strip, -cam, 0);
    details.drawNear(g, on, cam, now / 1000);
    const wave = Math.floor(now / 350) % 2;
    for (const p of world.people) {
      if (p.kind === 'crate') drawSprite(g, CRATE, Math.round(p.x - cam - 1), p.roofY - 5);
      else drawSprite(g, PERSON_FRAMES[(wave + p.id) % 2], Math.round(p.x - cam - 0.5), p.roofY - 7);
    }
    if (Math.floor(now / 500) % 2) {
      g.fillStyle = HEX.yellow;
      for (let lx = world.pad.x + 2; lx < world.pad.x + world.pad.w - 2; lx += 12) g.fillRect(lx - cam, world.pad.y + 1, 2, 2);
    }
    drawSprite(g, HELICOPTERS[picks.heli].frames[Math.floor(now / 60) % 2], Math.round(heliX - cam), Math.round(heliY));
    g.fillStyle = HEX.black; // HUD bar placeholder
    g.fillRect(0, 0, GAME_W, HUD_H);
    g.fillStyle = HEX.darkGrey;
    g.fillRect(0, HUD_H - 1, GAME_W, 1);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return canvas;
}

app.append(el('h2', {}, '1. Live scene — level 1'));
app.append(el('p', { className: 'note' }, 'Level 1 with the new art. The helicopter here flies by itself; it uses the helicopter you pick below.'));
const scene = liveScene(1, () => ({ ...LOOKS.morning, sky: picks.sky, clouds: picks.clouds }));
app.append(scene);
const redrawBackground = () => {}; // the live scenes redraw themselves when a pick changes

// ---------------------------------------------------------------- helicopters
app.append(el('h2', {}, '2. Helicopter'));
app.append(el('p', { className: 'note' }, 'Same size as now (so the flying stays exactly the same). Tap one to pick it.'));
const heliRow = el('div', { className: 'row' });
app.append(heliRow);
const heliCanvases = [];
for (const [key, h] of Object.entries(HELICOPTERS)) {
  const { w, h: hh } = spriteSize(h.frames[0]);
  const c = el('canvas', { width: w * 8, height: hh * 8 });
  c.style.width = `${w * 8}px`;
  c.style.background = HEX.skyBlue;
  const card = el('div', { className: 'card' }, c, el('div', {}, el('b', {}, `${key}: ${h.name}`)), el('div', { className: 'sub' }, h.note));
  card.addEventListener('click', () => {
    picks.heli = key;
    savePicks();
    refresh();
  });
  card.dataset.key = key;
  card.dataset.group = 'heli';
  heliRow.append(card);
  heliCanvases.push([c, h]);
}
(function animateHelis(now) {
  for (const [c, h] of heliCanvases) {
    const g = c.getContext('2d');
    g.fillStyle = HEX.skyBlue;
    g.fillRect(0, 0, c.width, c.height);
    drawSprite(g, h.frames[Math.floor(now / 60) % 2], 0, 0, 8);
  }
  requestAnimationFrame(animateHelis);
})(0);

// ---------------------------------------------------------------- sky & clouds
function pickRow(title, note, options, key) {
  app.append(el('h2', {}, title), el('p', { className: 'note' }, note));
  const row = el('div', { className: 'row' });
  for (const [k, o] of Object.entries(options)) {
    const card = el('div', { className: 'card' }, el('div', {}, el('b', {}, `${k}: ${o.name}`)), el('div', { className: 'sub' }, o.note));
    card.dataset.group = key;
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks[key] = k;
      savePicks();
      redrawBackground();
      refresh();
      scene.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    row.append(card);
  }
  app.append(row);
}
pickRow(
  '3. Sky (level 1, morning)',
  'Tap one: the live scene at the top changes to show it. C is the plain sky the kids picked; M1-M3 are smooth versions (allowed since 2026-12-15).',
  Object.fromEntries(['C', 'M1', 'M2', 'M3', 'M4', 'A', 'B'].map((k) => [k, SKIES[k]])),
  'sky'
);
pickRow('4. Clouds', 'Tap one: the live scene at the top changes to show it.', CLOUDS, 'clouds');

app.append(el('h2', {}, '4b. Extra details'), el('p', { className: 'note' }, 'Switch details on and off and watch the live scene at the top. None of them can be crashed into. Keep the ones that make it nicer; switch off what makes it too busy.'));
const detailBtns = [];
const detailRow = el('div', {});
for (const [k, d] of Object.entries(DETAILS)) {
  const b = el('button', {}, '');
  b.dataset.detail = k;
  b.addEventListener('click', () => {
    picks.details[k] = !picks.details[k];
    savePicks();
    refresh();
  });
  detailBtns.push([b, d]);
  detailRow.append(b);
}
app.append(detailRow);
pickRow('4c. How far-away things look', 'For the birds, balloon and blimp. Switch them on above, then tap a style: the live scene changes.', SILHOUETTES, 'silhouettes');

// ---------------------------------------------------------------- level 2 look
app.append(el('h2', {}, 'Level 2 — city, afternoon: the look'));
app.append(el('p', { className: 'note' }, 'Same buildings and same difficulty as now; only the colours and the sky change. Tap a look: the level 2 scene below changes.'));
const level2Looks = { A: LOOKS.afternoonA, B: LOOKS.afternoonB, C: LOOKS.afternoonC };
{
  const row = el('div', { className: 'row' });
  for (const [k, o] of Object.entries(level2Looks)) {
    const card = el('div', { className: 'card' }, el('div', {}, el('b', {}, o.name)), el('div', { className: 'sub' }, o.note));
    card.dataset.group = 'level2Look';
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks.level2Look = k;
      savePicks();
      refresh();
    });
    row.append(card);
  }
  app.append(row);
  app.append(el('p', { className: 'note' }, 'And the sky for level 2 (the afternoon should feel later in the day than the morning):'));
  const skyRow = el('div', { className: 'row' });
  for (const k of AFTERNOON_SKIES) {
    const o = SKIES[k];
    const card = el('div', { className: 'card' }, el('div', {}, el('b', {}, `${k}: ${o.name}`)), el('div', { className: 'sub' }, o.note));
    card.dataset.group = 'level2Sky';
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks.level2Sky = k;
      savePicks();
      refresh();
    });
    skyRow.append(card);
  }
  app.append(skyRow);
  app.append(liveScene(2, () => ({ ...level2Looks[picks.level2Look || 'A'], ...(picks.level2Sky ? { sky: picks.level2Sky } : {}) })));
}

// ---------------------------------------------------------------- time of day
app.append(el('h2', {}, 'Coming later: day → sunset → night'));
app.append(el('p', { className: 'note' }, 'How the city changes through the levels: the same buildings, only the colours change (the 80s "palette swap"). Level 3 will be sunset, level 4 night. Tap to see each one in the scene below.'));
const times = { morning: 'Morning (level 1)', afternoon: 'Afternoon (level 2)', sunset: 'Sunset (level 3, later)', night: 'Night (level 4, later)' };
let timeShown = 'sunset';
{
  const row = el('div', {});
  const btns = [];
  for (const [k, label] of Object.entries(times)) {
    const b = el('button', {}, label);
    b.addEventListener('click', () => {
      timeShown = k;
      btns.forEach((x) => x.classList.toggle('picked', x === b));
    });
    if (k === timeShown) b.classList.add('picked');
    btns.push(b);
    row.append(b);
  }
  app.append(row);
  const lookFor = (k) =>
    k === 'morning'
      ? LOOKS.morning
      : k === 'afternoon'
        ? { ...level2Looks[picks.level2Look || 'B'], sky: picks.level2Sky || 'DS' }
        : k === 'sunset'
          ? { ...LOOKS.sunset, sky: picks.sunsetSky || 'SM' }
          : LOOKS[k];
  app.append(liveScene(1, () => lookFor(timeShown)));
  app.append(el('p', { className: 'note' }, 'Sunset sky: which change of colours do you like? Tap one (it switches the scene above to sunset).'));
  const sunRow = el('div', { className: 'row' });
  for (const k of SUNSET_SKIES) {
    const o = SKIES[k];
    const card = el('div', { className: 'card' }, el('div', {}, el('b', {}, `${k}: ${o.name}`)), el('div', { className: 'sub' }, o.note));
    card.dataset.group = 'sunsetSky';
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks.sunsetSky = k;
      timeShown = 'sunset';
      btns.forEach((x) => x.classList.toggle('picked', x.textContent === times.sunset));
      savePicks();
      refresh();
    });
    sunRow.append(card);
  }
  app.append(sunRow);
}

// ---------------------------------------------------------------- people & city
app.append(el('h2', {}, '5. People and buildings'));
app.append(el('p', { className: 'note' }, 'People wave until you pick them up. Buildings get windows, a light and a shadow side and rooftop details (water tanks, antennas, air conditioning). The background (skyline, clouds) is kept soft so it never looks like something you can crash into.'));
const close = el('canvas', { width: 180, height: 110 });
close.style.width = '360px';
close.style.maxWidth = '100%';
app.append(close);
(function animateClose(now) {
  const g = close.getContext('2d');
  g.fillStyle = HEX.skyBlue;
  g.fillRect(0, 0, 180, 110);
  drawCloud(g, 120, 6, 40, 5);
  drawBuilding(g, 8, 40, 50, 70, 0, 3);
  drawBuilding(g, 68, 62, 44, 48, 1, 0);
  drawBuilding(g, 122, 30, 50, 80, 2, 9);
  drawSprite(g, PERSON_FRAMES[Math.floor(now / 350) % 2], 86, 55);
  requestAnimationFrame(animateClose);
})(0);

// ---------------------------------------------------------------- sounds
app.append(el('h2', {}, '6. Sound effects'));
app.append(el('p', { className: 'note' }, 'Tap ▶ to listen, then tap the one you like best.'));
const soundButtons = [];
for (const [key, s] of Object.entries(SFX)) {
  const box = el('div', { className: 'sound' }, el('div', { className: 'title' }, s.label));
  for (const v of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']) {
    if (!s[v]) continue;
    const play = el('button', { className: 'play' }, `▶ ${v}`);
    play.addEventListener('click', () => synth.play(s[v].v));
    const pick = el('button', {}, `${v}: ${s[v].name}`);
    pick.addEventListener('click', () => {
      synth.play(s[v].v);
      picks[key] = v;
      savePicks();
      refresh();
    });
    pick.dataset.sound = key;
    pick.dataset.key = v;
    soundButtons.push(pick);
    box.append(el('div', {}, play, pick));
  }
  app.append(box);
}

// ---------------------------------------------------------------- music
app.append(el('h2', {}, '7. Title theme'));
app.append(el('p', { className: 'note' }, 'Three drafts, each about 25-30 seconds and looping. All drafts are kept, so you can always come back to one. Tap the one you like best.'));
const themeBtns = [];
TITLE_THEMES.forEach((song, i) => {
  const play = el('button', { className: 'play' }, `▶ ${song.name}`);
  play.addEventListener('click', () => music.play(song));
  const pick = el('button', {}, 'Favourite');
  pick.dataset.theme = String(i + 1);
  pick.addEventListener('click', () => {
    picks.theme = String(i + 1);
    savePicks();
    refresh();
  });
  themeBtns.push(pick);
  app.append(el('div', { className: 'sound' }, play, pick));
});
app.append(el('h2', {}, '7b. Music while flying'));
app.append(el('p', { className: 'note' }, 'Three drafts of the in-level music, about 40 seconds each, looping. It should be fun to fly to and not annoying after many rounds. Tap the one you like best.'));
const levelBtns = [];
LEVEL_THEMES.slice(0, 3).forEach((song, i) => {
  const play = el('button', { className: 'play' }, `▶ ${song.name}`);
  play.addEventListener('click', () => music.play(song));
  const pick = el('button', {}, 'Favourite');
  pick.dataset.level = String(i + 1);
  pick.addEventListener('click', () => {
    picks.levelMusic = String(i + 1);
    savePicks();
    refresh();
  });
  levelBtns.push(pick);
  app.append(el('div', { className: 'sound' }, play, pick));
});
app.append(el('h2', {}, '7c. Night music (level 4)'));
app.append(el('p', { className: 'note' }, 'Two drafts for the night: calmer and a bit mysterious. Tap the one you like best.'));
const nightBtns = [];
LEVEL_THEMES.slice(3).forEach((song, i) => {
  const play = el('button', { className: 'play' }, `▶ ${song.name}`);
  play.addEventListener('click', () => music.play(song));
  const pick = el('button', {}, 'Favourite');
  pick.dataset.night = String(i + 4);
  pick.addEventListener('click', () => {
    picks.nightMusic = String(i + 4);
    savePicks();
    refresh();
  });
  nightBtns.push(pick);
  app.append(el('div', { className: 'sound' }, play, pick));
});
const stopBtn = el('button', {}, '■ Stop music');
stopBtn.addEventListener('click', () => music.stop());
app.append(el('div', {}, stopBtn));

// ---------------------------------------------------------------- logo
app.append(el('h2', {}, '9. Logo'));
app.append(el('p', { className: 'note' }, 'Our own chunky 3D pixel letters (not the normal font). On the title screen the letters drop in one by one and a shine sweeps across. Tap the one you like.'));
{
  const row = el('div', { className: 'row' });
  for (const [k, st] of Object.entries(LOGO_STYLES)) {
    const c1 = logoWordCanvas('ROTOR', st, 2);
    const c2 = logoWordCanvas('RESCUE', st, 2);
    for (const c of [c1, c2]) c.style.cssText = 'display:block;margin:0 auto 2px;image-rendering:pixelated;';
    const box = el('div', {}, c1, c2);
    box.style.cssText = 'background:#000;padding:8px 0;margin-bottom:6px;';
    const card = el('div', { className: 'card' }, box, el('div', {}, el('b', {}, `${k}: ${st.name}`)), el('div', { className: 'sub' }, st.note));
    card.dataset.group = 'logo';
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks.logo = k;
      savePicks();
      refresh();
    });
    row.append(card);
  }
  app.append(row);
}

// ---------------------------------------------------------------- iPad cabinet
app.append(el('h2', {}, '10. iPad cabinet'));
app.append(el('p', { className: 'note' }, 'On an iPad (or a computer) the play area stays phone-sized; the space left and right gets arcade cabinet panels. This is a mock-up so you can see it on your iPhone. Tap a style.'));
{
  const row = el('div', { className: 'row' });
  for (const [k, st] of Object.entries(CABINET_STYLES)) {
    const card = el('div', { className: 'card' }, el('div', {}, el('b', {}, st.name)), el('div', { className: 'sub' }, st.note));
    card.dataset.group = 'cabinet';
    card.dataset.key = k;
    card.addEventListener('click', () => {
      picks.cabinet = k;
      savePicks();
      refresh();
    });
    row.append(card);
  }
  app.append(row);
  const PANEL = 40;
  const mock = el('canvas', { className: 'scene', width: GAME_W + PANEL * 2, height: GAME_H });
  mock.style.aspectRatio = `${GAME_W + PANEL * 2} / ${GAME_H}`;
  mock.style.width = '100%';
  mock.style.maxWidth = '480px';
  app.append(mock);
  const left = el('canvas', { width: PANEL, height: GAME_H });
  const right = el('canvas', { width: PANEL, height: GAME_H });
  const data = { score: 12400, hiScore: 48900, lives: 3, level: 1 };
  (function draw() {
    const g = mock.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (const [c, side] of [[left, 'left'], [right, 'right']]) {
      const cg = c.getContext('2d');
      cg.clearRect(0, 0, PANEL, GAME_H);
      drawCabinet(cg, side, PANEL, GAME_H, { ...data, logo: picks.logo || 'A' }, picks.cabinet || 'A', HELICOPTERS[picks.heli].frames[0]);
    }
    g.drawImage(left, 0, 0);
    g.drawImage(scene, PANEL, 0);
    g.drawImage(right, PANEL + GAME_W, 0);
    requestAnimationFrame(draw);
  })();
}

// ---------------------------------------------------------------- notes + copy
app.append(el('h2', {}, '11. Anything else?'));
const notes = el('textarea', { placeholder: 'e.g. "helicopter more red", "kids loved the crash sound", "clouds too busy"', value: picks.notes || '' });
notes.addEventListener('input', () => {
  picks.notes = notes.value;
  savePicks();
});
app.append(notes);

const status = el('span', { className: 'ok' });
const copyBtn = el('button', { className: 'picked' }, 'Copy my picks');
copyBtn.addEventListener('click', async () => {
  const lines = [
    'ROTOR RESCUE PICKS',
    `helicopter: ${picks.heli} (${HELICOPTERS[picks.heli].name})`,
    ...Object.entries(SFX).map(([k, s]) => `${k}: ${picks[k] ? `${picks[k]} (${s[picks[k]].name})` : '-'}`),
    `sky: ${picks.sky} (${SKIES[picks.sky].name})`,
    `level 2 look: ${level2Looks[picks.level2Look || 'A'].name}${picks.level2Look ? '' : ' (not picked yet)'}`,
    `sunset sky: ${picks.sunsetSky ? `${picks.sunsetSky} (${SKIES[picks.sunsetSky].name})` : '-'}`,
    `level 2 sky: ${picks.level2Sky ? `${picks.level2Sky} (${SKIES[picks.level2Sky].name})` : '- (not picked yet)'}`,
    `far-away style: ${SILHOUETTES[picks.silhouettes]?.name}`,
    `details on: ${Object.entries(DETAILS).filter(([k]) => picks.details[k]).map(([, d]) => d.name).join(', ') || 'none'}`,
    `clouds: ${picks.clouds} (${CLOUDS[picks.clouds].name})`,
    `title theme: ${picks.theme ? TITLE_THEMES[Number(picks.theme) - 1]?.name ?? picks.theme : '-'}`,
    `night music (level 4): ${picks.nightMusic ? LEVEL_THEMES[Number(picks.nightMusic) - 1]?.name : '-'}`,
    `music while flying: ${picks.levelMusic ? LEVEL_THEMES[Number(picks.levelMusic) - 1]?.name : '-'}`,
    `logo: ${picks.logo ? `${picks.logo} (${LOGO_STYLES[picks.logo].name})` : '-'}`,
    `iPad cabinet: ${picks.cabinet ? CABINET_STYLES[picks.cabinet].name : '-'}`,
    `notes: ${picks.notes || '-'}`,
  ];
  status.textContent = (await copyText(lines.join('\n'))) ? 'Copied! Paste it to Claude.' : 'Copy failed';
});
app.append(el('div', { className: 'actions' }, copyBtn, status));

function refresh() {
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('picked', picks[c.dataset.group] === c.dataset.key));
  soundButtons.forEach((b) => b.classList.toggle('picked', picks[b.dataset.sound] === b.dataset.key));
  themeBtns.forEach((b) => b.classList.toggle('picked', picks.theme === b.dataset.theme));
  for (const [b, d] of detailBtns) {
    const on = !!picks.details[b.dataset.detail];
    b.classList.toggle('picked', on);
    b.textContent = `${on ? 'ON' : 'OFF'}: ${d.name}`;
  }
  levelBtns.forEach((b) => b.classList.toggle('picked', picks.levelMusic === b.dataset.level));
  nightBtns.forEach((b) => b.classList.toggle('picked', picks.nightMusic === b.dataset.night));
}
refresh();
