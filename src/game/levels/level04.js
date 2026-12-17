// LEVEL 4 — city, night. New: longer tunnels (design doc §6).
// The building site continues: unfinished skyscrapers stand side by side, so
// you fly through several open floors in a row, sometimes at a different
// height in the next building. Built in SECTIONS (shuffled in loop 2).
//   1 intro: one long, wide open floor
//   2 development: open floors one after another, stepping up and down
//   3 twist: a rescue on a low roof between two tunnels, then a crane
//   4 conclusion: the longest, narrowest open floor, then the helipad
export default {
  id: 4,
  name: 'CITY NIGHT',
  start: { x: 40, y: 150 },
  music: 'nightFlight',
  look: 'night',
  details: { palms: false, windows: true, warningLights: true, stars: true, plane: true, nightCars: true, streetLights: true, ambulance: true },
  tip: ['FLY THROUGH THE', 'OPEN FLOORS'],
  sectionStart: 200,

  sections: [
    {
      name: 'intro: one long open floor',
      length: 700,
      buildings: [
        { x: 0, w: 50, h: 100 },
        { x: 140, w: 150, h: 'ceiling', passage: { bottom: 90, top: 175 } },
        { x: 380, w: 60, h: 110 },
        { x: 520, w: 50, h: 80 },
      ],
      people: [{ x: 400 }, { x: 535 }],
    },
    {
      name: 'development: open floors stepping up and down',
      length: 760,
      buildings: [
        { x: 40, w: 70, h: 'ceiling', passage: { bottom: 80, top: 150 } },
        { x: 150, w: 70, h: 'ceiling', passage: { bottom: 105, top: 175 } },
        { x: 260, w: 70, h: 'ceiling', passage: { bottom: 85, top: 155 } },
        { x: 420, w: 80, h: 60 },
        { x: 560, w: 40, h: 140 },
        { x: 670, w: 50, h: 90 },
      ],
      people: [{ x: 452, kind: 'crate' }, { x: 688 }],
    },
    {
      name: 'twist: rescue between two tunnels, then a crane',
      length: 720,
      buildings: [
        { x: 40, w: 90, h: 'ceiling', passage: { bottom: 100, top: 170 } },
        { x: 190, w: 50, h: 70 },
        { x: 300, w: 90, h: 'ceiling', passage: { bottom: 75, top: 145 } },
        { x: 460, w: 60, h: 120 },
        { x: 610, w: 40, h: 60 },
      ],
      overhangs: [{ x: 600, w: 60, depth: 140, type: 'crane' }],
      people: [{ x: 210 }],
    },
    {
      name: 'conclusion: the longest, narrowest open floor',
      length: 520,
      buildings: [
        { x: 40, w: 170, h: 'ceiling', passage: { bottom: 95, top: 160 } },
        { x: 290, w: 60, h: 100 },
        { x: 420, w: 50, h: 130 },
      ],
      people: [{ x: 310 }, { x: 436, kind: 'crate' }],
    },
  ],

  // x = distance after the last section
  helipad: { x: 0, w: 90, h: 40 },
};
