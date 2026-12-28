# Vantage Console Studio — STATE

Shared memory for agents (pattern from [console-skill](https://github.com/Jakeschincariol/console-skill) `console/STATE.md`).

## Project

| field | value |
| --- | --- |
| **Product** | VantageGames (vantagegames1) |
| **Games** | City Nights · Battleworld |
| **Platform** | Phone landscape first · offline console bundle |
| **Phase** | **3** — gatekeeper / PV-4 production + couch wow |

## Checkout paths (Tortuca)

| layer | path |
| --- | --- |
| Family launcher | `vantage-games/` |
| Console shell (tiles) | `games-hub/` → `vantage-games/public/console/` |
| City Nights | `drive-world/` → `console/city-nights/` |
| Battleworld | `flight-nemulator/` → `console/flight-nemulator/` |

## Active tracks

| track | status | notes |
| --- | --- | --- |
| Product vision | merged | `docs/PRODUCT_VISION.md` |
| BW globe + cinematic | merged | `VITE_BATTLEWORLD_GLOBE=1`, Reach Hand spike |
| console-skill integration | merged | #166 + `VANTAGEGAMES_OWNER_DECISIONS.md` |
| Unified launcher | done | `/` → `/console/` · games-hub = library |
| CC0 visual deploy | **PV-4 unverified** | 2026-12-27 Pacific: 4/8 asset URLs returned the City Nights HTML shell with HTTP 200 |
| Completion list | merged #170 | family tuning · charter picks · CN nitro wow |

## Last analysis

2026-12-27 Pacific · `main` at `60b8eab`: 22/22 inventory checks, 24/24 historical slices. Run `npm run vantage:console-analyze` in a disposable checkout: it rewrites `analysis-latest.md` **and** the archived questions. Keep [owner decisions](../../docs/VANTAGEGAMES_OWNER_DECISIONS.md) intact.

## Crashes / blockers

- Release: validate actual asset contents and collect phone landscape evidence. Portrait automation is not family sign-off.
- Driving: nitro filter remains after release on Balanced/Console; LT sends −1 but the hard-brake cue requires 0.
- Integration: review facades before lanes; lanes include the facade branch. Recheck sidewalk compatibility afterwards. OpenGeoWorld is research, not shipped traffic.

## Completion checklist

**Full todo → family done:** [`docs/VANTAGEGAMES_COMPLETION_TODO.md`](../../docs/VANTAGEGAMES_COMPLETION_TODO.md)

## Next agent action

1. Read `design.md` and match one active [board ID](../../shared/game-studio-tasks.json) to the completion todo.
2. Follow its skill, bounds and acceptance checks. Start with `gate-s4-ci` if unclaimed.
3. Record evidence and next task in the board and update blockers here. Leave completed finish-program slices alone.