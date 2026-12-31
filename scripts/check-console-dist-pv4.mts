/**
 * After vantage-games console bundle with INSTALL_VISUAL_ASSETS=1, PV-4 paths must exist on disk.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePv4AssetBody } from './gatekeeper-pv4-asset.mjs';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const consoleRoot = join(root, 'vantage-games/public/console');

if (process.env.INSTALL_VISUAL_ASSETS !== '1') {
  console.log('check-console-dist-pv4: skip (INSTALL_VISUAL_ASSETS not set)');
  process.exit(0);
}

if (!existsSync(consoleRoot)) {
  console.error('check-console-dist-pv4: missing', consoleRoot);
  process.exit(1);
}

let failed = false;
const relPaths = [
  { rel: 'city-nights/models/kenney/sedan.glb', kind: 'glb' as const },
  { rel: 'city-nights/models/kenney-city/index.json', kind: 'jsonIndex' as const },
  { rel: 'city-nights/models/kenney-roads/index.json', kind: 'jsonIndex' as const },
  { rel: 'city-nights/textures/ambientcg/building-facade.jpg', kind: 'jpeg' as const },
  { rel: 'city-nights/textures/ambientcg/deck-asphalt.jpg', kind: 'jpeg' as const },
  { rel: 'flight-nemulator/models/kenney-modular/index.json', kind: 'jsonIndex' as const }
];

for (const row of relPaths) {
  const abs = join(consoleRoot, row.rel);
  const okPath = existsSync(abs);
  if (!okPath) {
    console.log(`✗ ${row.rel} — file missing`);
    failed = true;
    continue;
  }
  const buf = readFileSync(abs);
  const verdict = validatePv4AssetBody(buf, row);
  console.log(`${verdict.ok ? '✓' : '✗'} ${row.rel}${verdict.ok ? '' : ` — ${verdict.reason}`}`);
  if (!verdict.ok) failed = true;
}

if (failed) process.exitCode = 1;
else console.log('check-console-dist-pv4: ok');