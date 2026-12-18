import { noteHz as n } from '../../kit/audio/synth.js';

// Sound effect candidates (2-3 versions each) for Jozo and the kids to pick.
// Each is a list of synth voices (see src/kit/audio/synth.js).

// A run of notes as voices: [[note, seconds], ...] starting at `t0`.
function seq(notes, wave, vol, t0 = 0, gate = 0.9) {
  const out = [];
  let t = t0;
  for (const [note, d] of notes) {
    if (note !== 'r') out.push({ t, wave, f0: n(note), dur: d * gate, vol, hold: 0.5 });
    t += d;
  }
  return out;
}

export const SFX = {
  tap: {
    label: 'Tap (lift)',
    A: { name: 'Blip', v: [{ wave: 'square', f0: 660, f1: 990, dur: 0.05, vol: 0.3 }] },
    B: {
      name: 'Soft puff',
      v: [
        { wave: 'triangle', f0: 300, f1: 560, dur: 0.08, vol: 0.6 },
        { wave: 'noise', filter: 1500, dur: 0.05, vol: 0.12 },
      ],
    },
    C: { name: 'Chirp', v: [{ wave: 'pulse25', f0: 1200, f1: 700, dur: 0.045, vol: 0.25 }] },
  },
  pickup: {
    label: 'Person rescued (+100)',
    A: {
      name: 'Ding-ding',
      v: [
        { wave: 'square', f0: n('B5'), dur: 0.08, vol: 0.28 },
        { t: 0.08, wave: 'square', f0: n('E6'), dur: 0.3, vol: 0.28, hold: 0.3 },
      ],
    },
    B: {
      name: 'Happy arpeggio',
      v: [
        {
          wave: 'pulse25',
          f0: n('C6'),
          dur: 0.28,
          vol: 0.28,
          hold: 0.6,
          steps: [[0.05, n('E6')], [0.1, n('G6')], [0.15, n('C7')]],
        },
      ],
    },
    C: {
      name: 'Sparkle',
      v: [
        { wave: 'pulse12', f0: 800, f1: 2400, dur: 0.14, vol: 0.22 },
        { t: 0.1, wave: 'triangle', f0: n('E6'), dur: 0.25, vol: 0.5 },
      ],
    },
  },
  crash: {
    label: 'Crash',
    A: {
      name: 'Boom',
      v: [
        { wave: 'noise', filter: 2000, filter1: 200, dur: 0.6, vol: 0.8 },
        { wave: 'triangle', f0: 120, f1: 40, dur: 0.4, vol: 0.7 },
      ],
    },
    B: {
      name: 'Crunch',
      v: [
        { wave: 'noise', filter: 6000, filter1: 500, dur: 0.35, vol: 0.7 },
        { wave: 'square', f0: 400, f1: 60, dur: 0.3, vol: 0.25 },
      ],
    },
    C: {
      name: 'Big explosion',
      v: [
        { wave: 'noise', filter: 3000, filter1: 100, dur: 1.0, vol: 0.85 },
        { t: 0.15, wave: 'noise', filter: 1500, filter1: 100, dur: 0.7, vol: 0.6 },
        { wave: 'triangle', f0: 90, f1: 30, dur: 0.6, vol: 0.7 },
      ],
    },
    // Round 2 (Jozo: "more of an exploding sound, bigger impact")
    D: {
      name: 'Big boom',
      v: [
        { wave: 'noise', filter: 5000, filter1: 80, dur: 1.2, vol: 0.95, hold: 0.15 },
        { t: 0.08, wave: 'noise', filter: 2500, filter1: 80, dur: 0.9, vol: 0.7 },
        { wave: 'triangle', f0: 160, f1: 30, dur: 0.8, vol: 0.9 },
        { wave: 'square', f0: 200, f1: 40, dur: 0.5, vol: 0.25 },
      ],
    },
    E: {
      name: 'Explosion + debris',
      v: [
        { wave: 'noise', filter: 8000, filter1: 300, dur: 0.25, vol: 0.95 },
        { t: 0.05, wave: 'noise', filter: 1200, filter1: 60, dur: 1.4, vol: 0.85, hold: 0.2 },
        { wave: 'triangle', f0: 110, f1: 28, dur: 1.0, vol: 0.9 },
        { t: 0.3, wave: 'noise', filter: 6000, highpass: true, dur: 0.06, vol: 0.25 },
        { t: 0.45, wave: 'noise', filter: 6000, highpass: true, dur: 0.05, vol: 0.2 },
        { t: 0.62, wave: 'noise', filter: 6000, highpass: true, dur: 0.05, vol: 0.15 },
      ],
    },
    F: {
      name: 'Arcade blast',
      v: [
        {
          wave: 'square',
          f0: 600,
          dur: 0.42,
          vol: 0.25,
          hold: 0.8,
          steps: [[0.06, 400], [0.12, 300], [0.18, 200], [0.24, 150], [0.3, 100], [0.36, 70]],
        },
        { wave: 'noise', filter: 3000, filter1: 100, dur: 1.1, vol: 0.9, hold: 0.1 },
        { wave: 'triangle', f0: 80, f1: 30, dur: 0.7, vol: 0.9 },
      ],
    },
    // Round 3 (Jozo: "a bit too short, more big explosion would be cool") — ~2 s
    G: {
      name: 'Mega explosion',
      v: [
        { wave: 'noise', filter: 9000, filter1: 400, dur: 0.3, vol: 1.0 },
        { t: 0.05, wave: 'noise', filter: 2500, filter1: 50, dur: 2.2, vol: 0.9, hold: 0.25 },
        { t: 0.25, wave: 'noise', filter: 4000, filter1: 100, dur: 1.0, vol: 0.6 },
        { wave: 'triangle', f0: 150, f1: 25, dur: 1.8, vol: 1.0, hold: 0.2 },
        { wave: 'square', f0: 220, f1: 30, dur: 0.7, vol: 0.25 },
      ],
    },
    H: {
      name: 'Boom boom boom',
      v: [
        { wave: 'noise', filter: 7000, filter1: 150, dur: 0.7, vol: 1.0 },
        { wave: 'triangle', f0: 140, f1: 30, dur: 0.6, vol: 1.0 },
        { t: 0.45, wave: 'noise', filter: 4000, filter1: 100, dur: 0.7, vol: 0.75 },
        { t: 0.45, wave: 'triangle', f0: 110, f1: 28, dur: 0.6, vol: 0.8 },
        { t: 0.9, wave: 'noise', filter: 2500, filter1: 60, dur: 1.2, vol: 0.6 },
        { t: 0.9, wave: 'triangle', f0: 90, f1: 25, dur: 1.0, vol: 0.6 },
      ],
    },
    I: {
      name: 'Explosion + falling debris',
      v: [
        { wave: 'noise', filter: 8000, filter1: 200, dur: 0.5, vol: 1.0 },
        { t: 0.05, wave: 'noise', filter: 1800, filter1: 50, dur: 2.0, vol: 0.85, hold: 0.2 },
        { wave: 'triangle', f0: 130, f1: 25, dur: 1.5, vol: 1.0, hold: 0.15 },
        ...[0.5, 0.68, 0.8, 1.0, 1.15, 1.4, 1.6].map((t, i) => ({
          t,
          wave: 'square',
          f0: 900 - i * 90,
          f1: 500 - i * 50,
          dur: 0.05,
          vol: 0.12 - i * 0.012,
        })),
      ],
    },
  },
  countdown: {
    label: 'READY! 3 2 1 GO!',
    A: {
      name: 'Classic beeps',
      v: [
        { t: 0.0, wave: 'square', f0: n('A5'), dur: 0.12, vol: 0.25 },
        { t: 0.5, wave: 'square', f0: n('A5'), dur: 0.12, vol: 0.25 },
        { t: 1.0, wave: 'square', f0: n('A5'), dur: 0.12, vol: 0.25 },
        { t: 1.5, wave: 'square', f0: n('A6'), dur: 0.4, vol: 0.25, hold: 0.5 },
      ],
    },
    B: {
      name: 'Soft beeps + GO! chord',
      v: [
        { t: 0.0, wave: 'triangle', f0: n('E5'), dur: 0.15, vol: 0.6 },
        { t: 0.5, wave: 'triangle', f0: n('E5'), dur: 0.15, vol: 0.6 },
        { t: 1.0, wave: 'triangle', f0: n('E5'), dur: 0.15, vol: 0.6 },
        { t: 1.5, wave: 'pulse25', f0: n('C6'), dur: 0.45, vol: 0.22, hold: 0.5, steps: [[0.04, n('E6')], [0.08, n('G6')]] },
        { t: 1.5, wave: 'triangle', f0: n('C5'), dur: 0.45, vol: 0.5, hold: 0.5 },
      ],
    },
  },
  landing: {
    label: 'Landing on the helipad',
    A: {
      name: 'Thump',
      v: [
        { wave: 'triangle', f0: 140, f1: 50, dur: 0.2, vol: 0.8 },
        { wave: 'noise', filter: 600, dur: 0.12, vol: 0.3 },
      ],
    },
    B: {
      name: 'Touchdown',
      v: [
        { wave: 'triangle', f0: 140, f1: 50, dur: 0.18, vol: 0.7 },
        { t: 0.1, wave: 'pulse25', f0: n('G5'), dur: 0.08, vol: 0.22 },
        { t: 0.18, wave: 'pulse25', f0: n('C6'), dur: 0.25, vol: 0.22, hold: 0.4 },
      ],
    },
  },
  levelClear: {
    label: 'PERFECT RESCUE! (all saved) jingle',
    A: {
      name: 'Fanfare',
      v: [
        ...['C5', 'E5', 'G5', 'C6'].map((x, i) => ({ t: i * 0.09, wave: 'square', f0: n(x), dur: 0.09, vol: 0.22 })),
        { t: 0.45, wave: 'square', f0: n('G5'), dur: 0.18, vol: 0.22 },
        { t: 0.63, wave: 'square', f0: n('C6'), dur: 0.9, vol: 0.22, hold: 0.6 },
        { t: 0.0, wave: 'triangle', f0: n('C3'), dur: 0.36, vol: 0.5 },
        { t: 0.45, wave: 'triangle', f0: n('G3'), dur: 0.18, vol: 0.5 },
        { t: 0.63, wave: 'triangle', f0: n('C4'), dur: 0.9, vol: 0.5, hold: 0.6 },
      ],
    },
    B: {
      name: 'Bouncy',
      v: [
        ...['G5', 'C6', 'E6', 'G6', 'E6', 'G6'].map((x, i) => ({
          t: i * 0.12,
          wave: 'pulse25',
          f0: n(x),
          dur: 0.1,
          vol: 0.22,
        })),
        { t: 0.72, wave: 'pulse25', f0: n('C7'), dur: 0.8, vol: 0.2, hold: 0.6 },
        ...['C3', 'G3', 'C4', 'G3'].map((x, i) => ({ t: i * 0.24, wave: 'triangle', f0: n(x), dur: 0.2, vol: 0.5 })),
        { t: 0.96, wave: 'triangle', f0: n('C3'), dur: 0.6, vol: 0.5 },
      ],
    },
  },
  bump: {
    label: 'Bumping the top of the screen',
    A: { name: 'Bonk', v: [{ wave: 'triangle', f0: 260, f1: 140, dur: 0.12, vol: 0.6 }] },
    B: { name: 'Soft thud', v: [{ wave: 'noise', filter: 900, dur: 0.08, vol: 0.35 }, { wave: 'triangle', f0: 180, f1: 90, dur: 0.1, vol: 0.4 }] },
  },
  victory: {
    label: 'Reaching the helipad (reward tune, ~3-4 s)',
    A: {
      name: 'Victory fanfare',
      v: [
        // ta-ta-ta TAAA, ta-ta TAAAA
        ...seq([['G5', 0.12], ['G5', 0.12], ['G5', 0.12], ['C6', 0.6], ['A5', 0.12], ['B5', 0.12], ['C6', 0.12], ['E6', 0.45], ['D6', 0.15], ['E6', 1.2]], 'square', 0.2),
        ...seq([['E5', 0.12], ['E5', 0.12], ['E5', 0.12], ['G5', 0.6], ['F5', 0.36], ['G5', 0.6], ['G5', 1.2]], 'pulse25', 0.1),
        ...seq([['C3', 0.36], ['C3', 0.6], ['F3', 0.36], ['G3', 0.6], ['C3', 1.2]], 'triangle', 0.5),
        { t: 0.36, wave: 'noise', filter: 3000, dur: 0.15, vol: 0.3 },
        { t: 1.32, wave: 'noise', filter: 3000, dur: 0.15, vol: 0.3 },
        { t: 1.92, wave: 'noise', filter: 9000, highpass: true, dur: 0.6, vol: 0.12 },
      ],
    },
    B: {
      name: 'Mission complete',
      v: [
        // rising arpeggios, then a big held chord
        ...seq(['C5', 'E5', 'G5', 'C6', 'D5', 'F5', 'A5', 'D6', 'E5', 'G5', 'B5', 'E6'].map((x) => [x, 0.1]), 'pulse25', 0.18),
        ...seq([['G6', 0.3], ['F6', 0.15], ['E6', 0.15], ['G6', 1.4]], 'square', 0.18, 1.2),
        ...seq([['C6', 0.6], ['B5', 1.4]], 'pulse12', 0.08, 1.2),
        ...seq([['C3', 0.4], ['D3', 0.4], ['E3', 0.4], ['G3', 0.6], ['C3', 1.4]], 'triangle', 0.5),
      ],
    },
    C: {
      name: 'Happy landing',
      v: [
        // bouncy, playful, ends with a little "ta-da!"
        ...seq([['E6', 0.15], ['C6', 0.15], ['G5', 0.15], ['C6', 0.15], ['E6', 0.15], ['G6', 0.3], ['r', 0.15], ['A6', 0.15], ['G6', 0.15], ['E6', 0.15], ['F6', 0.15], ['D6', 0.3], ['r', 0.15], ['C6', 0.2], ['G6', 0.2], ['C7', 1.0]], 'pulse25', 0.18),
        ...seq([['C3', 0.3], ['G3', 0.3], ['C3', 0.3], ['G3', 0.3], ['F3', 0.3], ['G3', 0.6], ['C3', 0.4], ['C4', 1.0]], 'triangle', 0.5),
        { t: 2.95, wave: 'noise', filter: 9000, highpass: true, dur: 0.5, vol: 0.12 },
      ],
    },
  },
  gameOver: {
    label: 'GAME OVER jingle (short sad "aww")',
    A: {
      name: 'Sad slide',
      v: [
        ...seq([['G5', 0.22], ['F#5', 0.22], ['F5', 0.22], ['E5', 0.9]], 'square', 0.2),
        { t: 0.66, wave: 'square', f0: n('E5'), f1: n('C5'), dur: 0.9, vol: 0.12 },
        ...seq([['G3', 0.22], ['F#3', 0.22], ['F3', 0.22], ['C3', 0.9]], 'triangle', 0.5),
      ],
    },
    B: {
      name: 'Wah-wah-wah-waaah',
      v: [
        ...seq([['D5', 0.3], ['C#5', 0.3], ['C5', 0.3]], 'pulse25', 0.2),
        { t: 0.9, wave: 'pulse25', f0: n('B4'), dur: 1.1, vol: 0.2, hold: 0.7, steps: [0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3].map((t, i) => [t - 0.9, n(i % 2 ? 'Bb4' : 'B4')]) },
        ...seq([['D3', 0.3], ['C#3', 0.3], ['C3', 0.3], ['B2', 1.1]], 'triangle', 0.5),
      ],
    },
    C: {
      name: 'Falling arpeggio',
      v: [
        ...seq(['C6', 'G5', 'E5', 'C5', 'B4', 'G4', 'E4', 'C4'].map((x) => [x, 0.12]), 'pulse25', 0.2),
        ...seq([['C4', 0.9]], 'square', 0.15, 0.96),
        ...seq([['C3', 0.48], ['G2', 0.48], ['C2', 0.9]], 'triangle', 0.55),
      ],
    },
  },
  oneUp: {
    label: 'Extra life (1UP!) jingle',
    A: {
      name: 'Classic 1UP',
      v: seq(['E5', 'G5', 'E6', 'C6', 'D6', 'G6'].map((x) => [x, 0.09]), 'square', 0.22),
    },
    B: {
      name: 'Power-up sweep',
      v: [
        { wave: 'pulse25', f0: 400, f1: 1600, dur: 0.35, vol: 0.22 },
        ...seq([['C6', 0.1], ['E6', 0.1], ['G6', 0.1], ['C7', 0.4]], 'square', 0.2, 0.35),
      ],
    },
  },
  click: {
    label: 'Menu button',
    A: { name: 'Tick', v: [{ wave: 'square', f0: 1500, dur: 0.025, vol: 0.2 }] },
    B: { name: 'Blip', v: [{ wave: 'pulse25', f0: 900, f1: 1300, dur: 0.04, vol: 0.22 }] },
  },
};
