import {
  motionBlurStrengthFromMph,
  screenMotionVector
} from '../drive-world/src/driving-motion-blur-effect.ts';

if (motionBlurStrengthFromMph(0) !== 0) process.exit(1);
if (motionBlurStrengthFromMph(40) <= 0.3) process.exit(1);
const v = screenMotionVector(60, 0.5, 12);
if (v.strength <= 0 || Math.abs(v.y) < 0.01) process.exit(1);
console.log('check-driving-motion-blur: ok');