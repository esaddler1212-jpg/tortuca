# VantageGames

**Title-card launcher** for Tortuca browser games — no sign-in. Scroll **City Nights** and **Battleworld**, tap a card, and the game loads.

Deploy as its **own** Netlify site (**`vantagegames1`**, https://vantagegames1.netlify.app) with base directory `vantage-games` — not Alfred (`alfred2`). See [`../docs/VANTAGE_GAMES_DEPLOY.md`](../docs/VANTAGE_GAMES_DEPLOY.md).

## Console-skill studio (agent workflow)

VantageGames is being rebuilt using the **eleven-role** workflow from [console-skill](https://github.com/Jakeschincariol/console-skill) (method only — browser PlayCanvas, not PS2 ports).

| path | purpose |
|------|---------|
| [`console-studio/STATE.md`](console-studio/STATE.md) | Shared agent memory |
| [`console-studio/design.md`](console-studio/design.md) | Launcher + game design |
| [`console-studio/controls.json`](console-studio/controls.json) | Couch / phone control schema |
| [`../docs/VANTAGEGAMES_CONSOLE_SKILL_REWRITE.md`](../docs/VANTAGEGAMES_CONSOLE_SKILL_REWRITE.md) | Target architecture |
| [`../docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`](../docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md) | Owner question backlog |

```bash
npm run console-skill:bootstrap   # from repo root — clone upstream skills
npm run vantage:console-analyze   # inventory + refresh questions
```

Agent skill: [`.claude/skills/vantage-console-studio/SKILL.md`](../.claude/skills/vantage-console-studio/SKILL.md).

## Bundled games

`npm run build:with-console` packages [`games-hub`](../games-hub/) into `public/console/`:

| Card | Game |
|------|------|
| **City Nights** | `/console/city-nights/` |
| **Battleworld** | `/console/flight-nemulator/` (Flight Nemulator) |

Optional env: `VITE_VANTAGE_CONSOLE_URL`, `VITE_CITY_NIGHTS_URL`, `VITE_FLIGHT_NEMULATOR_URL`.

From a game, **◯ VantageGames** on the console returns to this launcher at `/`.

## Deploy

1. Base directory **`vantage-games`**
2. Build: `npm ci && npm run build:with-console` (`netlify.toml`)
3. Publish: `dist`

## Local

```bash
cd vantage-games
npm install
npm run build:with-console
npm run preview
```
