---
name: vantage-console-studio
description: >-
  VantageGames studio router using console-skill's eleven-role workflow on PlayCanvas
  (City Nights + Battleworld). Read console-studio STATE/design, run vantage:console-analyze,
  pick a role, ship with test:smoke / test:playtest. Not for PS2 ISO ports.
---

# vantage-console-studio

## Before coding

1. `vantage-games/console-studio/STATE.md`
2. `vantage-games/console-studio/design.md`
3. `docs/PRODUCT_VISION.md`
4. `docs/VANTAGEGAMES_CONSOLE_SKILL_REWRITE.md`
5. Optional upstream patterns: `npm run console-skill:bootstrap` → `tools/console-skill/CHERRY_PICK.md`

Refresh inventory:

```bash
npm run vantage:console-analyze
```

## Pick a role (console-skill mapping)

| Role | When | Tortuca focus | Gate |
| --- | --- | --- | --- |
| reverse | Architecture / boot confusion | `drive-world/src`, `flight-nemulator/src` | docs + small spike only |
| backend | Build / env / bundle break | `games-hub`, `vantage-games/scripts` | `npm run build` in hub |
| graphics | Visual wow, landmarks | tiers doc, Kenney, BW cinematic | `test:battleworld-art` if touched |
| sound | BGM/SFX | drive-world audio hooks | smoke |
| controller | Pad, touch, landscape | `controls.json`, game-input | playtests |
| physics | Feel tuning | flight + drive params | playtests |
| levels | Roads, globe, districts | build-world, build-city | playtests |
| mod | Flags, slices | `VITE_*`, game-finish id | slice report |
| saves | Autosave | localStorage modules | manual + playtest |
| anywhere | Deploy vantagegames1 | `VANTAGE_GAMES_DEPLOY.md` | `smoke:vantagegames1` |
| tester | Regression | puppeteer scripts | `test:flight-nemulator`, CN smoke |

## Ship rules

- **Scope:** City Nights + Battleworld only until PRODUCT_VISION PV-4 green.
- **No** PS2 ISO, BIOS, or PS2Recomp commits in Tortuca.
- **No** weakening Iris guardrails in `netlify/functions` unless scoped.
- After meaningful work: update `STATE.md` phase + blockers; answer or append questions doc.

## Play URL

https://vantagegames1.netlify.app — base dir **`vantage-games`**, not repo root.