---
name: city-nights-gamefeel
description: Juice and camera feedback for City Nights (PlayCanvas). Use after a mechanic works but feels flat, or when tuning nitro, chase cam, collisions, brakes, and post FX.
---

# City Nights game feel (PlayCanvas)

Engine: **PlayCanvas** + Ammo in `drive-world/`. Cherry-pick **ideas**, not Haxe/Heaps code.

## References (clone locally)

| Source | Bootstrap | What to read |
|--------|-----------|--------------|
| deepnight/gamefeel | `bash tools/reference/deepnight-gamefeel/bootstrap.sh` | `upstream/src/game/Options.hx`, `Camera.hx`, `Hero.hx` |
| awesome-gamedev game-feel | `npm run gamedev-skills:bootstrap` | `upstream/skills/disciplines/game-feel/SKILL.md` |

## Already shipped in Tortuca

| Feel | Where |
|------|--------|
| Speed motion blur (road/sides; car sharp) | `driving-motion-blur-effect.ts`, `wet-road-reflections.ts`, `game-loop.ts` |
| Wet road + SSR | `wet-road-ssr-effect.ts` |
| Chase cam bob | `chaseCameraBobOffset` in `camera-profiles.ts` |
| Dusk emissives / exposure | `day-night-cycle.ts`, `night-emissive.ts` |
| Engine audio vs mph | `game-loop.ts` / `game-audio.ts` |

## High-ROI next hooks (drive-world)

Implement from **one** event at a time; add `cnDebug` toggles like deepnight `Options`:

1. **Camera bump / shake** on nitro engage, hard brake, curb scrape — decay offsets on chase cam (see `Camera.bump` / `shakeS` in gamefeel).
2. **Brief FOV pulse** on nitro — `camBumpZoom` pattern; keep subtler than platformers.
3. **Trauma tiers** — map small/medium/large from upstream `game-feel` skill; avoid hit-stop in multiplayer/time-trial unless requested.
4. **Accessibility** — settings sliders for shake strength, motion blur, flash (reuse `game-settings.ts`).

Touch **camera** in `camera-profiles.ts` and **post** in `wet-road-reflections.ts`; do not couple juice to Bullet collision bodies except knockback already owned by vehicle scripts.

## Verify

```bash
cd drive-world && npm run build
cd drive-world && npm run test:playtest   # CHROME_PATH required
npm run test:os                           # before Tortuca PR
npx tsx scripts/check-city-nights-skills-audit.mts
```

**Audit checklist:** [`docs/CITY_NIGHTS_SKILLS_AUDIT.md`](../../docs/CITY_NIGHTS_SKILLS_AUDIT.md).

Couch / family evidence: `tortuca-playtest-report` skill → `drive-world/research/findings/`.

## Out of scope

- Embedding deepnight or Godot runtimes in Alfred PWA
- CC0-violating art from random GitHub topic repos
- Weakening Iris guardrails (`iris-guardrails` skill)