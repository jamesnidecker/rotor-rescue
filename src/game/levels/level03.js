// LEVEL 3 — city, sunset, a building site. New: tunnels and overhangs (design doc §6).
//   - construction cranes: the arm along the top, a bundle of steel beams
//     hanging from two cables; fly underneath the load
//   - unfinished skyscrapers up to the top of the screen, with one completely
//     empty floor to fly through (Jozo, 2026-12-16: makes more sense than
//     hanging signs and holes in buildings)
// 4 steps (docs/8blip-playbook.md):
//   1 intro: one high sign over open space; a first wide passage
//   2 development: a sign right above a low roof (a short "tunnel"),
//     rescues right behind signs
//   3 twist: a crate on the floor INSIDE a passage; a person straight after a sign
//   4 conclusion: a short narrow passage, then the helipad
export default {
  id: 3,
  name: 'CITY SUNSET',
  start: { x: 40, y: 150 },
  music: 'rooftopRun',
  look: 'sunset',
  details: { palms: false },
  // Intro card line(s) instead of "FLY LOW TO PICK UP"
  tip: ['FLY UNDER AND', 'THROUGH'],
  length: 2720,

  buildings: [
    // 1 — introduction
    { x: 260, w: 50, h: 100 },
    { x: 520, w: 60, h: 110 },
    { x: 660, w: 40, h: 140 },
    { x: 790, w: 60, h: 'ceiling', passage: { bottom: 80, top: 160 } }, // wide tunnel
    // 2 — development
    { x: 930, w: 50, h: 70 }, // low roof under sign 2
    { x: 1050, w: 60, h: 120 },
    { x: 1180, w: 80, h: 60 },
    { x: 1300, w: 40, h: 80 }, // low roof under sign 3
    { x: 1410, w: 50, h: 130 },
    // 3 — twist
    { x: 1540, w: 90, h: 'ceiling', passage: { bottom: 70, top: 145 } }, // crate inside
    { x: 1710, w: 50, h: 100 },
    { x: 1880, w: 60, h: 70 }, // person right after sign 4
    { x: 2000, w: 40, h: 150 },
    // 4 — conclusion
    { x: 2120, w: 60, h: 'ceiling', passage: { bottom: 100, top: 165 } }, // short, narrower
    { x: 2250, w: 60, h: 110 },
    { x: 2370, w: 50, h: 90 },
  ],

  overhangs: [
    { x: 390, w: 70, depth: 90, type: 'crane' }, // 1: high, over open ground
    { x: 920, w: 70, depth: 120, type: 'crane' }, // 2: just above a low roof
    { x: 1290, w: 60, depth: 140, type: 'crane' }, // 3
    { x: 1800, w: 60, depth: 130, type: 'crane' }, // 4: person right after it
  ],

  // 5 people + 2 crates
  people: [
    { x: 548 },
    { x: 1078 },
    { x: 1215 },
    { x: 1430, kind: 'crate' },
    { x: 1580, kind: 'crate', floor: true }, // inside the passage
    { x: 1900 },
    { x: 2275 },
  ],

  helipad: { x: 2490, w: 90, h: 40 },
};
