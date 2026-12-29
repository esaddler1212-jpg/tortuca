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
| CC0 visual deploy | **PV-4 green (HTTP)** | `npm run gatekeeper:vantagegames1` |
| Completion list | merged #170 | family tuning · charter picks · CN nitro wow |

## Last analysis

Run `npm run vantage:console-analyze` → `analysis-latest.md`

## Crashes / blockers

_(agents append here)_

## Completion checklist

**Full todo → family done:** [`docs/VANTAGEGAMES_COMPLETION_TODO.md`](../../docs/VANTAGEGAMES_COMPLETION_TODO.md)

## Next agent action

1. Read `design.md` + completion todo (pick unchecked row in your lane)
2. Run matching `npm run test:*` gate; `game-finish:report` when slice closes
3. Update this STATE phase + blockers