// How a level looks (palette swaps of the same city art — style guide §1).
// Each level file names its look (level.look). Same buildings, same
// difficulty; only colours and background change.
//   sky: SKIES key   clouds: CLOUDS key   skyline: 'blue' | 'grey'
//   buildings: 'grey' | 'brick'          windows: 'morning' | 'glare' | 'warm'
export const LOOKS = {
  // Level 1 — city, morning (the kids' picks 2026-11-26)
  morning: { name: 'Morning', sky: 'C', clouds: 'A', skyline: 'blue', buildings: 'grey', windows: 'morning' },

  // Level 2 — city, afternoon: three versions to pick from (picks page)
  afternoonA: {
    name: 'A: Sunny glare',
    note: 'Bright sun on the windows (white and yellow glints), few small clouds',
    sky: 'C',
    clouds: 'C',
    skyline: 'blue',
    buildings: 'grey',
    windows: 'glare',
  },
  afternoonB: {
    name: 'B: Warm bricks',
    note: 'Some buildings in warm brown brick with orange sunlit edges',
    sky: 'C',
    clouds: 'A',
    skyline: 'blue',
    buildings: 'brick',
    windows: 'warm',
  },
  afternoonC: {
    name: 'C: Hazy afternoon',
    note: 'A soft light haze low over the city, grey far skyline, long thin clouds',
    sky: 'H',
    clouds: 'B',
    skyline: 'grey',
    buildings: 'grey',
    windows: 'warm',
  },
};

export function lookOf(level) {
  return LOOKS[level.look] || LOOKS.morning;
}
