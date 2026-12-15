// Add new levels here. Each level is a data file; no game code changes needed.
import level01 from './level01.js';
import level02 from './level02.js';
import level03 from './level03.js';

export const LEVELS = [level01, level02, level03];

export function getLevel(n) {
  return LEVELS[(n - 1) % LEVELS.length];
}
