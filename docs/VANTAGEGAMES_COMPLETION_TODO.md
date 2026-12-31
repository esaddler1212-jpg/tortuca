# VantageGames — audit and cross-model work queue

**North star:** [`PRODUCT_VISION.md`](./PRODUCT_VISION.md) · **Inspiration:** [`VANTAGEGAMES_INSPIRATION.md`](./VANTAGEGAMES_INSPIRATION.md) · **Owner locks:** [`VANTAGEGAMES_OWNER_DECISIONS.md`](./VANTAGEGAMES_OWNER_DECISIONS.md)

**Production URL:** https://vantagegames1.netlify.app · **Launcher:** `/console/`

## Start here — any model

> Read `AGENTS.md`, this file, `vantage-games/console-studio/STATE.md` and `shared/game-studio-tasks.json`.
> Take **one** active ID with no existing owner working on it. Default: `gate-s4-ci`.
> Read its skill files as Markdown. Reproduce first, work only in the named area, run its checks,
> then report ID, revision, files, evidence, remaining risk and next ID. Don't deploy, merge or write to live services.

The [JSON board](../shared/game-studio-tasks.json) owns status and feeds Iris. This page gives the steps and acceptance criteria.
Use the repo root; no specific AI client, plugin, external clone or previous chat required.

```bash
node -e 'for (const t of require("./shared/game-studio-tasks.json").tasks) if (t.status === "active") console.log(t.id, t.assignee, t.title, "→", t.verify)'
```

- Check current `main`, open PRs and board notes before editing. This audit targets **merged main**, not an older feature branch. Don't recreate missing features on a stale checkout.
- `active` = current task per role, `pending` = next, `blocked` = do not start, `done` = verified. Check for an existing claim; record your branch in the task note before starting. Work in parallel only on disjoint files.
- Read [vantage-console-studio](../.claude/skills/vantage-console-studio/SKILL.md) plus `.claude/skills/<skill>/SKILL.md` for each skill named below. For checkouts predating the game skills, read the audited copies: [PlayCanvas router](https://github.com/esaddler1212-jpg/tortuca/blob/60b8eab2b65ea8329a788827711984300782a427/.claude/skills/playcanvas-gamedev-router/SKILL.md) for both games, [City Nights game feel](https://github.com/esaddler1212-jpg/tortuca/blob/60b8eab2b65ea8329a788827711984300782a427/.claude/skills/city-nights-gamefeel/SKILL.md) for driving feedback. If a tool or device is missing, report the gap rather than claiming a pass.
- **P0** blocks release confidence; **P1** fixes gameplay or verification; **P2** follows baseline evidence. Use PlayCanvas, local saves and CC0/first-party assets. Preserve Iris auth, privacy and cost limits.

## Audit — 2026-12-27 Pacific

Baseline: [main at 60b8eab](https://github.com/esaddler1212-jpg/tortuca/commit/60b8eab2b65ea8329a788827711984300782a427). The public deployment was checked separately; its commit was not inferred from HTTP success.

| Evidence | What it establishes |
|---|---|
| [Finish records](../shared/game-finish-status.json): 20 day + 4 season slices done; `vantage:console-analyze` 22/22 | Program and inventory complete. Neither measures play quality. No new day IDs. |
| `test:os`, both game completion gates and local headless playtests (City Nights driving, Tokyo round trip and Battleworld flight) passed | Build, wiring and sampled behavior. The driving test doesn't exercise all feel settings. |
| [Day/night](https://github.com/esaddler1212-jpg/tortuca/pull/190), [camera feedback](https://github.com/esaddler1212-jpg/tortuca/pull/196), [Vallejo estate](https://github.com/esaddler1212-jpg/tortuca/pull/197) merged | Don't rebuild sliders, wet roads, dusk lights or the estate. `landmark-sprints.ts` already emits PB and rival toasts; five playlist files exist. |
| Battleworld completion gate | Six chapters, 11 hero and five villain GLBs present. File existence doesn't show which mesh rendered or whether a restart restored play. |
| Public launcher and both automated portrait checks passed; **4 of 8 visual probes returned HTML** | `gatekeeper:vantagegames1` passed despite the wrong payloads. PV-4 is **not verified**. |

### P0 — start in parallel

| ID · role · skill | Scope and reproduction | Done when |
|---|---|---|
| `gate-s4-ci` · Gatekeeper · `tortuca-gate-check` | `scripts/gatekeeper-vantagegames1.mjs` accepts 200s. GET the paths below; use `sedan.glb` as in `drive-world/src/vehicle-gltf.ts`. | Local fixture tests reject 200 HTML, empty lists and truncated meshes. Valid GLB header/length, nonempty JSON `files` and JPEG pass. Preserve Solar Apex's size floor. Run `npm run test:vantage-production`; report live failures honestly. |
| `kiln-s3-cc0` · Kiln · `tortuca-perf-profile` | Trace `tools/gamedev-resources/{netlify-visual-assets,install-free-packs}.sh` → `games-hub/scripts/build-all.mjs` → console output. Installer errors can be warnings; confirm where files disappear. | Check built city/road indexes and load one mesh from each plus the facade texture. Compare Vallejo dusk with fallback on Balanced. Record asset source, build and screenshots; no binary dumps. Recheck public URLs only after an approved deploy. |
| `cn-flash` · Nightshift · `city-nights-gamefeel` | `drive-world/src/nitro-zone-feel.ts`: call `applyNitroZoneFeel` with boost on, off, then flash 0 on the same canvas. Balanced and Console retained `brightness(1.05) contrast(1.04) saturate(1.1)` in the module probe. | Test release, switching presets, zero flash mid-boost and photo entry. Clear only the boost effect; preserve normal FOV recovery and weather. Run CN checks below. |

**Payload reproduction:** GET these paths relative to `/console/city-nights/` and compare bytes with that directory's index page. All four returned the identical 6,065-byte shell, not the requested assets:

- `models/kenney/car-sedan.glb` — stale probe; real `models/kenney/sedan.glb` returned a valid 172,236-byte GLB.
- `models/kenney-city/index.json` and `models/kenney-roads/index.json` — `build-kenney-props.ts` catches parse errors and skips placement.
- `textures/ambientcg/building-facade.jpg` — `building-pbr.ts` uses the material fallback. The asphalt JPEG **did** have a JPEG signature.

```bash
# Read-only spot check. A matching shell proves fallback; different bytes still need format checks.
base=https://vantagegames1.netlify.app/console/city-nights/
for asset in models/kenney/car-sedan.glb models/kenney-city/index.json models/kenney-roads/index.json textures/ambientcg/building-facade.jpg; do
  curl -fsSL -o /dev/null -w "$asset %{http_code} %{content_type} %{size_download} bytes\n" "$base$asset"
done
```

### P1 and P2 — follow the board

| ID · role · skill | Scope → acceptance |
|---|---|
| `cn-brake` · Nightshift · `city-nights-gamefeel` | After `cn-flash`, check `game-input.ts`, `game-bridge.ts`, `camera-feel.ts` and `game-loop.ts`. For 55 → 28 mph with thresholds 42/14, `pollDriveInput()` + `detectHardBrakeBump()` gave **LT −1: false, neutral 0: true**. Test forward braking, ordinary coast, reverse, cooldown and shake off, including touch. Run CN. |
| `gate-input` · Gatekeeper · `tortuca-smoke-check` | After `gate-s4-ci`, coordinate with the [research PR](https://github.com/esaddler1212-jpg/tortuca/pull/198) which also edits `drive-world/scripts/playtest-browser.mjs`. Movement alone can pass LT; a banner click can mask a failed resume. Use signed motion or braking state and independent Menu/B/banner assertions. Both orientations pass; disabling each input in a test double fails its own assertion. |
| `bw-resume` · Skyring · `tortuca-smoke-check` | `flight-nemulator/src/{battleworld-autosave,game-loop}.ts` and `scripts/playtest-battleworld.mjs`: save after defeating a foe, reload offline, compare hero, role, wave, position and save hint. A different hero/role must not inherit that save. Run BW. |
| `lat-s3-wire` · Lattice · `tortuca-regression-suite` | Trace `vantage-games/scripts/bundle-console.mjs` → `games-hub/scripts/build-all.mjs`. Verify `/console/` opens both games and returns to the library with Alfred unavailable. Record build flags and network evidence; `npm run test:vantage-production` alone is static. |
| `wh-audit-01` · Woodhouse · `vantage-console-studio` | Recheck the PR map below, assign each delta once in `STATE.md` and record the next safe branch. Don't change another agent's PR or post to Paperclip without authorization. Run `npm run test:game-studio-tasks`. |
| `mix-cn-p2-music` · Mixdown · `tortuca-playtest-report` | Check `drive-world/public/music/playlist.json` and `src/game-music.ts`. Run `npm run test:playlist-ace`; record playback, mute after reload, missing-track fallback and speech/SFX balance in `CITY_NIGHTS_CONSOLE_FEEL.md`. |
| `bw-audit-glb` · Skyring · `tortuca-perf-profile` | After `bw-resume`, compare `flight-nemulator/public/models/CREDITS.md` with all 16 bundled IDs. Record visible mesh vs fallback and source for each; run BW. A new cape is optional. |
| `cn-density` · Nightshift · `tortuca-perf-profile` | **Blocked** until lane/crowd decisions and a frame baseline. In `drive-world/src/hub-street-traffic.ts` and `vice86-density.ts`, test deterministic Vallejo vs SF budgets bounded by usable path length and device cap. Compare Chromebook/Balanced/Lush before and after. No live geodata, new engine or Iris policy changes. |

### Open PR map at audit time

- [Facades #187](https://github.com/esaddler1212-jpg/tortuca/pull/187) also contains suspension, lighting, paint and Battleworld edits. `git merge-tree` against the baseline found conflicts in `drive-world/src/build-districts.ts` and `drive-world/src/main.ts`. Review both games before integration.
- [Lanes #188](https://github.com/esaddler1212-jpg/tortuca/pull/188) **contains the facade head** `b5fb8bd` and inherits both conflicts. Decide facade scope first, then review only traffic delta `3577cc9`. Don't apply the parent changes twice.
- [Sidewalks #189](https://github.com/esaddler1212-jpg/tortuca/pull/189) merged cleanly in simulation against the baseline, not necessarily against lanes. Retest `build-world.ts`, `game-loop.ts`, near misses and both spawn budgets together.
- [OpenGeoWorld #198](https://github.com/esaddler1212-jpg/tortuca/pull/198) also merged cleanly in simulation. It's research plus a portrait test change, **not** a population system. Keep any future density constants in game code.

## Human release gate

`gate-family` · Gatekeeper + human · `tortuca-playtest-report`. Blocked on verified release assets and a device session. Record build, device, orientation, preset, path, minute of first blocker, delight and next task in `drive-world/research/findings/YYYY-MM-DD-couch-<topic>.md`. No personal data.

1. Follow [phone first 10](./PHONE_FIRST_10.md): starter → Vallejo taco + landmark → Bay unlock → I-80 boost. Record whether a garage boost used up the one-time freeway toast. Capture the road, HUD and FOV punch.
2. Battleworld: boost toward Reach Hand, capture the silhouette, clear a territory, check the wave cue and restart. Follow [locked frames](./COUCH_QA_WOW_SHOTS.md). Check Deck/iPad controls separately.
3. For each game, note whether the player can go ~20 minutes without help and wants to return. A ten-minute smoke, portrait capture or green CI is **not** that sign-off.

Per owner decision 12, keep Alfred and Trustfund out until PV-4 is verified. `bw-s3-room` stays blocked: `smoke:room-goal` changes a live tally and requires explicit approval for the target. `cn-s4-trust-code` stays spec-only. No multiplayer, new title, paid art, engine swap or deploy as part of this queue.

## Verify and hand off

From the root with Node 22 and Chrome (`CHROME_PATH` if needed), install once with `npm ci` and `bash scripts/ci-nested-install.sh`. Both local smoke scripts bind **4173**: run serially with that port free.

```bash
# CN
npm run test:city-nights-complete
npm --prefix drive-world run build && npm --prefix drive-world run test:city-nights
PLAYTEST_PORTRAIT=1 npm --prefix drive-world run test:playtest
# BW
npm run test:battleworld-complete
npm run test:flight-nemulator
npm --prefix flight-nemulator run test:smoke
# Every PR (tortuca-regression-suite)
npm run test:guardrails && npm run test:thin
npm run test:game-studio-tasks && npm run test:os
```

Use `npm run game-studio:task -- --id <id> --status <status> --note "<branch or evidence; next step>"`. Preserve prior evidence. Don't use `--assignee` to claim work: it marks the previous task done. When closing or blocking an ID, activate the next eligible pending ID for that role in the same change. Update [STATE](../vantage-games/console-studio/STATE.md) and rerun the board check. Use `game-finish:report` only for an actual approved program slice.

## Release checklist

- [x] PV-1: [vision](./PRODUCT_VISION.md), [owner decisions](./VANTAGEGAMES_OWNER_DECISIONS.md), [controls](../vantage-games/console-studio/controls.json) and [deployment guide](./VANTAGE_GAMES_DEPLOY.md).
- [ ] PV-2: phone Chapter 1, Bay unlock, freeway nitro and readable HUD (`gate-family`).
- [ ] PV-3: globe, charter pick, Reach Hand swoop and visible offline restore (`bw-resume`, `gate-family`).
- [ ] PV-4: [approved release build](./GATEKEEPER_VANTAGEGAMES1.md), verified assets and real road/hero frames (`gate-s4-ci`, `kiln-s3-cc0`, `gate-family`).
- [ ] Human sign-off: replay interest, one memorable moment per game, convincing visuals and unassisted play. Optional swing, cape upgrade and signed-in sync are not blockers.