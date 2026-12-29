import {
  skyPaletteAt,
  sunAnglesForTime,
  wrapTimeOfDay
} from '../drive-world/src/day-night-cycle.ts';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(msg);
    process.exit(1);
  }
}

assert(Math.abs(wrapTimeOfDay(1.2) - 0.2) < 0.001, 'wrapTimeOfDay');
const noon = skyPaletteAt(0.5);
const dusk = skyPaletteAt(0.76);
const night = skyPaletteAt(0.05);
assert(noon.exposure > night.exposure, 'noon brighter than night');
assert(dusk.sunColor.r > night.sunColor.r, 'dusk warmer than night');
const low = sunAnglesForTime(0.26);
const high = sunAnglesForTime(0.5);
assert(low.aboveHorizon < high.aboveHorizon, 'noon higher sun');

console.log('check-day-night-cycle: ok');