# City Nights — playbook

Night-driving app (`drive-world/`, Netlify **citynights**). No Google sign-in. Optional cloud save (sync key in Settings).

## Agents (read first)

| Step | Resource |
|------|----------|
| Route work | [`.claude/skills/playcanvas-gamedev-router`](../.claude/skills/playcanvas-gamedev-router/SKILL.md) |
| Feel / camera / post | [`.claude/skills/city-nights-gamefeel`](../.claude/skills/city-nights-gamefeel/SKILL.md) |
| Couch / family QA | [`.claude/skills/tortuca-playtest-report`](../.claude/skills/tortuca-playtest-report/SKILL.md) |
| Day slices (legacy done) | [`.claude/skills/game-finish`](../.claude/skills/game-finish/SKILL.md) |
| Full audit | [`CITY_NIGHTS_SKILLS_AUDIT.md`](./CITY_NIGHTS_SKILLS_AUDIT.md) |
| Upstream catalogs | `npm run gamedev-skills:bootstrap` · `npm run gamefeel:bootstrap` |

**Gate before merge:** `npm run test:os` (root) + City Nights workflow in [`.github/workflows/city-nights.yml`](../.github/workflows/city-nights.yml).

## Success bar (owner)

Play for **hours** without boot failures; core loops on; presets only change **load**, not which systems exist.

**Devices:** iPhone, iPad, Chromebook, desktop Chrome; Xbox Edge + controller → [`CITY_NIGHTS_CONSOLE_FEEL.md`](./CITY_NIGHTS_CONSOLE_FEEL.md).

## Feedback

[GitHub issues](https://github.com/esaddler1212-jpg/tortuca/issues/new?labels=city-nights&title=City%20Nights%20feedback) (`city-nights`) · in-game Settings → **Send feedback**.

## Privacy-light telemetry

Opt-out in Settings; `cn-tel-*` session length + preset + district — no account, no journal text.

## Music

Procedural radio + four OGG beds; ACE-Step on GPU: `npm run ace-step:bootstrap` → `npm run ace-step:city-nights`.

## Tokyo

Bay fleet + six regions → SFO gate → Haneda → 8 Tokyo landmarks → 8 FF tribute cars. `cd drive-world && npm run test:tokyo`.

## Visual couch pass

[`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) Tier 0 (presets) then Tier 1 `install-free-packs.sh --city-glb`.

## Engineering priority (Season 2)

1. **Feel** — cam bump/shake, accessibility toggles (`city-nights-gamefeel`).
2. **Performance** — Chromebook draw calls / hub hitch (`tortuca-perf-profile`).
3. **Art** — CC0 GLB tiers, facades (`GAMEDEV_RESOURCES.md`).

Peer notes: [`CITY_NIGHTS_PEER_COMPARISON.md`](./CITY_NIGHTS_PEER_COMPARISON.md).