# VantageGames — design (console-studio)

How the **family console** should play. Agents update this after owner answers in `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`.

## Player story

1. Open **vantagegames1** on a phone (landscape).
2. **Pick a game** on the title rail (keyboard, gamepad, or tap).
3. Play **City Nights** (explore + drive) or **Battleworld** (globe flight, superhero feel).
4. **◯ VantageGames** returns to launcher.

## Games (current targets)

### City Nights

| | |
| --- | --- |
| Feel | Explore Bay + street drive |
| Look | Semi-real night roads, denser props |
| Wow | TBD — map unlock / nitro / ghost PB |
| Input | Touch drive, landscape |

### Battleworld

| | |
| --- | --- |
| Feel | Arcade superhero flight (Spider-Man energy, flying not swinging) |
| Look | Blue sky, cloud deck, cinematic chase cam, Reach Hand landmark |
| World | Globe shell, homage cities |
| Wow | TBD — home city arrival / territory / wave |

## Files & menus (browser)

| surface | file |
| --- | --- |
| Launcher UI | `vantage-games/src/App.tsx` |
| Console tiles | `games-hub/src/main.ts`, `games-hub/src/games.ts` |
| Control schema | `console-studio/controls.json` |
| Build pipeline | `vantage-games/scripts/bundle-console.mjs` |

## Rebuild principles (from console-skill)

- **STATE + design** are single source for multi-day agent work.
- **Tester loop** before ship: playtest scripts = console-tester.
- **Controller** one schema → both shell and games where possible.
- **Anywhere** = Netlify couch bundle, not native PS2Recomp ports.

## Open design decisions

See `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`.