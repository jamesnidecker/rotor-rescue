import { CEILING_Y, GROUND_Y, HELI_W, HELI_H } from './config.js';

// Turns a level data file (src/levels/*.js) into rectangles the game can use.
// Game logic lives here; level CONTENT lives in the level files.

export const PERSON_W = 4;
export const PERSON_H = 6;

// Level data can also have (from level 3, design doc §6 "tunnels and overhangs"):
//   buildings: { x, w, h: 'ceiling', passage: { bottom, top } }
//     a tower up to the top of the screen with a hole through it (a tunnel);
//     bottom/top = height of the hole's floor and ceiling above the ground.
//   overhangs: { x, w, depth } — a big sign hanging down from the top of the
//     screen, `depth` px deep. You fly underneath it.
//   overhangs: { x, w, depth, type: 'crane' } — a construction crane: its arm
//     along the top, two cables, and a bundle of steel beams hanging so that
//     its bottom is `depth` px below the top. Only the arm, the cables and the
//     load are solid; the space between the cables above the load is free.
//   people: { x, floor: true } — standing on the floor inside a passage.
// Levels can be made of SECTIONS (from level 4; DECIDED: shuffled in loop 2):
//   sections: [{ name, length, buildings, overhangs, people }]  with x measured
//   from the start of the section; `sectionStart` = x where the first begins.
//   Each section starts and ends in open air at a safe height, so they fit
//   together in any order. `order` (optional) = the order to use (for loop 2).
export function flattenSections(level, order = null) {
  if (!level.sections) return level;
  const seq = order ? order.map((i) => level.sections[i]) : level.sections;
  let x = level.sectionStart ?? 200;
  const out = { ...level, buildings: [], overhangs: [], people: [] };
  for (const s of seq) {
    for (const b of s.buildings || []) out.buildings.push({ ...b, x: b.x + x });
    for (const o of s.overhangs || []) out.overhangs.push({ ...o, x: o.x + x });
    for (const p of s.people || []) out.people.push({ ...p, x: p.x + x });
    x += s.length;
  }
  out.helipad = { ...level.helipad, x: x + (level.helipad.x || 0) };
  out.length = x + (level.helipad.x || 0) + level.helipad.w + 120;
  return out;
}

export function buildWorld(levelIn, order = null) {
  const level = flattenSections(levelIn, order);
  const solids = [];
  level.buildings.forEach((b, i) => {
    const shade = b.shade ?? i % 3;
    const h = b.h === 'ceiling' ? GROUND_Y - CEILING_Y : b.h;
    if (!b.passage) {
      solids.push({ x: b.x, y: GROUND_Y - h, w: b.w, h, kind: 'building', shade });
      return;
    }
    const holeTop = GROUND_Y - b.passage.top; // ceiling of the tunnel (y)
    const holeBottom = GROUND_Y - b.passage.bottom; // floor of the tunnel (y)
    const group = `p${i}`;
    solids.push({ x: b.x, y: GROUND_Y - h, w: b.w, h: holeTop - (GROUND_Y - h), kind: 'building', shade, part: 'upper', group, tower: b.h === 'ceiling' });
    solids.push({ x: b.x, y: holeBottom, w: b.w, h: GROUND_Y - holeBottom, kind: 'floor', shade, part: 'lower', group, hole: { y: holeTop, h: holeBottom - holeTop } });
  });
  for (const o of level.overhangs || []) {
    if (o.type !== 'crane') {
      solids.push({ x: o.x, y: CEILING_Y, w: o.w, h: o.depth, kind: 'overhang' });
      continue;
    }
    const loadH = 12;
    const loadY = CEILING_Y + o.depth - loadH;
    const armH = 8;
    const crane = { x: o.x, w: o.w, armY: CEILING_Y, armH, loadY, loadH };
    solids.push({ x: o.x - 10, y: CEILING_Y, w: o.w + 20, h: armH, kind: 'craneArm', crane });
    for (const cx of [o.x + 6, o.x + o.w - 8]) {
      solids.push({ x: cx, y: CEILING_Y + armH, w: 2, h: loadY - (CEILING_Y + armH), kind: 'craneCable' });
    }
    solids.push({ x: o.x, y: loadY, w: o.w, h: loadH, kind: 'craneLoad' });
  }

  const p = level.helipad;
  const pad = { x: p.x, y: GROUND_Y - p.h, w: p.w, h: p.h, kind: 'helipad' };
  solids.push(pad);

  const people = level.people.map((person, i) => {
    // On the highest roof under x — or on the floor inside a passage.
    const roof = solids
      .filter((s) => s.kind === (person.floor ? 'floor' : 'building') && person.x >= s.x && person.x + PERSON_W <= s.x + s.w)
      .sort((a, b) => a.y - b.y)[0];
    if (!roof) throw new Error(`Level ${level.id}: person ${i} at x=${person.x} is not on a roof`);
    // kind: 'person' (default) or 'crate' (goods). Both are picked up the same
    // way (fly low over them) and are worth the same points (design doc §5).
    const kind = person.kind || 'person';
    return { id: i, kind, x: person.x, y: roof.y - PERSON_H, w: PERSON_W, h: PERSON_H, roofY: roof.y };
  });

  return {
    id: level.id,
    name: level.name,
    start: level.start,
    length: level.length,
    solids,
    pad,
    people,
  };
}

// The crash box: smaller than the helicopter, centred on it.
export function hitbox(heli, pct) {
  const k = pct / 100;
  const w = HELI_W * k;
  const h = HELI_H * k;
  return { x: heli.x + (HELI_W - w) / 2, y: heli.y + (HELI_H - h) / 2, w, h };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// The top of the screen is a soft ceiling (Jozo, 2026-11-26): the helicopter
// bumps against it and stops going up, instead of crashing.
// Returns true when it bumped this step.
export function applyCeiling(heli, t) {
  const hb = hitbox(heli, t.hitboxPct);
  if (hb.y >= CEILING_Y) return false;
  heli.y += CEILING_Y - hb.y;
  const wasRising = heli.vy < 0;
  if (wasRising) heli.vy = 0;
  return wasRising;
}

// Returns null, or what was hit (buildings, helipad side, ground).
export function checkCrash(world, heli, t) {
  const hb = hitbox(heli, t.hitboxPct);
  if (hb.y + hb.h > GROUND_Y) return 'ground';
  for (const s of world.solids) if (overlap(hb, s)) return s.kind;
  return null;
}

// People within reach: helicopter passes over them, its bottom no more than
// `pickupReach` px above the roof they stand on.
export function checkPickups(world, heli, rescued, t) {
  const got = [];
  const bottom = heli.y + HELI_H;
  for (const p of world.people) {
    if (rescued.has(p.id)) continue;
    const overX = heli.x < p.x + p.w + 2 && heli.x + HELI_W > p.x - 2;
    if (overX && bottom >= p.roofY - t.pickupReach) got.push(p);
  }
  return got;
}

// Reached the helipad: the helicopter is over the pad and its crash box is not
// touching it. Uses the same crash box as checkCrash, so at the pad exactly one
// of the two happens: land or crash (never "fly past").
export function reachedHelipad(world, heli, t) {
  const pad = world.pad;
  const hb = hitbox(heli, t.hitboxPct);
  return hb.x + hb.w >= pad.x + 4 && hb.y + hb.h <= pad.y;
}

// Safety net: past the end of the level counts as a crash.
export function pastLevelEnd(world, heli) {
  return heli.x > world.pad.x + world.pad.w;
}
