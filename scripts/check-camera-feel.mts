import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  createCameraFeelState,
  detectHardBrakeBump,
  tickCameraFeel,
  triggerCameraFeel
} from '../drive-world/src/camera-feel.ts';

const root = join(import.meta.dirname, '..');
const loop = readFileSync(join(root, 'drive-world/src/game-loop.ts'), 'utf8');
if (!loop.includes('triggerCameraFeel') || !loop.includes('tickCameraFeel')) {
  console.error('camera-feel not wired in game-loop');
  process.exit(1);
}
if (!existsSync(join(root, 'drive-world/src/camera-feel.ts'))) {
  process.exit(1);
}

const settings = readFileSync(join(root, 'drive-world/src/game-settings.ts'), 'utf8');
for (const key of ['feelShakeStrength', 'feelMotionBlur', 'feelNitroFlash']) {
  if (!settings.includes(key)) {
    console.error(`missing ${key} in game-settings`);
    process.exit(1);
  }
}

if (!detectHardBrakeBump(28, 55, 0, 42, 14)) process.exit(1);
let st = createCameraFeelState();
st = triggerCameraFeel(st, 'nitro', 1, 0);
const a = tickCameraFeel(st, 0.1, 1);
const b = tickCameraFeel(a.state, 0.25, 1);
if (Math.abs(b.offsets.forward) >= Math.abs(a.offsets.forward)) process.exit(1);

console.log('check-camera-feel: ok');