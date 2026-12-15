// LEVEL 2 — city, afternoon. New: narrower gaps (design doc §6).
// Same 4 steps as level 1, but tighter:
//   1 intro: familiar heights, a first short dive to a rooftop
//   2 development: a rescue right behind a tall building (short dive),
//     then a long low roof and a steep climb
//   3 twist: a narrower "canyon" between two tall buildings, person at the bottom
//   4 conclusion: a short final stretch, then the helipad
export default {
  id: 2,
  name: 'CITY AFTERNOON',
  start: { x: 40, y: 150 },
  music: 'happyHeli',
  // Afternoon look picked by Jozo and the kids (2026-12-15): B Warm bricks.
  look: 'afternoonB',
  sky: 'DS', // smooth afternoon sky (Jozo, 2026-12-15)
  // Small details per level (on top of src/game/choices.js): palm trees here.
  details: { palms: true },
  length: 2760,

  buildings: [
    // 1 — introduction
    { x: 260, w: 50, h: 80 },
    { x: 350, w: 60, h: 120 },
    { x: 450, w: 40, h: 70 },
    // 2 — development
    { x: 530, w: 70, h: 150 },
    { x: 640, w: 50, h: 60 },
    { x: 760, w: 50, h: 140 },
    { x: 860, w: 40, h: 180 },
    { x: 940, w: 60, h: 100 },
    { x: 1040, w: 90, h: 50 },
    { x: 1200, w: 40, h: 160 },
    { x: 1290, w: 60, h: 120 },
    { x: 1390, w: 50, h: 90 },
    { x: 1490, w: 40, h: 190 },
    // 3 — twist: narrower canyon
    { x: 1620, w: 40, h: 170 },
    { x: 1700, w: 44, h: 50 },
    { x: 1810, w: 50, h: 160 },
    // 4 — conclusion
    { x: 1950, w: 60, h: 110 },
    { x: 2070, w: 40, h: 150 },
    { x: 2170, w: 70, h: 80 },
    { x: 2300, w: 50, h: 130 },
    { x: 2420, w: 60, h: 100 },
  ],

  // 5 people + 2 crates (new in level 2: goods to pick up, same rule, 100 each)
  people: [
    { x: 375 },
    { x: 655 },
    { x: 962, kind: 'crate' },
    { x: 1080 },
    { x: 1410 },
    { x: 1718 },
    { x: 2196, kind: 'crate' },
  ],

  helipad: { x: 2550, w: 90, h: 40 },
};
