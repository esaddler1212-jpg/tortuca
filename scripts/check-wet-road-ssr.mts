import { wetRoadStrengthForDistrict } from '../drive-world/src/wet-road-reflections.ts';

if (wetRoadStrengthForDistrict('sf', true) < 0.95) process.exit(1);
if (wetRoadStrengthForDistrict('southBay', true) >= 0.95) process.exit(1);
if (wetRoadStrengthForDistrict('sf', false) < 0.7) process.exit(1);
console.log('check-wet-road-ssr: ok');