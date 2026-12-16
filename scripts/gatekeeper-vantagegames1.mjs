#!/usr/bin/env node
/**
 * Gatekeeper pass for vantagegames1 (post-merge deploy verify).
 * HTTP smoke + PV-4 asset probes + optional browser tap-start (CHROME_PATH).
 *
 *   npm run gatekeeper:vantagegames1
 *   PLAYTEST_SHOTS=/opt/cursor/artifacts npm run gatekeeper:vantagegames1
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = (process.env.VANTAGEGAMES_URL || 'https://vantagegames1.netlify.app').replace(/\/$/, '');
const art = process.env.PLAYTEST_SHOTS || '/opt/cursor/artifacts';
mkdirSync(art, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

/** CC0 / hero assets that should be 200 after INSTALL_VISUAL_ASSETS=true deploy */
const pv4Assets = [
  { name: 'CN Kenney car GLB', path: '/console/city-nights/models/kenney/car-sedan.glb' },
  { name: 'CN Kenney city pack index', path: '/console/city-nights/models/kenney-city/index.json' },
  { name: 'CN Kenney roads index', path: '/console/city-nights/models/kenney-roads/index.json' },
  { name: 'BW hero GLB', path: '/console/flight-nemulator/models/heroes/emerald-pilot.glb' },
  { name: 'BW default hero (Solar Apex) mesh', path: '/console/flight-nemulator/models/heroes/solar-apex.glb', minBytes: 6000 },
  { name: 'BW Kenney modular skyline', path: '/console/flight-nemulator/models/kenney-modular/index.json' },
  { name: 'CN deck asphalt PBR', path: '/console/city-nights/textures/ambientcg/deck-asphalt.jpg' },
  { name: 'CN building facade PBR', path: '/console/city-nights/textures/ambientcg/building-facade.jpg' }
];

console.log(`gatekeeper:vantagegames1 — ${BASE}\n`);

let rootRes;
try {
  rootRes = await fetch(BASE + '/', { redirect: 'manual' });
} catch (e) {
  check('GET /', false, String(e));
  rootRes = null;
}

if (rootRes) {
  const loc = rootRes.headers.get('location') || '';
  const redirectOk =
    rootRes.status === 302 &&
    (loc.includes('/console') || loc.endsWith('/console/'));
  const bodyOk =
    rootRes.status === 200 &&
    (await rootRes.text()).match(/Vantage|Console|Games|city-nights/i);
  check(
    'Launcher / → console',
    redirectOk || !!bodyOk,
    redirectOk ? `302 → ${loc}` : `HTTP ${rootRes.status}`
  );
}

for (const row of pv4Assets) {
  const url = `${BASE}${row.path}`;
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    const okStatus = (r) => {
      if (!r.ok) return false;
      const min = row.minBytes ?? 0;
      if (!min) return true;
      const len = Number(r.headers.get('content-length') ?? 0);
      return len >= min;
    };
    if (res.status === 405 || res.status === 404) {
      const res2 = await fetch(url, { redirect: 'follow' });
      check(`PV-4 ${row.name}`, okStatus(res2), `${res2.status} ${url}`);
    } else {
      check(`PV-4 ${row.name}`, okStatus(res), `${res.status}`);
    }
  } catch (e) {
    check(`PV-4 ${row.name}`, false, String(e));
  }
}

const smoke = spawnSync('node', ['scripts/smoke-vantagegames1.mjs'], {
  cwd: join(import.meta.dirname, '..'),
  env: { ...process.env, VANTAGEGAMES_URL: BASE },
  stdio: 'inherit'
});
check('HTTP smoke (smoke:vantagegames1)', smoke.status === 0);

let browserRan = false;
const chrome =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);

if (chrome || process.env.GATEKEEPER_SKIP_BROWSER === '1') {
  if (process.env.GATEKEEPER_SKIP_BROWSER === '1') {
    console.log('SKIP browser (GATEKEEPER_SKIP_BROWSER=1)');
  } else {
    const br = spawnSync(
      'node',
      ['scripts/smoke-vantagegames1-browser.mjs'],
      {
        cwd: join(import.meta.dirname, '..', 'drive-world'),
        env: { ...process.env, VANTAGEGAMES_URL: BASE, CHROME_PATH: chrome, PLAYTEST_SHOTS: art },
        stdio: 'inherit'
      }
    );
    browserRan = true;
    check('Browser couch smoke (portrait HUD)', br.status === 0);
  }
} else {
  console.log('SKIP browser — set CHROME_PATH for portrait tap-start QA');
}

const report = {
  url: BASE,
  at: new Date().toISOString(),
  pass: results.every(Boolean),
  checks: results.length,
  browserRan
};
const reportPath = join(art, 'gatekeeper-vantagegames1-report.json');
writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`\nWrote ${reportPath}`);

process.exit(report.pass ? 0 : 1);