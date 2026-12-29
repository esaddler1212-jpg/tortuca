# OS smoothness audit (full pass · December 2026)

**Branch:** `cursor/os-smooth-audit-930a` · **Base:** `main` after pass-3 docs (#176)

---

## How many “slices”?

| Program | Count | Status on `main` |
|---------|------:|------------------|
| **VantageGames day slices** | **20** | **20/20 `done`** (`cn-d01`…`cn-d10`, `bw-d01`…`bw-d10` in `shared/game-finish-status.json`) |
| **Season / scaffolding** | **+4** | `cn-s01`, `cn-s02`, `bw-s01`, `bw-s02` also `done` |
| **Audit / smoothness work** (this PR) | **6** | Lint gate, bundle split, lazy Tier-A/Pulse, orb tab pause, HUD paint containment, Skyring henchman AI order |

Program definition: [`docs/GAME_FINISH_PROGRAM.md`](./GAME_FINISH_PROGRAM.md). Active pointers in status file (`cn-d03` / `bw-d03`) are legacy labels — all primary slices are complete.

---

## Full OS gate (before changes)

| Check | Result |
|-------|--------|
| `ci-nested-install` + `test:os` | Pass on pre-change `main` |
| `test:thin` | 420 checks |
| `test:guardrails` | 34 checks |
| `npm run lint` | **21 errors** (blocking silky CI) |

---

## Upgrades shipped in this pass

### Alfred shell (first load + runtime)

1. **Vite `vendor-react` chunk** — React/ReactDOM split from app code (smaller main entry).
2. **Lazy `TierAPanel`** — Mac sidecar UI loads after first paint (`LazyTierAPanel` + `Suspense`).
3. **Lazy `PulsePanel`** — Leaflet map chunk only when **Vitals** tab opens; idle prefetch via existing `prefetchHudModules`.
4. **K.A.R.A. orb** — `requestAnimationFrame` pauses while `document.hidden` (battery + background tabs).
5. **`.hud-glass`** — `contain: layout paint` to limit blur repaint fan-out.

### Quality gate

6. **`npm run lint` in Alfred CI** — after fixing Skyring HUD hooks, dust orb loader, drive-world dead imports, and wiring **Landmark** panel in City Nights garage HUD.

### Game / deploy hygiene

- **Battleworld** `LoadoutPicker` — React hooks order (rules-of-hooks).
- **faction-npcs** — Henchmen chase hero before generic villain siege branch (restores intended AI + removes dead branch).

---

## Still optional (not this PR)

| Item | Why defer |
|------|-----------|
| Vite **6.4.6+** (dev-server CVE) | Dev-only; dedicated dependency PR |
| Room-goal POST auth | Product / abuse monitoring |
| Revenue OS #154 on `main` | Separate feature merge |
| `family-purpose` hook warnings | Warnings only; no CI fail |

---

## Verify locally

```bash
npm run lint
bash scripts/ci-nested-install.sh && npm run test:os
```

Compare bundle lines in build output (`vendor-react`, `index-*.js`, `vendor-leaflet`).

---

## Related

- [`OS_AUDIT_PASS3_2026-12.md`](./OS_AUDIT_PASS3_2026-12.md)
- [`HUD_ORB_LANTERN_AUDIT.md`](./HUD_ORB_LANTERN_AUDIT.md)
- `.claude/skills/tortuca-perf-profile/SKILL.md`