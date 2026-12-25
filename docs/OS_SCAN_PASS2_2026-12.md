# OS scan pass 2 (post–PR #70 merge)

**When:** 2026-12-16 (Pacific) · **Branch:** `main` @ after merge `fdaad33`  
**Gate:** `bash scripts/ci-nested-install.sh && npm run test:os` — **passed**

Artifact: `/opt/cursor/artifacts/test-os-main-scan.log`

---

## Still solid

- Full `test:os` on current `main` (Iris, Scout, guardrails, flight-nemulator playtest, gamedev, Revenue OS, Sure/Maya/Dust Orb checks, vantage-production, workshops).
- Alfred CI + weekly auditor install nested game workspaces (`scripts/ci-nested-install.sh`).
- Vite already splits leaflet / icons / date-fns (`vite.config.ts`).
- Gitleaks workflow; thin auditor at 297+ checks.

---

## Holes found & status

| Priority | Issue | Status |
|----------|--------|--------|
| **P1** | **Thin policy did not list every Netlify handler** — `flight-nemulator-research`, `pulse-alerts`, FP backup/woodhouse, audit ingest were invisible to `test:thin` | **Fixed** — policy buckets + `handler in thin policy` loop |
| **P2** | **`/api/battleworld-room-goal` POST** — no session; anyone can increment weekly tally (CORS `*`) | **Known** — game feature; rate-limit or signed delta if abused |
| **P2** | **`/api/family-purpose-woodhouse` GET** — no Google session; can expose merged FP backup when configured | **Documented** — use Tailscale / disable public route; listed under `UNSESSIONED_SENSITIVE_HANDLERS` |
| **P2** | **`/api/woodhouse` GET** — demo or env registry without session | Same as Dec audit |
| **P3** | **ESLint not in `test:os`** — 23 errors (mostly flight-nemulator HUD hooks, dust orb loader) | Run `npm run lint` before large HUD edits |
| **P3** | **`npm audit`** — 1 high (`zod` transitive) | Schedule `npm audit fix` PR |
| **P3** | **Public-apis Iris bridge** — `docs/DEEP_DIVE_PUBLIC_APIS.md` + `publicApisContextForIris` live on **`cursor/revenue-os-930a`**, not yet on `main` | Merge Revenue OS PR or cherry-pick doc/catalog when ready |
| **P3** | **Main bundle** — `index-*.js` still ~560 kB / ~178 kB gzip after manualChunks | Lazy TierA / Hub if iPad LCP regresses |

---

## Recommended next (no code unless you ask)

1. **Revenue OS PR #154** — brings public-apis catalog, Dust Orb desktop, fleet doc on same gate as production Iris.
2. **Battleworld room goal** — optional HMAC or session on POST only; keep GET public for HUD.
3. **Lint gate** — fix `flight-nemulator/src/hud/HudApp.tsx` conditional hooks, then add `npm run lint` to CI.
4. **Sync `gate-s4-ci`** to `main` on next game-studio sprint close (already on merged PR branch).

---

## Related

- [`OS_FULL_AUDIT_2026-12.md`](./OS_FULL_AUDIT_2026-12.md)
- [`OS_AUDIT_PASS3_2026-12.md`](./OS_AUDIT_PASS3_2026-12.md)
- [`CURSOR_SKILLS_RECOMMENDATIONS.md`](./CURSOR_SKILLS_RECOMMENDATIONS.md)