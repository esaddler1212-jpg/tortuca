# City Nights — skills audit (Dec 2026)

Living audit for **agents and humans** after the repo-local skills shipped in PR #194. Use this instead of stale pass-by-pass notes in [`CITY_NIGHTS_AUDIT.md`](./CITY_NIGHTS_AUDIT.md).

## How to run an audit (every PR)

| Step | Skill / command |
|------|-----------------|
| 1. Route the task | [`.claude/skills/playcanvas-gamedev-router`](../.claude/skills/playcanvas-gamedev-router/SKILL.md) |
| 2. Juice / camera / post | [`.claude/skills/city-nights-gamefeel`](../.claude/skills/city-nights-gamefeel/SKILL.md) |
| 3. Bootstrap references | `npm run gamedev-skills:bootstrap` · `npm run gamefeel:bootstrap` |
| 4. City Nights package | `cd drive-world && npm run build && npm run test:wiring && npm run test:playtest && npm run test:tokyo` |
| 5. Alfred gate | `npm run test:os` (repo root) |
| 6. Completion gate | `npm run test:city-nights-complete` |
| 7. Couch evidence | [`.claude/skills/tortuca-playtest-report`](../.claude/skills/tortuca-playtest-report/SKILL.md) → `drive-world/research/findings/` |

**Nightshift** slices: [`.claude/skills/game-finish`](../.claude/skills/game-finish/SKILL.md) + [`GAME_FINISH_PROGRAM.md`](./GAME_FINISH_PROGRAM.md).  
**External repos:** [`.claude/skills/cherry-pick-os`](../.claude/skills/cherry-pick-os/SKILL.md) + MAYA Sentinel before install.

---

## Automated run (Pacific, 2026-12-26)

| Check | Result |
|-------|--------|
| `drive-world` `npm run build` | Pass |
| `npm run test:wiring` | Pass (Tokyo 8×8) |
| `npm run test:city-nights-complete` | Pass |
| `npm run test:upstream-tools` | Pass (skills paths wired) |
| `npm run test:os` | See [`/opt/cursor/artifacts/skills-audit-test-os.log`](/opt/cursor/artifacts/skills-audit-test-os.log) on agent run |
| Headless `test:smoke` | Requires free port **4173** (static server in `smoke-boot.mjs`) |

---

## Router map (PlayCanvas)

| Intent | Repo skill | Upstream (after bootstrap) | Primary code |
|--------|------------|----------------------------|--------------|
| Feels flat | `city-nights-gamefeel` | `disciplines/game-feel` | `camera-profiles.ts`, `wet-road-reflections.ts` |
| Camera follow | `playcanvas-gamedev-router` → feel | `disciplines/camera-systems` | `camera-profiles.ts` |
| GLB fleet | `playcanvas-gamedev-router` | `threejs-gltf-loading` | `vehicle-gltf.ts`, `vehicle-factory.ts` |
| Browser QA | `tortuca-playtest-report` | `web-game-playtest` | `scripts/playtest-browser.mjs` |
| One-day slice | `game-finish` | `prototype-fast` | `shared/game-finish-status.json` |
| CC0 visuals | Kiln / tier docs | `create-game-assets` | [`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) |
| Hero district (Vallejo) | Tier 0 procedural | `build-vallejo-estate-kit.ts` | findings `2026-12-26-hero-district-vallejo.md` |
| Full monorepo | `tortuca-regression-suite` | — | `npm run test:os` |

---

## Game feel inventory (`city-nights-gamefeel`)

| Technique | Status | Location | Notes |
|-----------|--------|----------|--------|
| Day–night cycle + HUD `timeOfDay` | **Shipped** | `day-night-cycle.ts`, `game-loop.ts` | Auto-advance ~12 min |
| Dusk window/sign emissives | **Shipped** | `night-emissive.ts`, `build-districts.ts` | `duskEmissiveBlend` |
| Wet road materials + SSR post | **Shipped** | `wet-road-ssr-effect.ts`, `wet-road-reflections.ts` | Off on Chromebook post stack |
| Speed motion blur (car shield) | **Shipped** | `driving-motion-blur-effect.ts` | Chase cam; off in photo mode |
| Chase cam bob vs mph | **Shipped** | `camera-profiles.ts` | |
| Nitro FOV pulse (d03) | **Shipped** | game-loop / camera | Slice signed in `game-finish-status.json` |
| Camera bump / shake (nitro, brake, curb) | **Shipped** | `camera-feel.ts`, `camera-profiles.ts` | Chase/low/cine/hood |
| Trauma tiers + hit-stop | **Open** | — | Use sparingly in driving |
| Feel accessibility toggles | **Shipped** | `game-settings.ts`, HUD Settings | shake / blur / nitro flash |
| `cnDebug` feel toggles | **Shipped** | `openworldjs/dev-commands.ts` | `feel1`, `shake0/1`, `blur0/1`, `flash0` |

---

## Program status (game-finish)

All **cn-d01 … cn-d10** and **bw-d01 … bw-d10** are **done** in [`shared/game-finish-status.json`](../shared/game-finish-status.json).  
**Season 2** work is polish and clarity (this audit), not day-table slices — track in findings + Paperclip, not new `cn-d11` without product sign-off.

---

## Visual tiers (couch read)

Follow [`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) Tier 0 → 5. With atmosphere shipped, default couch pass = **Tier 0** preset + **Tier 1** `--city-glb` if blocks read too bare.

---

## P0 — must stay green

| Item | Skill hook |
|------|------------|
| Boot + typecheck | `tortuca-smoke-check` · `build` = `tsc && vite` |
| CI playtest | `web-game-playtest` patterns · portrait LT tolerances in `playtest-browser.mjs` |
| No Iris regression | `tortuca-regression-suite` |

---

## P1 — highest player impact (Season 2)

| Item | Skill |
|------|--------|
| Camera bump/shake on nitro + hard brake | `city-nights-gamefeel` |
| Feel settings (blur/shake) | `city-nights-gamefeel` + upstream `game-feel` accessibility |
| Spline lane traffic + sidewalk crowd (if not on `main`) | `prototype-fast` slice + `test:playtest` |
| Modular facade / tier 4–5 installs | `VISUAL_UPGRADE_TIERS` + `create-game-assets` |
| `game-loop.ts` split | `playcanvas-gamedev-router` — one system per PR |

---

## P2 — robustness

| Item | Notes |
|------|--------|
| Vitest for pure modules | `bay-navigation`, save migration |
| Draw-call / Chromebook pass | `tortuca-perf-profile` |
| Doc drift | Status/playbook/audit point here |

---

## P3 — wishlist (unchanged tone)

Police pursuit depth, weather expansion, ghost MP — see legacy table in [`CITY_NIGHTS_AUDIT.md`](./CITY_NIGHTS_AUDIT.md#p3--content--feature-wishlist-vs-open-world-driving-peers).

---

## Rewritten entry docs

| Doc | Role |
|-----|------|
| [`DRIVE_WORLD_STATUS.md`](./DRIVE_WORLD_STATUS.md) | One-page shipped / open |
| [`CITY_NIGHTS_PLAYBOOK.md`](./CITY_NIGHTS_PLAYBOOK.md) | Owner + agent workflow |
| [`drive-world/CLAUDE.md`](../drive-world/CLAUDE.md) | Package entry for agents |