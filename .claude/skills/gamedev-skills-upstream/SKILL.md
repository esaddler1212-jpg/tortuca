---
name: gamedev-skills-upstream
description: Use the cloned awesome-gamedev-agent-skills library from Tortuca. Bootstrap, cherry-pick, and PlayCanvas mapping.
---

# awesome-gamedev-agent-skills (upstream)

Apache-2.0 catalog: **79 skills** + router — [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills).

## Bootstrap

```bash
npm run gamedev-skills:bootstrap
# refresh: GAMEDEV_SKILLS_PULL=1 npm run gamedev-skills:bootstrap
```

Clone: `tools/awesome-gamedev-agent-skills/upstream/` (gitignored).

## Tortuca docs

- [`tools/awesome-gamedev-agent-skills/CHERRY_PICK.md`](../../tools/awesome-gamedev-agent-skills/CHERRY_PICK.md)
- [`docs/GAMEDEV_RESOURCES.md`](../../docs/GAMEDEV_RESOURCES.md)

## When to read upstream vs Tortuca skills

| Need | Read |
|------|------|
| IRIS, Netlify, guardrails | `.claude/skills/iris-*`, `tortuca-thin-auditor` |
| PlayCanvas City Nights juice | `city-nights-gamefeel` |
| Pick discipline / genre | upstream `router/SKILL.md` then `playcanvas-gamedev-router` |
| Engine-specific code | upstream skill **concepts only** — implement in `drive-world/` |

## Safety

Unfamiliar clones: `cherry-pick-os` → MAYA Sentinel before `npm ci`. No secrets in skills or findings.