# OS audit pass 3 (post–PR #175)

**When:** 2026-12-16 (Pacific) · **Branch:** `main` @ `4896047` (merge of thin-policy + pass-2 doc)  
**Gate:** `bash scripts/ci-nested-install.sh && npm run test:os` — **passed**

Artifacts:

- `/opt/cursor/artifacts/test-os-pass3.log`
- `/opt/cursor/artifacts/test-thin-pass3.log` (420 checks)
- `/opt/cursor/artifacts/test-guardrails-pass3.log`
- `/opt/cursor/artifacts/lint-pass3.log`

---

## Executive summary

| Lens | Grade | Notes |
|------|-------|--------|
| **Static policy** | A | `test:thin` 420 checks; every non-`_` Netlify handler in policy |
| **Iris guardrails** | A | 34 checks; ask/research/session/refusal wiring |
| **Full OS gate** | A | Build + 20+ scripted suites on current `main` |
| **Supply chain** | C+ | `npm audit`: 2 critical, 6 high — mostly **dev/tooling** (Vite dev server, Netlify zip-it, tar/extract-zip) |
| **Lint hygiene** | C | 21 ESLint **errors**; not in `test:os` |
| **Secrets scan (local)** | B | GitHub gitleaks workflow; VM missing `gitleaks` binary (script skips) |
| **Bundle** | C+ | Main chunk **559.7 kB** / **178.5 kB** gzip (unchanged vs pass-2) |

---

## Audit 1 — Regression gate (`test:os`)

Confirmed green on `main` after PR #175. Includes Revenue OS / Sure / Maya / Dust Orb static checks even when UI for some features lives on open branches.

**Note:** Weekly GitHub workflow and Alfred CI both run nested installs before `test:os` — keep that pattern when adding new game workspaces.

---

## Audit 2 — Thin programming (420 checks)

Policy buckets now cover handlers that were invisible in pass-2:

- Scheduled: `pulse-alerts`
- Public research: `flight-nemulator-research`
- Keyed ingest / backup paths (FP backup, weekly audit ingest)
- Documented sensitive unsessioned routes: `woodhouse`, `family-purpose-woodhouse`

**Client fetch spot-check (intentional public):**

| Route | Auth | Notes |
|-------|------|--------|
| `/api/pulse` | None | Public Pulse by design |
| `/api/flight` | None | ADSB-style lookup |
| `/api/feed`, iris-memory, iris-usage | `authHeaders()` | Private |

Adding a private `/api/*` from the client without `authHeaders()` should fail `test:thin`.

---

## Audit 3 — Battleworld room goal (abuse model)

`shared/battleworld-room-goal-handler.ts`:

- **GET** — public tally (HUD)
- **POST** — **no session**; `delta` clamped 1–5 per request; CORS `*`
- **Risk:** Anyone can inflate weekly tally (cheap Blob writes, not PII)

**Mitigations (product choice):** optional session on POST only, shared secret header for Vantage Games origin, or Netlify rate limit. Listed in pass-2 doc; unchanged in code this pass.

---

## Audit 4 — Dependencies (`npm audit`)

Root package (2026-12-16): **20** findings (2 critical, 6 high, 12 moderate).

| Package | Severity | Runtime on Netlify? | Action |
|---------|----------|---------------------|--------|
| **vite** | Critical (dev server RCE) | **No** (build/dev only) | Bump Vite on a dedicated PR; never expose `vite --host` on untrusted networks |
| **cross-spawn** | Critical (Windows CLI) | Dev/CI tooling | Low prod risk on Linux Netlify; fix via lockfile refresh |
| **tar / extract-zip** | High | Netlify **bundle** tooling | Track `@netlify/zip-it-and-ship-it` upgrades |
| **toml / zod** | High | Transitive in zip-it path | `npm audit fix` when Netlify CLI stack allows |

Nested workspaces (`flight-nemulator`, `drive-world`) report similar high/critical counts — same class of dev/build deps.

---

## Audit 5 — ESLint (not gated)

`npm run lint`: **28** problems (**21** errors, **7** warnings).

| Area | Issue |
|------|--------|
| `flight-nemulator/src/hud/HudApp.tsx` | Conditional hooks (rules-of-hooks) — **must fix before lint in CI** |
| `src/lib/dustOrbLoader.ts` | Unused const |
| flight-nemulator game sources | Unused vars, duplicate else-if |
| family-purpose | Hook dependency warnings |

Pass-3 recommendation: fix HudApp hooks + dust orb, then add `npm run lint` to `alfred-ci.yml` (optional allow-list for family-purpose warnings).

---

## Audit 6 — Bundle size

From pass-3 build log:

- `dist/assets/index-*.js` — **559.74 kB** (gzip **178.48 kB**)
- Vite still warns on >500 kB chunk

No regression since pass-2. Lazy routes exist; further splits (Hub / Tier A) remain optional for iPad LCP.

---

## Audit 7 — Skills inventory drift

`docs/CURSOR_SKILLS_RECOMMENDATIONS.md` under-counted repo skills. Full list and research notes: [`CURSOR_SKILLS_RESEARCH_2026-12.md`](./CURSOR_SKILLS_RESEARCH_2026-12.md).

New repo skills added in pass-3: `tortuca-thin-auditor`, `scout-presets`, `cherry-pick-os`.

---

## Priority backlog (unchanged themes)

| P | Item |
|---|------|
| P2 | Merge **Revenue OS** PR when ready — public-apis Iris bridge not on `main` |
| P2 | Room-goal POST hardening if tally spam appears |
| P2 | FP woodhouse / woodhouse — network ACL + policy already documents exposure |
| P3 | Dependency uplift PR (Vite + Netlify CLI stack) |
| P3 | Lint gate after HudApp fix |
| P3 | Install gitleaks in Cloud Agent snapshot for local `scan:secrets` parity with GitHub |

---

## Related

- [`OS_SCAN_PASS2_2026-12.md`](./OS_SCAN_PASS2_2026-12.md)
- [`OS_FULL_AUDIT_2026-12.md`](./OS_FULL_AUDIT_2026-12.md)
- [`CURSOR_SKILLS_RECOMMENDATIONS.md`](./CURSOR_SKILLS_RECOMMENDATIONS.md)