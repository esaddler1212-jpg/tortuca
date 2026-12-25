# VantageGames rewrite — console-skill framework

**Goal:** Rebuild how **vantagegames1** works using the [console-skill](https://github.com/Jakeschincariol/console-skill) **method** (eleven specialists, shared state, tester loop) — **not** PS2 disc ports.

## What console-skill is

| piece | purpose |
| --- | --- |
| 11 `SKILL.md` agents | Reverse, backend, graphics, sound, pad, physics, levels, mod, saves, anywhere, tester |
| Python CLI tools | ISO/ELF/VAG/pnach — for **PS2Recomp** workspaces only |
| `console/STATE.md` + `design.md` | Long-running port memory |

**Tortuca stays browser PlayCanvas.** We import **roles + STATE pattern + controls schema + gates**, vendored under `tools/console-skill/`.

## What we have today (pre-rewrite)

```mermaid
flowchart LR
  VG[vantage-games launcher] --> Bundle[bundle-console.mjs]
  Bundle --> Hub[games-hub build:all]
  Hub --> CN[drive-world dist]
  Hub --> BW[flight-nemulator dist]
  CN --> Site[Netlify vantagegames1]
  BW --> Site
```

| layer | today | gap vs owner vision |
| --- | --- | --- |
| Launcher | Two UIs (`vantage-games` + `games-hub`) | Unify couch copy + STATE-driven “phase” |
| Controller | Gamepad in hub; per-game touch | Single `controls.json` contract |
| Graphics | Procedural + optional Kenney on deploy | CC0 not guaranteed without env |
| Tester | Puppeteer playtests | No screenshot gate on every ship |
| Anywhere | Netlify static only | Phone landscape assumed, not enforced in build |

## Target architecture (post-rewrite)

```mermaid
flowchart TB
  subgraph studio [console-studio]
    STATE[STATE.md]
    DESIGN[design.md]
    CTRL[controls.json]
    ANALYSIS[analysis-latest.md]
  end
  subgraph agents [Eleven Tortuca roles]
    R[reverse / architect]
    T[tester]
    C[controller]
    A[anywhere deploy]
  end
  studio --> agents
  agents --> Hub[games-hub]
  agents --> CN[drive-world]
  agents --> BW[flight-nemulator]
  Hub --> VG[vantage-games bundle]
  VG --> Netlify[vantagegames1]
```

### Layer map

| console-skill | VantageGames responsibility | Primary owner agent |
| --- | --- | --- |
| reverse | Map boot, game loop, vision alignment | Skyring + Nightshift leads |
| backend | `build:all`, env flags, Netlify | Gatekeeper |
| graphics | Visual tiers, landmarks, GLB | Kiln |
| sound | SFX/BGM CC0 | Nightshift / Kiln |
| controller | `controls.json` → input modules | Gatekeeper |
| physics | Drive + flight tuning | Nightshift / Skyring |
| levels | Districts, globe, roads | Nightshift / Skyring |
| mod | `VITE_*`, finish slices | Game finish program |
| saves | localStorage autosave | Skyring |
| anywhere | Deploy + couch smoke | Gatekeeper |
| tester | `test:smoke`, `test:playtest`, analyze | Gatekeeper |

### New commands

```bash
npm run console-skill:bootstrap      # clone upstream skills/tools (local)
npm run vantage:console-analyze      # role inventory + question doc
```

### Agent entry

Use `.claude/skills/vantage-console-studio/SKILL.md` at start of Vantage work. Always read:

1. `vantage-games/console-studio/STATE.md`
2. `vantage-games/console-studio/design.md`
3. `docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md` (owner backlog)

## Rebuild phases

| Phase | Outcome | verify |
| --- | --- | --- |
| **0** | Bootstrap + analyze (this PR) | `vantage:console-analyze` |
| **1** | One launcher story; hub + vantage copy from `design.md` | manual couch |
| **2** | `controls.json` drives documented defaults in both games | playtests |
| **3** | Tester = deploy gate + optional burst PNG | CI / smoke |
| **4** | Visual tier 4+ on production env | vantagegames1 screenshot QA |
| **5** | STATE updated each game-finish slice | `game-finish:report` |

## Owner vision fit (merged main)

Already on `main` from prior PRs:

- Phone landscape, CN explore + drive, BW globe + cinematic flight
- See `docs/PRODUCT_VISION.md`, `docs/BATTLEWORLD_CINEMATIC_REFERENCE.md`

console-skill **accelerates discipline**, not art: procedural hand remains until Kiln ships GLB.

## Owner answers

[`VANTAGEGAMES_OWNER_DECISIONS.md`](./VANTAGEGAMES_OWNER_DECISIONS.md) — drives phases 1+.

## Related docs

- [`tools/console-skill/CHERRY_PICK.md`](../tools/console-skill/CHERRY_PICK.md)
- [`docs/VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md`](./VANTAGEGAMES_CONSOLE_SKILL_QUESTIONS.md)
- [`docs/VANTAGE_GAMES_DEPLOY.md`](./VANTAGE_GAMES_DEPLOY.md)
- [`docs/COUCH_QA_WOW_SHOTS.md`](./COUCH_QA_WOW_SHOTS.md)