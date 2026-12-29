# Cursor / agent skills — research (December 2026)

Companion to [`CURSOR_SKILLS_RECOMMENDATIONS.md`](./CURSOR_SKILLS_RECOMMENDATIONS.md). Summarizes how skills should be authored for Tortuca and what to add next.

**Sources:** [Cursor Skills docs](https://cursor.com/docs/context/skills), Claude platform skill best practices, pass-3 repo inventory.

---

## How skills differ from rules

| Mechanism | Loads when | Best for |
|-----------|------------|----------|
| **Rules** (`AGENTS.md`, `.cursor/rules`) | Always (or path-scoped) | Non-negotiable guardrails, safety |
| **Skills** (`.claude/skills/*/SKILL.md`) | When description matches task or file `paths` | Repeatable workflows, checklists, commands |

Tortuca keeps **policy** in `AGENTS.md` + `shared/agentGuardrails.ts`; skills teach **how to execute** without duplicating numeric caps.

---

## Authoring checklist (Cursor 2026)

1. **One skill ≈ one workflow** — e.g. thin auditor ≠ full `test:os`.
2. **`name`** — lowercase hyphen, matches folder name.
3. **`description`** — third person; include **triggers** (“Use when adding `/api` handlers…”).
4. **`paths`** (optional) — glob scope so skills do not load on unrelated edits (`netlify/functions/**`, `shared/thinProgrammingPolicy.ts`).
5. **`disable-model-invocation: true`** — for deploy, publish, or other side effects; user runs `/skill-name` explicitly.
6. **Body** — short steps, real paths, real npm scripts; link to `references/` for long tables.
7. **No secrets** — env var **names** only.
8. **Verify** — list commands the skill mandates (`npm run test:thin`).

---

## Tortuca repo inventory (`.claude/skills/`)

| Skill | Purpose |
|-------|---------|
| `iris-guardrails` | ask, memory, delegates, `agentGuardrails.ts` |
| `iris-netlify-functions` | New handlers, Blobs, scheduled jobs |
| `revenue-os` | Shopify, thumbnails, activation |
| `tortuca-regression-suite` | Pre-PR `test:guardrails` + `test:thin` + `test:os` |
| `tortuca-gate-check` | Vantage / game completion slices |
| `tortuca-smoke-check` | Smoke scripts for prod-adjacent paths |
| `tortuca-playtest-report` | Playtest evidence / game-finish reporting |
| `tortuca-perf-profile` | Bundle / perf investigation |
| `game-finish` | Nightshift / Skyring slice program |
| `jarvis-os-v2` | Jarvis companion bootstrap |
| `vantage-console-studio` | Vantage console / studio workflows |
| `gods-eye-view` | Fleet globe install |
| `stem-split` | Audio stems |
| **Pass-3 new** | |
| `tortuca-thin-auditor` | Policy buckets + 420-check auditor |
| `scout-presets` | Business Researcher templates and caps |
| `cherry-pick-os` | External repo deep dives + MAYA Sentinel |

---

## Plugin skills to **read on demand** (do not fork)

| Plugin | Skills | Tortuca use |
|--------|--------|-------------|
| **Netlify** | `netlify-functions`, `netlify-blobs`, `netlify-config`, `netlify-deploy`, `netlify-caching` | Primary hosting |
| **GitHub** | PR/CI (via Cursor GitHub tools) | Alfred CI, weekly audit |
| **Slack** | messaging, search | Future Iris → team alerts |
| **Figma** | design-to-code, motion | Thumbnails, brand |
| **Box** | legal workflows | Optional; not IRIS core |

**Defer:** Zscaler, Render, Encore, Monk unless hosting moves.

**Future:** `netlify-ai-gateway` if Anthropic keys move behind Gateway.

---

## Recommended backlog (not yet authored)

| Skill | Triggers | Why |
|-------|----------|-----|
| `city-nights-craft` | craft anything, browser research | `CITY_NIGHTS_CRAFT_ANYTHING.md`, findings hygiene |
| `thumbnail-polish` | vice86 polish, screenshot loop | `GAME_POLISH_LOOP.md` |
| `fleet-roles` | which device, iPad ops | `IRIS_FLEET_AND_GOALS_OPTIMIZATION.md` |
| `pulse-egress` | pulse abuse, flight API | Public egress mitigations from OS audits |
| `dependency-audit` | npm audit, supply chain | Vite/Netlify zip-it uplift procedure |

---

## Optional repo hygiene

- **Mirror for Cursor discovery:** If agents only load `.cursor/skills/`, symlink or copy from `.claude/skills/` (team preference). Today Tortuca standardizes on **`.claude/skills/`** per `AGENTS.md`.
- **Update `tortuca-regression-suite`** when `test:os` script changes (nested install note).
- **`paths` on existing skills:** Add to `iris-guardrails` (`netlify/functions/ask.ts`, `shared/agentGuardrails.ts`) and `iris-netlify-functions` (`netlify/functions/**`) to reduce context noise.

---

## External skill ecosystems (reference only)

- `tools/awesome-gamedev-agent-skills/bootstrap.sh` — game-dev skill packs; cherry-pick via [`cherry-pick-os`](../.claude/skills/cherry-pick-os/SKILL.md).
- Netlify plugin **skill-creator** — meta-authoring for plugin skills.

Do not embed third-party marketplaces in the PWA (`AGENTS.md`).