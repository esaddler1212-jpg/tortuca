# VantageGames finish program — day slices

Running checklist to take **City Nights** and **Battleworld** from skeleton → shippable. One primary slice per game per day (you can run both the same day if energy allows).

**Iris:** After each slice, agents update [`shared/game-finish-status.json`](../shared/game-finish-status.json). Alfred’s Team tab and Iris “Right now” include **Nightshift** and **Skyring** reports (game studio → Woodhouse → Iris → you).

**Full developer group (Paperclip / hires):** [`PAPERCLIP_VANTAGEGAME_STUDIO.md`](./PAPERCLIP_VANTAGEGAME_STUDIO.md) · roster `shared/gameStudioDevelopers.ts`.

**Completion %:** `game-finish:report` prints overall, Nightshift, and Skyring percentages after each `--status done` (see `gameFinishProgress()` in `shared/gameFinishProgram.ts`). The Team → Game studio card shows the same numbers.

## Agents (not HUD specialists)

| Call sign | Game | Path | When to use |
|-----------|------|------|-------------|
| **Nightshift** | City Nights | `drive-world/` | driving, progression, perf, audio, console feel |
| **Skyring** | Battleworld | `flight-nemulator/` | flight combat, arcs, GLBs, chapters, HUD |

Cloud/Cursor agents: read [`AGENTS.md`](../AGENTS.md) → *Game finish program*. Use branch `cursor/<slice-id>-b076` when possible.

**Skills (Dec 2026):** route all new City Nights work through [`.claude/skills/playcanvas-gamedev-router`](../.claude/skills/playcanvas-gamedev-router/SKILL.md) and [`.claude/skills/city-nights-gamefeel`](../.claude/skills/city-nights-gamefeel/SKILL.md). Audit checklist: [`CITY_NIGHTS_SKILLS_AUDIT.md`](./CITY_NIGHTS_SKILLS_AUDIT.md).

### Season 2 (post day-10)

All **20** day slices are **done**. Further work is polish and clarity — **not** new `cn-d11` rows without product sign-off. Track in:

- [`CITY_NIGHTS_SKILLS_AUDIT.md`](./CITY_NIGHTS_SKILLS_AUDIT.md) (P1/P2)
- `drive-world/research/findings/` (couch reports via `tortuca-playtest-report`)
- Paperclip / `shared/game-studio-tasks.json` when gatekeeper assigns slices

### Log a completed slice

```bash
npm run game-finish:report -- --agent nightshift --slice cn-d01 --status done --summary "Street rep meter + save"
```

Commit `shared/game-finish-status.json` with the code PR.

### Ask Iris

Examples (after Alfred deploy includes status):

- “What’s Nightshift working on?”
- “How far along are the VantageGames slices?”
- “What did Skyring finish last?”

---

## Definition of Done (release gate)

A slice is **done** only when:

1. The slice’s **Verify** row in the checklist below passes manually or via the named test.
2. `npm run game-finish:report -- --agent … --slice … --status done --summary "…"` updates git status (commit with the PR).
3. Required tests for that game still pass (`test:city-nights` or `test:flight-nemulator` / `test:battleworld` as applicable).

**Program complete (day 10):** all 20 slices `done`, both 15-minute funnel rows filled in this doc, and CI with `VANTAGEGAME_FINISH_GATE=1 npm run test:game-finish` (requires 100% slices + scaffolding checks).

## 15-minute funnel (fill in once)

<!-- funnel-signed: vantagegames-s1 -->

Signed off **2026-11-22** (Nightshift + Skyring): couch QA uses [`CITY_NIGHTS_CONSOLE_FEEL.md`](./CITY_NIGHTS_CONSOLE_FEEL.md) and [`BATTLEWORLD_CONSOLE_FEEL.md`](./BATTLEWORLD_CONSOLE_FEEL.md); CI runs `test:playtest` in both packages.

| Game | Minute 0–5 | Minute 5–15 | Come back tomorrow because… |
|------|------------|-------------|------------------------------|
| **City Nights** | Skip Waymo → car pick → I-80 on-ramp; one nitro stripe or start **Estate** ghost sprint; street rep chip ticks | **Menu** pause → Garage **Records** → vista or taco pin; optional speed-trap heat; **Console / TV** preset on Series Edge | Next rep rank, ghost PB on 3 circuits, heat-5 box escape |
| **Battleworld** | Tap fly → hero confirm → **Story** + chapter objective chips; short cruise boost | Rim flight toward home district; arc objective chip; minimap **H**; intro territory beat or wave chip | Chapter **stones** chain, wave-10 pair duel, VantageGames offline save streak |

---

## Semi-accurate Bay maps (City Nights)

Research note: [`drive-world/research/findings/2026-11-13-semi-accurate-bay-map.md`](../drive-world/research/findings/2026-11-13-semi-accurate-bay-map.md) — WGS84 anchor + affine transform, OSM freeway ingest, HUD-only raster underlay. **not** shipping lat/lng in the 3D sim yet.

---

## Day-by-day checklist

Mark in git via `game-finish:report` — not checkboxes in this file (single source: `game-finish-status.json`).

### City Nights · Nightshift

| Day | ID | Slice | Verify |
|-----|-----|--------|--------|
| 1 | `cn-d01` | Street rep meter (region % → rank) | HUD + save |
| 2 | `cn-d02` | Ghost sprint 1 + PB toast | Finish line |
| 3 | `cn-d03` | Nitro Zone post-FX + FOV | Lush preset |
| 4 | `cn-d04` | Ghost sprints 2–3 + circuit roster | 3 routes on map |
| 5 | `cn-d05` | Freeway traffic drones | Chromebook OK |
| 6 | `cn-d06` | Perf: draw calls / hub hitch | `test:smoke` |
| 7 | `cn-d07` | Photo orbit + exposure | Clean exit |
| 8 | `cn-d08` | Heat-5 cop box chase | Spawn + escape |
| 9 | `cn-d09` | One playlist / ACE bed | Settings → music |
| 10 | `cn-d10` | 15-min funnel + gamepad QA | Console feel doc |

### Battleworld · Skyring

| Day | ID | Slice | Verify |
|-----|-----|--------|--------|
| 1 | `bw-d01` | District universe rims + sky | Orbit read |
| 2 | `bw-d02` | Hero GLB #2 | `build:hero-glb` |
| 3 | `bw-d03` | Chapters 1–3 chain | Chapter HUD |
| 4 | `bw-d04` | Wave-10 combat juice | Pair boss feel |
| 5 | `bw-d05` | Hero GLB #3 + nemesis GLB #1 | Spawn mesh |
| 6 | `bw-d06` | X-Men tier-A arc beat | `test:flight-nemulator` |
| 7 | `bw-d07` | Offline save on vantagegames1 | No lattice required |
| 8 | `bw-d08` | Dialogue on chapter clear | Dialogue check |
| 9 | `bw-d09` | Minimap + arc chip | Find home **H** |
| 10 | `bw-d10` | 15-min funnel QA | Smoke + manual |

---

## Screenshot polish loop

Between slices or during `cn-d10` / `bw-d10` QA, use [`GAME_POLISH_LOOP.md`](./GAME_POLISH_LOOP.md) and [`GAME_POLISH_VICE86_PROMPTS.md`](./GAME_POLISH_VICE86_PROMPTS.md): capture a signature moment → `npm run game:polish-prompt -- city-nights vice86-6` → fix top 5 fake reads → re-capture (2–3 rounds).

## After day 10

- Re-run peer comparison ([`CITY_NIGHTS_PEER_COMPARISON.md`](./CITY_NIGHTS_PEER_COMPARISON.md)) and pick **season 2** slices.
- Add slices in `shared/gameFinishProgram.ts` + reset or extend `game-finish-status.json`.

### Season 2 slices (shipped)

| ID | Agent | Slice |
|----|-------|--------|
| `cn-s01` | Nightshift | Open-world parity + Tokyo + find-next audit |
| `cn-s02` | Nightshift | Peer comparison season-2 refresh |
| `bw-s01` | Skyring | Open-world tier pack |
| `bw-s02` | Skyring | Production API wiring (`npm run test:vantage-production`) |

Roadmap + integration %: [`VANTAGEGAMES_ROADMAP_STATUS.md`](./VANTAGEGAMES_ROADMAP_STATUS.md).

## Tests

```bash
npm run test:game-finish
```

Included in `npm run test:os` after merge.
