# City Nights (PlayCanvas)

Bay night driving in `drive-world/`. Standalone Netlify app — not Iris auth.

## Agent skills (read before coding)

| Skill | When |
|-------|------|
| [`.claude/skills/playcanvas-gamedev-router`](../.claude/skills/playcanvas-gamedev-router/SKILL.md) | Any feature, polish, or unsure which doc to use |
| [`.claude/skills/city-nights-gamefeel`](../.claude/skills/city-nights-gamefeel/SKILL.md) | Camera, post FX, nitro, blur, shake, accessibility |
| [`.claude/skills/tortuca-playtest-report`](../.claude/skills/tortuca-playtest-report/SKILL.md) | Couch QA write-ups |
| [`.claude/skills/game-finish`](../.claude/skills/game-finish/SKILL.md) | Slice reporting (program complete; Season 2 = audit doc) |

**Audit:** [`docs/CITY_NIGHTS_SKILLS_AUDIT.md`](../docs/CITY_NIGHTS_SKILLS_AUDIT.md)

## Commands

```bash
npm ci
npm run build          # tsc + vite
npm run test:wiring
npm run test:smoke     # CHROME_PATH; uses port 4173
npm run test:playtest
npm run test:tokyo
```

Repo gate: from Tortuca root, `npm run test:os`.

## References (local clone, gitignored)

```bash
npm run gamedev-skills:bootstrap   # awesome-gamedev-agent-skills
npm run gamefeel:bootstrap         # deepnight/gamefeel (Options.hx, Camera.hx)
```

## Key modules (feel)

| System | Files |
|--------|--------|
| Day/night | `day-night-cycle.ts` |
| Emissives | `night-emissive.ts` |
| Wet + blur post | `wet-road-reflections.ts`, `wet-road-ssr-effect.ts`, `driving-motion-blur-effect.ts` |
| Camera | `camera-profiles.ts` |
| Loop | `game-loop.ts` |

## Guardrails

[`AGENTS.md`](../AGENTS.md) for Iris/shared code. Game-only: no secrets in client; match `game-settings.ts` patterns.

## Other docs

[`CITY_NIGHTS_PLAYBOOK.md`](../docs/CITY_NIGHTS_PLAYBOOK.md) · [`VISUAL_UPGRADE_TIERS.md`](../docs/VISUAL_UPGRADE_TIERS.md) · [`UPSTREAM_GAME_TOOLCHAIN.md`](../docs/UPSTREAM_GAME_TOOLCHAIN.md)