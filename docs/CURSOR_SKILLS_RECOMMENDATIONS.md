# Cursor / Claude skills — recommendations for Tortuca

Goal: agents **stop improvising** on Netlify auth, Iris guardrails, and Revenue OS checks. Prefer **repo-local** `.claude/skills/` (versioned) plus **Netlify plugin skills** you already have installed.

---

## Research notes

See **[`CURSOR_SKILLS_RESEARCH_2026-12.md`](./CURSOR_SKILLS_RESEARCH_2026-12.md)** — Cursor `paths` scoping, third-person descriptions, full skill inventory, plugin matrix, backlog.

---

## Already in this repo

| Skill | Path | When to use |
|-------|------|-------------|
| God's Eye View | `.claude/skills/gods-eye-view/SKILL.md` | Mac mini / Chromebook globe install |
| Stem split | `.claude/skills/stem-split/SKILL.md` | Audio stems workflow |
| Tortuca regression | `.claude/skills/tortuca-regression-suite/SKILL.md` | Pre-PR `test:os` |
| Tortuca gate check | `.claude/skills/tortuca-gate-check/SKILL.md` | Vantage game completion slices |
| Game finish | `.claude/skills/game-finish/SKILL.md` | Nightshift / Skyring program |
| Smoke / playtest / perf | `.claude/skills/tortuca-smoke-check/SKILL.md`, `tortuca-playtest-report`, `tortuca-perf-profile` | Evidence and prod smokes |
| **City Nights game feel** | `.claude/skills/city-nights-gamefeel/SKILL.md` | Juice, cam bump/shake, motion blur, deepnight reference |
| **PlayCanvas gamedev router** | `.claude/skills/playcanvas-gamedev-router/SKILL.md` | Map tasks → Tortuca + awesome-gamedev skills |
| **Gamedev skills upstream** | `.claude/skills/gamedev-skills-upstream/SKILL.md` | `npm run gamedev-skills:bootstrap` |

---

## Core IRIS / platform (repo-local)

| Skill | Path | When to use |
|-------|------|-------------|
| **IRIS guardrails** | `.claude/skills/iris-guardrails/SKILL.md` | Any change to `ask`, `_iris`, memory, delegates |
| **Revenue OS** | `.claude/skills/revenue-os/SKILL.md` | Shopify, thumbnails, Jan 2027 activation |
| **Netlify functions (Tortuca)** | `.claude/skills/iris-netlify-functions/SKILL.md` | New `/api/*` routes, Blobs, scheduled jobs |
| **Thin auditor** | `.claude/skills/tortuca-thin-auditor/SKILL.md` | `thinProgrammingPolicy.ts`, handler buckets (420 checks) |
| **Scout presets** | `.claude/skills/scout-presets/SKILL.md` | Business Researcher templates and caps |
| **Cherry-pick OS** | `.claude/skills/cherry-pick-os/SKILL.md` | External repos, MAYA Sentinel, gamedev indexes |

---

## Use from Cursor Netlify plugin (do not duplicate — read on demand)

Install path is on the agent VM under the Netlify plugin; **read the skill file before editing functions**:

| Skill | Use for Tortuca |
|-------|-----------------|
| `netlify-functions` | Handler syntax, routing, scheduled config |
| `netlify-blobs` | `user-data`, Iris memory, watchers — not for large static game assets |
| `netlify-config` | `netlify.toml` redirects, headers, function timeouts |
| `netlify-deploy` / `netlify-cli-and-deploy` | Preview deploys, env vars |
| `netlify-caching` | Pulse `Cache-Control`, CDN behavior |

**Skip for now:** `netlify-identity` — Tortuca uses **Google OAuth** + custom session, not Identity widget.

**Optional later:** `netlify-ai-gateway` — only if you migrate off direct Anthropic API keys to Netlify AI Gateway.

---

## City Nights audit (skills-driven)

| Doc | Use |
|-----|-----|
| [`CITY_NIGHTS_SKILLS_AUDIT.md`](./CITY_NIGHTS_SKILLS_AUDIT.md) | Master audit + Season 2 backlog |
| `npm run test:city-nights-complete` | Includes `check-city-nights-skills-audit.mts` |

## Recommended new repo skills (backlog — author when you touch that area)

| Skill name | Trigger phrases | Contents |
|------------|-----------------|----------|
| `city-nights-craft` | “craft anything”, “browser research” | `docs/CITY_NIGHTS_CRAFT_ANYTHING.md`, findings → `drive-world/research/` |
| `thumbnail-polish` | “vice86 polish”, “screenshot loop” | `GAME_POLISH_LOOP.md` + slice ids |
| `fleet-roles` | “which device”, “iPad ops” | `IRIS_FLEET_AND_GOALS_OPTIMIZATION.md` hardware table |
| `pulse-egress` | “pulse abuse”, “flight API” | Public `/api/pulse` / `/api/flight` mitigations |
| `dependency-audit` | “npm audit”, supply chain | Vite / Netlify zip-it uplift procedure |

---

## Cursor marketplace plugins worth keeping enabled

| Plugin | Fits |
|--------|------|
| **Netlify** | Functions, deploy, env |
| **Slack** | Team notifications (if you wire Iris → Slack later) |
| **Figma** | Thumbnail service mocks / brand boards |
| **GitHub** | PR CI, weekly audit |
| **Box** | Only if legal/docs workflows — not core IRIS |

**Lower priority for IRIS core:** Zscaler, Render, Encore, Monk — unless you move off Netlify.

---

## How to add a skill

1. Create `.claude/skills/<name>/SKILL.md` with YAML frontmatter (`name`, `description`).
2. Steps must be **actionable**: file paths, commands (`npm run test:os`), never secrets.
3. Link to `AGENTS.md` non-negotiables.
4. One skill ≈ one workflow (guardrails ≠ deploy).

See also: Cursor plugin `skill-creator` under Netlify bundle for meta-authoring.