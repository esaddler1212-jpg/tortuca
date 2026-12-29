# City Nights — status

_Product name **City Nights**; code in `drive-world/` (PlayCanvas + Ammo + React HUD). Save **v9** (`drive-world-progress-v5`)._

**Audit (agents):** [`CITY_NIGHTS_SKILLS_AUDIT.md`](./CITY_NIGHTS_SKILLS_AUDIT.md) · **Owner playbook:** [`CITY_NIGHTS_PLAYBOOK.md`](./CITY_NIGHTS_PLAYBOOK.md)

## Agent workflow

1. Read [`.claude/skills/playcanvas-gamedev-router`](../.claude/skills/playcanvas-gamedev-router/SKILL.md).
2. For juice/camera/post → [`.claude/skills/city-nights-gamefeel`](../.claude/skills/city-nights-gamefeel/SKILL.md).
3. `npm run gamedev-skills:bootstrap` · `npm run gamefeel:bootstrap` on the workstation.
4. Before PR: `cd drive-world && npm run build` and repo `npm run test:os`.

## Shipped

| Area | Notes |
|------|--------|
| Onboarding | Waymo intro → starters → Vallejo taco + landmark opens the Bay |
| Driving | Nitro, gamepad/touch, chase / cockpit / drone / vista / garage interior |
| Atmosphere | **Day–night** cycle, **dusk emissives**, **wet road** + SSR post, **motion blur** (car sharp in chase) |
| Fleet | Kenney CC0 GLBs + regions, parking, homage, Tokyo FF tribute fleet |
| World | Freeways, hubs, streaming, drones + hub traffic, regional fog, coastal rain |
| Loops | Parking, ghosts, heat chaser, courier, dyno, sideshows, photo mode |
| HUD | Drive / Map / Cars / More; minimap; nav; CC0 playlist + ACE bed option |
| Saves | Local + throttled cloud sync key; JSON import/export |
| QA | `test:smoke`, `test:playtest`, `test:tokyo` in CI; game-finish **cn-d01–d10** done |
| Skills | `city-nights-gamefeel`, `playcanvas-gamedev-router`, `gamedev-skills-upstream` (PR #194) |

## Season 2 (open)

| Item | Skill |
|------|--------|
| Camera bump/shake (nitro, brake, curb) | **Shipped** — `camera-feel.ts` |
| Feel toggles in Settings (blur / shake / flash) | **Shipped** — More → Settings |
| `cnDebug` feel A/B (`feel1`, `shake0/1`, …) | **Shipped** — `?cnDebug=1` |
| Draw calls / Chromebook VRAM | `tortuca-perf-profile` |
| `game-loop.ts` modular split | Small PRs via router |
| Vitest on pure modules | — |
| Tier 1–5 GLB/PBR installs | [`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) |

Deploy: [`CITY_NIGHTS_DEPLOY.md`](./CITY_NIGHTS_DEPLOY.md) · Legacy passes: [`CITY_NIGHTS_AUDIT.md`](./CITY_NIGHTS_AUDIT.md)