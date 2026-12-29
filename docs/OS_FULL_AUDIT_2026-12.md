# Tortuca / IRIS — full build audit (December 2026)

**Audit run (Pacific):** 2026-12-16 · VM branch: `cursor/vantage-debrief-upload-930a`  
**Gate:** `npm run test:os` — **passed** on this branch (build + time + iris + research + hud + guardrails + thin + weekly).

Use this doc with [`AGENTS.md`](../AGENTS.md) and the weekly Netlify + GitHub auditors.

---

## Executive summary

| Area | Grade | Notes |
|------|-------|--------|
| **Agent policy** | A | Caps, `safeFact`, duplicate delegates, refusal handling — covered by `test:guardrails` + `test:iris`. |
| **Auth wiring** | B+ | Core routes session-gated; thin auditor catches gaps. Some public endpoints are intentional but abusable. |
| **CI on every PR** | C | `alfred-ci.yml` historically ran only `build` + `test:iris` + `test:time` — **weaker than `test:os`**. Fixed in this pass (see below). |
| **Weekly CI** | A− | Monday `weekly-audit.yml` runs full `test:os` (when `test:os` script matches `main` / revenue branch). |
| **Bundle / perf** | C+ | Main JS chunk **~530–550 kB** gzipped **~168 kB**; Leaflet not split from main path; Dust Orb/Three only on other branches. |
| **Secrets** | B | Gitleaks in GitHub workflow; local `scan:secrets` needs `gitleaks` binary (revenue branch uses `scripts/scan-secrets.mts` fallback). |
| **Dependencies** | B | `npm audit`: 3 high / 1 moderate in **transitive** dev/tooling (`@fastify/busboy`, `image-size`, `zod`, `semver`) — not app runtime, still worth `npm audit fix` on a schedule. |

---

## What `test:os` covers (this branch)

| Suite | Purpose |
|-------|---------|
| `build` | `tsc` + Vite production bundle |
| `test:time` | School calendar, Pulse, Iris context privacy, HUD, commute, usage |
| `test:iris` | Anthropic wiring, tools, memory, flight, spoken reply hygiene |
| `test:research` | Scout pause_turn, templates |
| `test:audit` | HUD module map |
| `test:guardrails` | Numeric caps + ask/research wiring |
| `test:thin` | **297** static checks (session, client `authHeaders`, scheduled jobs, no `process.env` in client) |
| `test:weekly` | Production weekly auditor smoke logic |

**Branch drift:** `test:os` on `main` also runs gamedev, cross-device, flight-nemulator, etc. After merging `main`, run the full gate locally before shipping.

**Netlify `vantagegames1`:** Site base directory is `vantage-games/`. PR branches forked before that folder landed will fail deploy previews until `main` is merged (missing `vantage-games/netlify.toml` → “Deploy failed” on redirect/header/page checks).

---

## Strengths (keep doing this)

1. **Single source of truth** — `shared/agentGuardrails.ts` for limits; thin policy in `shared/thinProgrammingPolicy.ts`.
2. **Defense in depth for Iris** — daily turn caps, context clamp, delegate dedup, student-name stripping (proven in `test:time`).
3. **Thin programming auditor** — session + safe JSON body on private handlers; Finnhub live path requires session when key is set.
4. **Two-layer weekly auditor** — Netlify scheduled smoke + GitHub `test:os` with optional ingest to Team card.
5. **Lazy route panels** — `lazyModules.tsx` + `PulseMap` lazy-loaded (good pattern; main chunk still large).
6. **Public Pulse data** — failures isolated per feed in `buildPulse`; no user PII in response.

---

## Weaknesses & mitigations

### P1 — PR CI narrower than documented gate

- **Issue:** Docs say “before PR: `npm run test:os`”; PR workflow did not run guardrails/thin/research.
- **Mitigation:** `alfred-ci.yml` runs `npm run test:os` plus `scripts/ci-nested-install.sh` (flight-nemulator / vantage-games / drive-world) so static checks can import game sources.

### P1 — Main bundle size (mobile / older iPads)

- **Issue:** Vite warns on **>500 kB** `index-*.js`; no `manualChunks` in `vite.config.ts`.
- **Risk:** Slower first load on older iPads; competes with voice + HUD on CPU.
- **Mitigation:** Split `vendor-react`, `leaflet` (only when Pulse opens), icons; keep Three/Dust Orb lazy (revenue branch). Consider raising code-split for `HubPanel` / `TodayCommandCenter`.

### P2 — Public API egress (`/api/pulse`, `/api/flight`)

- **Issue:** No session required (by design — public data).
- **Risk:** Anonymous abuse burns Netlify egress and upstream feeds (ADSB, USGS, Caltrans).
- **Mitigation:** Optional: rate limit by IP at Netlify edge, or require session for “full” Pulse while keeping a minimal public demo.

### P2 — `/api/woodhouse` without Google session

- **Issue:** Listed as public in thin policy; returns registry snapshots (demo or env-driven).
- **Risk:** If `WOODHOUSE_*` env points at real nodes without network ACL, **revenue/ops metrics** could leak.
- **Mitigation:** Tailscale-only Woodhouse URLs; never expose live registry on public internet; or add session gate for non-demo mode.

### P2 — Handlers outside thin “session required” list

Not bugs by default, but **document intent**:

| Handler | Auth model |
|---------|------------|
| `weekly-audit-ingest` | `Bearer WEEKLY_AUDIT_SECRET` |
| `family-purpose-woodhouse` | GET, blob merge — should stay LAN/Tailscale or add shared secret |
| Scheduled jobs | Netlify cron only |
| `morning-digest` | Should be scheduled-trigger only — verify not exposed as open HTTP |

**Mitigation:** Extend `test:thin` with a third list `SECRET_OR_SCHEDULED_ONLY_HANDLERS` when you touch these routes.

### P3 — `npm audit` / gitleaks locally

- **Issue:** Transitive vulns in Netlify CLI toolchain; gitleaks not installed on every dev VM.
- **Mitigation:** `npm audit fix` on a dedicated PR; use `scripts/scan-secrets.mts` + GitHub `gitleaks.yml` (on branches that have it).

### P3 — ESLint not in `test:os`

- **Issue:** `npm run lint` exists but is not part of the gate.
- **Mitigation:** Add to CI after fixing existing lint debt, or run on changed files only.

### P3 — Iris ask context size creep

- **Issue:** Multiple bridge strings (Revenue, Sure, Medusa, public-apis, MAYA) on revenue branch inflate “Right now”.
- **Mitigation:** One composed `irisRightNowBlock()` with shared `clampIrisContext`; audit char count in `test:guardrails`.

---

## Build / deploy checklist (human)

- [ ] Netlify env: `ANTHROPIC_API_KEY`, Google OAuth, optional `FINNHUB_API_KEY`, `SHOPIFY_*`, `WEEKLY_AUDIT_*`
- [ ] `WOODHOUSE_DEMO=0` in production
- [ ] GitHub secret `WEEKLY_AUDIT_INGEST_URL` + `WEEKLY_AUDIT_SECRET` for Team card
- [ ] `npm run test:os` on branch that matches what you ship (`main` or active feature branch)
- [ ] `npm run scan:secrets` before release (with gitleaks installed)

---

## Related docs

- [`CURSOR_SKILLS_RECOMMENDATIONS.md`](./CURSOR_SKILLS_RECOMMENDATIONS.md)
- [`IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`](./IRIS_FLEET_AND_GOALS_OPTIMIZATION.md) (revenue branch)
- [`DEEP_DIVE_PUBLIC_APIS.md`](./DEEP_DIVE_PUBLIC_APIS.md) (revenue branch)