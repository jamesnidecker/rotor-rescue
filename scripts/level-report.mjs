// Level report: how tight is each rescue? For every person: how far the
// helicopter must dive down to them after the last higher roof, how much
// room (horizontally) it has for that dive, and the same for climbing out.
// Less room per pixel of height = harder. Usage: npm run levels
import { LEVELS } from '../src/game/levels/index.js';
import { buildWorld } from '../src/game/world.js';

for (const level of LEVELS) {
  const w = buildWorld(level);
  // towers you fly THROUGH (passages) don't count as roofs to dive from or climb over
  const b = w.solids.filter((s) => s.kind === 'building' && !s.tower);
  console.log(`\nLevel ${level.id} — ${level.name}`);
  const rows = [];
  for (const p of w.people) {
    const before = b.filter((s) => s.x + s.w <= p.x && s.y < p.roofY).sort((a, c) => c.x - a.x)[0];
    const after = b.filter((s) => s.x > p.x && s.y < p.roofY).sort((a, c) => a.x - c.x)[0];
    const dive = before ? { drop: p.roofY - before.y, room: p.x - (before.x + before.w) } : null;
    const climb = after ? { rise: p.roofY - after.y, room: after.x - p.x } : null;
    const score = Math.max(dive ? dive.drop / Math.max(1, dive.room) : 0, climb ? climb.rise / Math.max(1, climb.room) : 0);
    rows.push(score);
    console.log(
      `  ${p.kind} at x=${p.x}: dive ${dive ? `${dive.drop} px down in ${dive.room} px` : '-'}, climb out ${climb ? `${climb.rise} px up in ${climb.room} px` : '-'}  → tightness ${score.toFixed(2)}`
    );
  }
  // Openings: room under each hanging sign (down to the roof or street below)
  // and the height of each passage through a tower. Smaller = harder.
  const openings = [];
  const hanging = ['overhang', 'craneLoad', 'craneCable', 'craneArm'];
  for (const o of w.solids.filter((s) => s.kind === 'overhang' || s.kind === 'craneLoad')) {
    const below = w.solids.filter((s) => !hanging.includes(s.kind) && s.x < o.x + o.w && s.x + s.w > o.x).reduce((m, s) => Math.min(m, s.y), 304);
    openings.push([o.kind === 'craneLoad' ? 'crane load' : 'sign', o.x, below - (o.y + o.h)]);
  }
  for (const f of w.solids.filter((s) => s.hole)) openings.push(['passage', f.x, f.hole.h]);
  for (const [kind, x, h] of openings) console.log(`  ${kind} at x=${x}: ${h} px of room (helicopter is 10 px)`);
  if (openings.length) console.log(`  narrowest opening ${Math.min(...openings.map((o) => o[2]))} px`);
  const gaps = [];
  for (let i = 1; i < b.length; i++) gaps.push(b[i].x - (b[i - 1].x + b[i - 1].w));
  console.log(`  average tightness ${(rows.reduce((a, c) => a + c, 0) / rows.length).toFixed(2)}, hardest ${Math.max(...rows).toFixed(2)}; average gap between buildings ${Math.round(gaps.reduce((a, c) => a + c, 0) / gaps.length)} px, narrowest ${Math.min(...gaps)} px`);
}
