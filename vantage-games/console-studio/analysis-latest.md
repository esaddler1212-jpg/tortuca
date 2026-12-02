# VantageGames ↔ console-skill analysis

Generated: 2026-12-02T02:03:35.256Z

Framework: [console-skill](https://github.com/Jakeschincariol/console-skill) (eleven specialists + shared STATE).
This report maps **browser PlayCanvas** stacks — not PS2Recomp.

## Role inventory

### Systems architect (console-reverse)

Score: **3/3** checks passing

Paths:
- `drive-world/src/`
- `flight-nemulator/src/`
- `docs/PRODUCT_VISION.md`

| Check | Status | Note |
| --- | --- | --- |
| Product vision doc | ok |  |
| BW globe module | ok |  |
| BW cinematic camera | ok |  |

### Build / runtime (console-backend)

Score: **3/3** checks passing

Paths:
- `games-hub/scripts/build-all.mjs`
- `vantage-games/scripts/bundle-console.mjs`

| Check | Status | Note |
| --- | --- | --- |
| games-hub build:all | ok |  |
| vantage bundle-console | ok |  |
| BW offline bundle env in bundle script | ok |  |

### Visuals (console-graphics)

Score: **2/2** checks passing

Paths:
- `docs/VISUAL_UPGRADE_TIERS.md`
- `flight-nemulator/src/build-reach-hand-monument.ts`

| Check | Status | Note |
| --- | --- | --- |
| Visual deploy doc | ok |  |
| Reach Hand monument spike | ok |  |

### Audio (console-sound)

Score: **1/1** checks passing

Paths:
- `drive-world/src/`

| Check | Status | Note |
| --- | --- | --- |
| Dedicated BGM pipeline doc | ok | SFX only today |

### Controller + touch (console-controller)

Score: **3/3** checks passing

Paths:
- `games-hub/src/main.ts`
- `flight-nemulator/src/game-input.ts`
- `drive-world/src/game-input.ts`

| Check | Status | Note |
| --- | --- | --- |
| Console shell gamepad | ok |  |
| BW flight input module | ok |  |
| console-studio controls.json | ok |  |

### Feel tuning (console-physics)

Score: **1/1** checks passing

Paths:
- `flight-nemulator/src/hero-flight.ts`
- `drive-world/src/`

| Check | Status | Note |
| --- | --- | --- |
| BW throttle starts idle (grep game-input / bridge) | ok |  |

### World / levels (console-levels)

Score: **2/2** checks passing

Paths:
- `drive-world/src/build-world.ts`
- `flight-nemulator/src/build-city.ts`

| Check | Status | Note |
| --- | --- | --- |
| CN world builder | ok |  |
| BW city builder | ok |  |

### Flags / slices (console-mod)

Score: **1/1** checks passing

Paths:
- `shared/game-finish-status.json`
- `docs/GAME_FINISH_PROGRAM.md`

| Check | Status | Note |
| --- | --- | --- |
| Game finish program | ok |  |

### Saves (console-saves)

Score: **1/1** checks passing

Paths:
- `flight-nemulator/src/battleworld-autosave.ts`

| Check | Status | Note |
| --- | --- | --- |
| BW autosave module | ok |  |

### Deploy / couch (console-anywhere)

Score: **2/2** checks passing

Paths:
- `vantage-games/netlify.toml`
- `docs/VANTAGE_GAMES_DEPLOY.md`
- `docs/COUCH_SMOKE_VANTAGEGAMES1.md`

| Check | Status | Note |
| --- | --- | --- |
| Vantage deploy doc | ok |  |
| Couch smoke doc | ok |  |

### Playtest (console-tester)

Score: **3/3** checks passing

Paths:
- `drive-world/scripts/`
- `flight-nemulator/scripts/`
- `scripts/check-flight-nemulator.mts`

| Check | Status | Note |
| --- | --- | --- |
| CN playtest script | ok |  |
| BW playtest script | ok |  |
| Root flight-nemulator gate | ok |  |

## Aggregate: 22/22 checks

Next: answer questions in `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`, then update `console-studio/design.md`.