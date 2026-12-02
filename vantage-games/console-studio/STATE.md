# Vantage Console Studio — STATE

Shared memory for agents (pattern from [console-skill](https://github.com/Jakeschincariol/console-skill) `console/STATE.md`).

## Project

| field | value |
| --- | --- |
| **Product** | VantageGames (vantagegames1) |
| **Games** | City Nights · Battleworld |
| **Platform** | Phone landscape first · offline console bundle |
| **Phase** | **1** — unified launcher (`/` → `/console/`), owner decisions filed |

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
| console-skill integration | merged pending | PR #166 + `VANTAGEGAMES_OWNER_DECISIONS.md` |
| Unified launcher | done (branch) | root redirect · games-hub = library |
| CC0 visual deploy | open | `INSTALL_VISUAL_ASSETS=true` on Netlify |

## Last analysis

Run `npm run vantage:console-analyze` → `analysis-latest.md`

## Crashes / blockers

_(agents append here)_

## Next agent action

1. Read `design.md` + `docs/VANTAGEGAMES_CONSOLE_SKILL_REWRITE.md`
2. Answer backlog in `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md` with owner
3. Pick one console-skill role per slice; run matching `npm run test:*` gate