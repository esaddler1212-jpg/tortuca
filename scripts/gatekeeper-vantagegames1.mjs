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
import { pv4Assets, validatePv4AssetBody } from './gatekeeper-pv4-asset.mjs';

const BASE = (process.env.VANTAGEGAMES_URL || 'https://vantagegames1.netlify.app').replace(/\/$/, '');
const art = process.env.PLAYTEST_SHOTS || '/opt/cursor/artifacts';
mkdirSync(art, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
};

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
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) {
      check(`PV-4 ${row.name}`, false, `HTTP ${res.status}`);
      continue;
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    const verdict = validatePv4AssetBody(buf, row);
    check(`PV-4 ${row.name}`, verdict.ok, verdict.ok ? `${buf.length} bytes` : verdict.reason);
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