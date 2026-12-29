import { duskEmissiveBlend, windowOccupancyFromHash } from '../drive-world/src/night-emissive.ts';

if (duskEmissiveBlend(0.5) !== 0) {
  console.error('noon should be dark emissive');
  process.exit(1);
}
if (duskEmissiveBlend(0.9) < 0.95) {
  console.error('late night should be full emissive');
  process.exit(1);
}
const mid = duskEmissiveBlend(0.7);
if (mid <= 0 || mid >= 1) {
  console.error('sunset should partialize', mid);
  process.exit(1);
}
let dark = 0;
for (let i = 0; i < 200; i++) {
  if (windowOccupancyFromHash(i * 13.1, i * 7.3) === 0) dark++;
}
if (dark < 30) {
  console.error('expected some dark windows', dark);
  process.exit(1);
}
console.log('check-night-emissive: ok');