---
name: playcanvas-gamedev-router
description: Routes VantageGames / Tortuca game tasks to repo skills and awesome-gamedev-agent-skills (PlayCanvas). Use when starting a game feature, polish pass, or unsure which gamedev skill fits.
---

# PlayCanvas game-dev router (Tortuca)

**Target engine:** PlayCanvas WebGL in `drive-world/` (City Nights) and `flight-nemulator/` (Skyring). Upstream **awesome-gamedev** has no PlayCanvas skill — use **three.js / web** skills as API references only.

## Bootstrap upstream skills (local, gitignored)

```bash
npm run gamedev-skills:bootstrap
```

Read skills under `tools/awesome-gamedev-agent-skills/upstream/skills/` and `router/SKILL.md`.

## Tortuca detection

| Evidence | Game / skill path |
|----------|-------------------|
| `drive-world/` + PlayCanvas | City Nights — `city-nights-gamefeel`, `game-finish` (nightshift), `tortuca-playtest-report` |
| `flight-nemulator/` | Skyring — `game-finish` (skyring), flight docs |
| `netlify/functions/ask.ts`, `_iris.ts` | `iris-guardrails`, `iris-netlify-functions` |
| New `/api/*` | `iris-netlify-functions` + Netlify plugin `netlify-functions` |
| External repo clone | `cherry-pick-os` + MAYA Sentinel |

## Map upstream intent → Tortuca

| User / task | Upstream skill (read after bootstrap) | Tortuca action |
|-------------|----------------------------------------|----------------|
| Feels flat, not punchy | `disciplines/game-feel` | `city-nights-gamefeel` + implement in PlayCanvas |
| Camera follow / shake | `disciplines/camera-systems` | `camera-profiles.ts` |
| GLB heroes / vehicles | `web-engines/threejs-gltf-loading` | `vehicle-gltf.ts`, `vehicle-factory.ts` |
| Browser playtest / smoke | `web-engines/web-game-playtest` | `drive-world/scripts/playtest-browser.mjs`, `tortuca-smoke-check` |
| One-day slice | `workflows/prototype-fast` | `game-finish`, `docs/GAME_FINISH_PROGRAM.md` |
| CC0 art brief | `disciplines/create-game-assets` | `gamedev-resources/`, Kiln / `VISUAL_UPGRADE_TIERS.md` |
| Full gate | — | `npm run test:os`, `tortuca-regression-suite` |

## PlayCanvas translation rule

When upstream shows Godot/Unity/three.js APIs, reimplement with PlayCanvas types (`Entity`, `StandardMaterial`, `PostEffect`, scripts on `app.root`). Port **behavior**, not files.

## Install all upstream skills on a dev machine (optional)

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -a cursor
```

Repo-local `.claude/skills/` stays canonical for IRIS + Netlify; do not commit the full upstream tree.