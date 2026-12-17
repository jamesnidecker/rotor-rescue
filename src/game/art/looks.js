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
    sky: 'D',
    clouds: 'C',
    skyline: 'blue',
    buildings: 'grey',
    windows: 'glare',
  },
  afternoonB: {
    name: 'B: Warm bricks',
    note: 'Some buildings in warm brown brick with orange sunlit edges',
    sky: 'D',
    clouds: 'A',
    skyline: 'blue',
    buildings: 'brick',
    windows: 'warm',
  },
  afternoonC: {
    name: 'C: Hazy afternoon',
    note: 'A soft light haze low over the city, grey far skyline, long thin clouds',
    sky: 'E',
    clouds: 'B',
    skyline: 'grey',
    buildings: 'grey',
    windows: 'warm',
  },
};

// Afternoon sky versions (picks page). A level file can set its own sky
// with level.sky; otherwise the look's sky is used.
export const AFTERNOON_SKIES = ['DS', 'F', 'D', 'E', 'C'];
// Sunset sky versions (picks page): S = first try (short edges).
export const SUNSET_SKIES = ['S2', 'S3', 'S4', 'S5', 'SM', 'S'];

// Coming later (preview only for now): level 3 sunset, level 4 night.
LOOKS.sunset = {
  name: 'Sunset (level 3, later)',
  sky: 'SM', // smooth gradient (picked 2026-12-15)
  clouds: 'A',
  cloudTint: 'sunset',
  skyline: 'purple',
  buildings: 'dusk',
  windows: 'dusk',
};
LOOKS.night = {
  name: 'Night (level 4)',
  // night details shown with this look on the picks page (the game uses level4.details)
  details: { windows: true, warningLights: true, stars: true, plane: true, nightCars: true, streetLights: true, ambulance: true },
  sky: 'NS', // smooth night sky (skies may be smooth since 2026-12-15)
  clouds: 'C',
  cloudTint: 'night',
  skyline: 'purple',
  buildings: 'night',
  windows: 'night',
};

export function lookOf(level) {
  const look = LOOKS[level.look] || LOOKS.morning;
  return level.sky ? { ...look, sky: level.sky } : look;
}
