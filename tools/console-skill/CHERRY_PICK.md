# console-skill → VantageGames (PlayCanvas browser)

Upstream: [Jakeschincariol/console-skill](https://github.com/Jakeschincariol/console-skill) (MIT) — **eleven agent skills + Python tools for PS2 → native PC ports** (PS2Recomp).

**We do not port PS2 ISOs inside Tortuca.** We borrow the **workflow**: shared `STATE.md`, phased specialists, tester loop, controller schema, physics tuning discipline, and “play anywhere” packaging — mapped onto **vantagegames1** (Netlify) + PlayCanvas.

## Install upstream (local only)

```bash
npm run console-skill:bootstrap
# optional: CONSOLE_SKILL_PULL=1 npm run console-skill:bootstrap
```

Clone lands in `tools/console-skill/upstream/` (gitignored). Run upstream tests offline:

```bash
python3 -m unittest discover -s tools/console-skill/upstream/tests -v
```

Before first `npm ci` on an unfamiliar clone, zip + [MAYA Sentinel](../maya-sentinel/README.md) is recommended (`ai-surface`).

## Eleven skills → Tortuca surfaces

| Upstream skill | Vantage role | Tortuca paths / commands |
| --- | --- | --- |
| `console-reverse` | **Systems architect** | `drive-world/src/`, `flight-nemulator/src/`, `docs/PRODUCT_VISION.md` — boot map, not ELF |
| `console-backend` | **Runtime / build** | `games-hub/scripts/build-all.mjs`, `vantage-games/scripts/bundle-console.mjs`, `netlify.toml` env |
| `console-graphics` | **Visual tier (Kiln)** | `docs/VISUAL_UPGRADE_TIERS.md`, Kenney install, cinematic BW layer |
| `console-sound` | **Audio pass** | `drive-world` SFX hooks; future BGM pack (CC0) |
| `console-controller` | **Pad + touch** | `games-hub/src/main.ts`, `game-input.ts`, `PHONE_FIRST_10.md` |
| `console-physics` | **Feel tuning** | CN drive params, BW `HeroFlightController`, idle throttle |
| `console-levels` | **World / districts** | CN maze + roads, BW `globe-coords`, districts |
| `console-mod` | **Feature flags** | `VITE_*` env, polish slices, `game-finish` slice ids |
| `console-saves` | **Offline saves** | BW autosave / CN garage; **no cloud** on vantagegames1 |
| `console-anywhere` | **Ship targets** | Phone landscape PWA, `vantage-games` deploy, smoke scripts |
| `console-tester` | **Playtest gate** | `test:smoke`, `test:playtest`, `smoke:vantagegames1` |

## Agent entrypoints (Tortuca)

| Use when | Skill |
| --- | --- |
| Any VantageGames studio task | `.claude/skills/vantage-console-studio/SKILL.md` |
| After analysis / planning | `vantage-games/console-studio/STATE.md` + `design.md` |

Run inventory:

```bash
npm run vantage:console-analyze
```

Writes `vantage-games/console-studio/analysis-latest.md` and refreshes owner question backlog in `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md` (section **Generated**).

## Honest limits

- Upstream **Python tools** (ISO, ELF, VAG, pnach) apply only if you start a **separate PS2Recomp** workspace — not bundled into Netlify.
- Full **console-skill** fidelity on web means **reimplementing metaphors** (controls.json → TS input layer), not running `padmap.py gen` against PS2Recomp.