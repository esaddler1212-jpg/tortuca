# Agent guardrails (IRIS / Tortuca)

This repo runs **Iris** (voice chief of staff), **eleven module specialists** (`consult_specialist`), and **Scout / Business Researcher** on Netlify Functions. Treat these rules as non-negotiable when changing AI behavior or adding tools.

## Runtime policy (enforced in code)

| Area | Rule | Where |
|------|------|--------|
| Auth | `/api/ask` and `/api/business-research` require a valid Google session | `netlify/functions/ask.ts`, `business-research.ts` |
| Cost caps | Ask turns per account per day; research runs per day | `shared/agentGuardrails.ts` |
| Context size | Truncate ask history, Iris “Right now”, research context | `normalizeAskTurns`, `clampIrisContext` |
| Memory | `safeFact()` blocks credentials and long digit sequences; max fact count | `shared/agentGuardrails.ts`, `ask.ts` |
| Delegates | Duplicate / overlapping specialist work blocked | `shared/irisTeamActivity.ts` |
| Scout | Min query length + daily research limit before `runBusinessResearch` | `_irisSpecialists.ts` |
| Refusal | Model `stop_reason === "refusal"` → safe spoken decline | `_iris.ts`, `_businessResearch.ts` |
| Privacy | No student names in Iris context (Family Purpose); inbox subjects only | ask context builders, persona |
| Secrets | API keys only in Netlify env; run `npm run scan:secrets` before release (install [gitleaks](https://github.com/gitleaks/gitleaks) for a real scan; otherwise the script skips with a message) | `.gitleaks.toml`, `scripts/scan-secrets.mts` |

**Single source of truth for numeric limits:** `shared/agentGuardrails.ts`. Do not duplicate caps in handlers without importing from there.

## Adding a new agent capability

1. **Prefer server tools** with strict JSON schemas (`strict: true`, `additionalProperties: false`).
2. **Validate all tool inputs** in TypeScript before side effects (network, blobs, drafts, email).
3. **Add rate or daily limits** if the tool calls an external API or runs a sub-agent loop.
4. **Log usage** via `_irisUsage` / research usage stores where applicable.
5. **Extend** `scripts/check-agent-guardrails.mts` and run `npm run test:os`.

## External code reviews (e.g. DeepSeek)

- Hand off **Iris** server and policy context with `docs/DEEPSEEK_IRIS_CODE_REVIEW.md` (paths, constraints, copy-paste review prompt). Do not paste secrets or `.env` values into external chats.

## Fleet + goals (E’s devices)

Full map: [`docs/IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`](docs/IRIS_FLEET_AND_GOALS_OPTIMIZATION.md) — hardware roles (iPhone, iPads, Chromebooks, Mac mini, iMac), Iris specialist discipline, Revenue OS rhythm, VPS sequencing.

## VantageGames handoff (any model)

For City Nights, Battleworld or console QA, start with the [audit and task instructions](docs/VANTAGEGAMES_COMPLETION_TODO.md), [live task IDs](shared/game-studio-tasks.json) and [studio state](vantage-games/console-studio/STATE.md). Read the named `.claude/skills/<skill>/SKILL.md` files directly. Work one active ID at a time; legacy finish slices are complete. Update the board and run `npm run test:game-studio-tasks` before handoff.

## Cursor skills (repo-local)

| Skill | Use when |
|-------|----------|
| `.claude/skills/iris-guardrails` | Changing ask, memory, delegates, Scout limits |
| `.claude/skills/revenue-os` | Shopify, Revenue OS, Hub Money |
| `.claude/skills/iris-netlify-functions` | New `/api/*` or scheduled functions |
| `.claude/skills/gods-eye-view` | God's Eye globe on fleet hardware |
| `.claude/skills/city-nights-gamefeel` | City Nights juice / camera / motion blur (deepnight + PlayCanvas) |
| `.claude/skills/playcanvas-gamedev-router` | Route game tasks to Tortuca + `awesome-gamedev-agent-skills` |
| `.claude/skills/gamedev-skills-upstream` | `npm run gamedev-skills:bootstrap` — read upstream SKILL.md files |

More: [`docs/CURSOR_SKILLS_RECOMMENDATIONS.md`](docs/CURSOR_SKILLS_RECOMMENDATIONS.md) · audit: [`docs/OS_FULL_AUDIT_2026-12.md`](docs/OS_FULL_AUDIT_2026-12.md).

## Cursor / Cloud agents working on this repo

- **City Nights browser research:** [`docs/CITY_NIGHTS_CRAFT_ANYTHING.md`](docs/CITY_NIGHTS_CRAFT_ANYTHING.md). **Summer Engine templates** (Godot reference for ghosts/roads/rally): [`docs/SUMMER_ENGINE_TEMPLATES.md`](docs/SUMMER_ENGINE_TEMPLATES.md) · `npm run summer-engine:bootstrap` — port ideas to PlayCanvas only ([`tools/summer-engine-templates/CHERRY_PICK.md`](tools/summer-engine-templates/CHERRY_PICK.md)). Install `bash tools/craft-anything/install.sh --cursor`, use MCP toolset `craft-anything` (enable `browser` / `javascript`). Write outcomes to `drive-world/research/findings/*.md` — do not commit Craft `capture/` blobs.
- Minimize scope; match existing patterns in `netlify/functions/` and `shared/`.
- Never commit `.env`, tokens, or real student/parent PII in fixtures.
- Do not weaken `safeFact`, duplicate-delegate checks, or session gates without explicit product approval.
- Do not embed third-party agent marketplaces (Voicebox, n8n flows, etc.) into the PWA unless requested — optional docs/links only.
- Before opening a PR: `npm run test:os` (build, time, iris, research, HUD audit, cross-device audit, guardrails, flight-nemulator, gamedev-resources catalog).
- **Cherry-pick / clone hygiene:** before `npm ci`, Docker, or MCP on unfamiliar GitHub repos, zip the tree and run **[MAYA Sentinel](https://github.com/MAYA-Platform/MAYA-Sentinel)** locally (`tools/maya-sentinel/README.md`, `ai-surface` for agents). Sentinel does not run in Netlify; it complements `npm run scan:secrets` on *this* repo.
- **PlayCanvas asset index:** `gamedev-resources/` (Kavex, [public-apis](https://github.com/public-apis/public-apis), [game-engines](https://github.com/collections/game-engines), [Blockbench](https://github.com/JannisX11/blockbench)) — [`docs/GAMEDEV_RESOURCES.md`](docs/GAMEDEV_RESOURCES.md). **Visual ROI (Tier 0–5):** [`docs/VISUAL_UPGRADE_TIERS.md`](docs/VISUAL_UPGRADE_TIERS.md). Optional CC0 installs: `bash tools/gamedev-resources/install-free-packs.sh`.
- **Creative workshops:** Plan → Workshops tab; catalog `workshops/tortuca-creative.json`, Open Generative AI clone `tools/open-generative-ai/` — [`docs/CREATIVE_WORKSHOPS.md`](docs/CREATIVE_WORKSHOPS.md). MuAPI keys stay in the workshop app only (never Netlify env or Iris memory).
- **Game finish program:** [`docs/GAME_FINISH_PROGRAM.md`](docs/GAME_FINISH_PROGRAM.md). Screenshot polish loop (Vice ’86 driving carousel only): [`docs/GAME_POLISH_LOOP.md`](docs/GAME_POLISH_LOOP.md) · [`docs/GAME_POLISH_VICE86_PROMPTS.md`](docs/GAME_POLISH_VICE86_PROMPTS.md) · `npm run game:polish-prompt -- city-nights vice86-6`. Pick a slice id (`cn-d01` … `bw-d10`). **Nightshift** → `drive-world/`; **Skyring** → `flight-nemulator/`. After the slice, run `npm run game-finish:report -- --agent nightshift|skyring --slice <id> --status done --summary "…"` and commit `shared/game-finish-status.json`. Iris reads progress on Alfred (Team → Game studio). No `consult_specialist` — status is in Right now.

## Testing

```bash
npm run test:guardrails   # limits + safeFact + wiring checks
npm run test:thin         # thin programming auditor (auth, parsing, client API wiring)
npm run test:os           # full gate: guardrails + thin auditor + flight-nemulator + gamedev-resources
```

## Thin programming auditor

`npm run test:thin` is the **static agent** that hunts implementation holes before they ship:

- Private Netlify handlers missing session checks or safe `JSON.parse` on bodies
- Live `/api/stocks` (Finnhub) callable without a signed-in session
- Client `/api/*` calls that omit `authHeaders()`
- Missing scheduled functions, `.env` in gitignore, secrets referenced from client code
- Dangerous DOM patterns in the app shell

Policy lists live in `shared/thinProgrammingPolicy.ts` — update when you add routes.

## Weekly auditor (Sunday → Monday overnight)

Two layers keep IRIS fully functional:

| Layer | When | What |
|-------|------|------|
| **Netlify** `weekly-audit-scheduled` | Monday **08:00 UTC** (midnight **Pacific**, PST) | Production smoke (env, Blobs, accounts), efficiency suggestions, optional email to `WEEKLY_AUDIT_EMAIL` |
| **GitHub** `.github/workflows/weekly-audit.yml` | Monday **08:45 UTC** (~12:45 AM Pacific) | Full `npm run test:os` |

Optional: set GitHub secrets `WEEKLY_AUDIT_INGEST_URL` (your site `/api/weekly-audit-ingest`) and `WEEKLY_AUDIT_SECRET` (matches Netlify `WEEKLY_AUDIT_SECRET`) so CI results appear in the Team module.

Latest report: **Team → Weekly auditor** card, or `GET /api/weekly-audit` when signed in.
