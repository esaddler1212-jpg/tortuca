#!/usr/bin/env npx tsx
/**
 * Maps Tortuca VantageGames tree onto console-skill's eleven roles; writes analysis + questions.
 */
import fs from 'node:fs';
import path from 'node:path';

const repo = path.resolve(import.meta.dirname, '..');
const studio = path.join(repo, 'vantage-games', 'console-studio');
const outAnalysis = path.join(studio, 'analysis-latest.md');
const outQuestions = path.join(repo, 'docs', 'VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md');

type Role = {
  id: string;
  label: string;
  paths: string[];
  checks: { label: string; ok: boolean; note?: string }[];
};

function exists(rel: string): boolean {
  return fs.existsSync(path.join(repo, rel));
}

function readSnippet(rel: string, max = 4000): string | null {
  const p = path.join(repo, rel);
  if (!fs.existsSync(p)) return null;
  const s = fs.readFileSync(p, 'utf8');
  return s.length > max ? `${s.slice(0, max)}\n…` : s;
}

function buildRoles(): Role[] {
  const flightInput = exists('flight-nemulator/src/game-input.ts');
  const globe = exists('flight-nemulator/src/globe-coords.ts');
  const cinematic = exists('flight-nemulator/src/flight-cinematic-camera.ts');
  const cnPlaytest = exists('drive-world/scripts/playtest-browser.mjs');
  const bwPlaytest = exists('flight-nemulator/scripts/playtest-battleworld.mjs');
  const visualDeploy = exists('docs/BROWSER_VISUAL_DEPLOY.md');
  const productVision = exists('docs/PRODUCT_VISION.md');

  return [
    {
      id: 'reverse',
      label: 'Systems architect (console-reverse)',
      paths: ['drive-world/src/', 'flight-nemulator/src/', 'docs/PRODUCT_VISION.md'],
      checks: [
        { label: 'Product vision doc', ok: productVision },
        { label: 'BW globe module', ok: globe },
        { label: 'BW cinematic camera', ok: cinematic }
      ]
    },
    {
      id: 'backend',
      label: 'Build / runtime (console-backend)',
      paths: ['games-hub/scripts/build-all.mjs', 'vantage-games/scripts/bundle-console.mjs'],
      checks: [
        { label: 'games-hub build:all', ok: exists('games-hub/scripts/build-all.mjs') },
        { label: 'vantage bundle-console', ok: exists('vantage-games/scripts/bundle-console.mjs') },
        {
          label: 'BW offline bundle env in bundle script',
          ok: readSnippet('vantage-games/scripts/bundle-console.mjs')?.includes(
            'VITE_BATTLEWORLD_OFFLINE_BUNDLE'
          ) ?? false
        }
      ]
    },
    {
      id: 'graphics',
      label: 'Visuals (console-graphics)',
      paths: ['docs/VISUAL_UPGRADE_TIERS.md', 'flight-nemulator/src/build-reach-hand-monument.ts'],
      checks: [
        { label: 'Visual deploy doc', ok: visualDeploy },
        { label: 'Reach Hand monument spike', ok: exists('flight-nemulator/src/build-reach-hand-monument.ts') }
      ]
    },
    {
      id: 'sound',
      label: 'Audio (console-sound)',
      paths: ['drive-world/src/'],
      checks: [{ label: 'Dedicated BGM pipeline doc', ok: exists('docs/CITY_NIGHTS_AUDIT.md'), note: 'SFX only today' }]
    },
    {
      id: 'controller',
      label: 'Controller + touch (console-controller)',
      paths: ['games-hub/src/main.ts', 'flight-nemulator/src/game-input.ts', 'drive-world/src/game-input.ts'],
      checks: [
        { label: 'Console shell gamepad', ok: readSnippet('games-hub/src/main.ts')?.includes('getGamepads') ?? false },
        { label: 'BW flight input module', ok: flightInput },
        { label: 'console-studio controls.json', ok: exists('vantage-games/console-studio/controls.json') }
      ]
    },
    {
      id: 'physics',
      label: 'Feel tuning (console-physics)',
      paths: ['flight-nemulator/src/hero-flight.ts', 'drive-world/src/'],
      checks: [
        {
          label: 'BW throttle starts idle (grep game-input / bridge)',
          ok:
            readSnippet('flight-nemulator/src/game-input.ts')?.includes('throttle') &&
            exists('flight-nemulator/src/game-bridge.ts')
        }
      ]
    },
    {
      id: 'levels',
      label: 'World / levels (console-levels)',
      paths: ['drive-world/src/build-world.ts', 'flight-nemulator/src/build-city.ts'],
      checks: [
        { label: 'CN world builder', ok: exists('drive-world/src/build-world.ts') },
        { label: 'BW city builder', ok: exists('flight-nemulator/src/build-city.ts') }
      ]
    },
    {
      id: 'mod',
      label: 'Flags / slices (console-mod)',
      paths: ['shared/game-finish-status.json', 'docs/GAME_FINISH_PROGRAM.md'],
      checks: [{ label: 'Game finish program', ok: exists('docs/GAME_FINISH_PROGRAM.md') }]
    },
    {
      id: 'saves',
      label: 'Saves (console-saves)',
      paths: ['flight-nemulator/src/battleworld-autosave.ts'],
      checks: [
        {
          label: 'BW autosave module',
          ok: exists('flight-nemulator/src/battleworld-autosave.ts') || exists('flight-nemulator/src/autosave.ts')
        }
      ]
    },
    {
      id: 'anywhere',
      label: 'Deploy / couch (console-anywhere)',
      paths: ['vantage-games/netlify.toml', 'docs/VANTAGE_GAMES_DEPLOY.md', 'docs/COUCH_SMOKE_VANTAGEGAMES1.md'],
      checks: [
        { label: 'Vantage deploy doc', ok: exists('docs/VANTAGE_GAMES_DEPLOY.md') },
        { label: 'Couch smoke doc', ok: exists('docs/COUCH_SMOKE_VANTAGEGAMES1.md') }
      ]
    },
    {
      id: 'tester',
      label: 'Playtest (console-tester)',
      paths: ['drive-world/scripts/', 'flight-nemulator/scripts/', 'scripts/check-flight-nemulator.mts'],
      checks: [
        { label: 'CN playtest script', ok: cnPlaytest },
        { label: 'BW playtest script', ok: bwPlaytest },
        { label: 'Root flight-nemulator gate', ok: exists('scripts/check-flight-nemulator.mts') }
      ]
    }
  ];
}

function scoreRole(r: Role): { pass: number; total: number } {
  const total = r.checks.length;
  const pass = r.checks.filter((c) => c.ok).length;
  return { pass, total };
}

function generatedQuestions(roles: Role[]): string[] {
  const q: string[] = [];
  const ctrl = roles.find((r) => r.id === 'controller');
  if (!ctrl?.checks.find((c) => c.label.includes('controls.json'))?.ok) {
    q.push('Should phone touch zones mirror DualShock layout (console-controller) or stay per-game HUD?');
  }
  const gfx = roles.find((r) => r.id === 'graphics');
  if (gfx && scoreRole(gfx).pass < gfx.checks.length) {
    q.push('Graphics: priority order for CC0 packs — CN streets, BW hero/cloak, or landmark hand GLB?');
  }
  q.push(
    'Play anywhere: is **phone landscape only** the ship target, or also Steam Deck / iPad portrait off?'
  );
  q.push(
    'Tester loop: should every deploy run **burst screenshots** (PLAYTEST_BURST) as a release gate?'
  );
  q.push(
    'Saves: keep **device-local only** on vantagegames1, or add optional Alfred lattice sync?'
  );
  q.push(
    'Wow moments (PRODUCT_VISION): pick one locked QA shot per game for console-tester acceptance?'
  );
  q.push(
    'Globe: one stylized Battleworld planet vs Earth-like — does console-levels treat districts as “levels”?'
  );
  q.push(
    'Console shell: merge **games-hub** and **vantage-games** launchers into one STATE-driven flow?'
  );
  q.push(
    'Physics: Spider-Man **lock-on** vs open soar — which drives camera + input schema in controls.json?'
  );
  q.push(
    'Sound: ship with **muted BGM** until CC0 tracks land, or block deploy on missing audio tier?'
  );
  q.push(
    'Mod layer: env-only (`VITE_*`) vs in-game **cheat/mod menu** for family tuning?'
  );
  return q;
}

function renderAnalysis(roles: Role[]): string {
  const lines: string[] = [
    '# VantageGames ↔ console-skill analysis',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    'Framework: [console-skill](https://github.com/Jakeschincariol/console-skill) (eleven specialists + shared STATE).',
    'This report maps **browser PlayCanvas** stacks — not PS2Recomp.',
    '',
    '## Role inventory',
    ''
  ];
  for (const r of roles) {
    const { pass, total } = scoreRole(r);
    lines.push(`### ${r.label}`);
    lines.push('');
    lines.push(`Score: **${pass}/${total}** checks passing`);
    lines.push('');
    lines.push('Paths:');
    for (const p of r.paths) lines.push(`- \`${p}\``);
    lines.push('');
    lines.push('| Check | Status | Note |');
    lines.push('| --- | --- | --- |');
    for (const c of r.checks) {
      lines.push(`| ${c.label} | ${c.ok ? 'ok' : 'gap'} | ${c.note ?? ''} |`);
    }
    lines.push('');
  }
  const totals = roles.reduce((a, r) => a + scoreRole(r).pass, 0);
  const max = roles.reduce((a, r) => a + scoreRole(r).total, 0);
  lines.push(`## Aggregate: ${totals}/${max} checks`);
  lines.push('');
  lines.push('Next: answer questions in `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`, then update `console-studio/design.md`.');
  return lines.join('\n');
}

function renderQuestionsDoc(roles: Role[], generated: string[]): string {
  return [
    '# VantageGames — questions after console-skill analysis',
    '',
    'Answer these to **rewrite** how vantagegames1 works (launcher, build, agent roles).',
    'North star: [`PRODUCT_VISION.md`](./PRODUCT_VISION.md).',
    '',
    '## Generated',
    '',
    `_Last run: ${new Date().toISOString()}_`,
    '',
    ...generated.map((x, i) => `${i + 1}. ${x}`),
    '',
    '## Framework (fixed — confirm alignment)',
    '',
    '11. Do we treat **games-hub** as `console-anywhere` packaging and **vantage-games** as the family-facing distro only?',
    '12. Should agents always read/write `vantage-games/console-studio/STATE.md` at session start (console-reverse pattern)?',
    '13. Are **Trustfund** and Alfred APIs out of scope until PV-4 is green on production?',
    '14. Who owns **controls.json** — one couch preset for both games or per-game overrides?',
    '15. For the reference **stone hand** look: accept procedural spike until Kiln GLB, or gate BW on art?',
    '',
    '## Role gaps (from latest analyze)',
    '',
    ...roles
      .flatMap((r) =>
        r.checks
          .filter((c) => !c.ok)
          .map((c) => `- **${r.id}**: ${c.label}${c.note ? ` (${c.note})` : ''}`)
      )
      .slice(0, 12),
    '',
    'Re-run: `npm run vantage:console-analyze`'
  ].join('\n');
}

function main(): void {
  fs.mkdirSync(studio, { recursive: true });
  const roles = buildRoles();
  const analysis = renderAnalysis(roles);
  fs.writeFileSync(outAnalysis, analysis);
  const generated = generatedQuestions(roles);
  fs.writeFileSync(outQuestions, renderQuestionsDoc(roles, generated));
  console.log(`wrote ${path.relative(repo, outAnalysis)}`);
  console.log(`wrote ${path.relative(repo, outQuestions)}`);
  const { pass, total } = roles.reduce(
    (acc, r) => {
      const s = scoreRole(r);
      return { pass: acc.pass + s.pass, total: acc.total + s.total };
    },
    { pass: 0, total: 0 }
  );
  console.log(`checks: ${pass}/${total}`);
}

main();