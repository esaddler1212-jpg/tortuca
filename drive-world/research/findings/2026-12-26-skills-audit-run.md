# Skills audit run — 2026-12-26

Agent pass after PR #194 skills merge. Canonical checklist: [`docs/CITY_NIGHTS_SKILLS_AUDIT.md`](../../../docs/CITY_NIGHTS_SKILLS_AUDIT.md).

## Automated

| Gate | Result |
|------|--------|
| `drive-world` build | Pass |
| `test:wiring` | Pass |
| `npm run test:city-nights-complete` | Pass (includes skills-doc check) |
| `npm run test:os` | Pass |

## Doc rework

- `CITY_NIGHTS_SKILLS_AUDIT.md` (new master)
- `DRIVE_WORLD_STATUS.md`, `CITY_NIGHTS_PLAYBOOK.md`, `drive-world/CLAUDE.md` — skill-first
- `CITY_NIGHTS_AUDIT.md` — Pass 5 pointer; historical passes preserved
- `GAME_FINISH_PROGRAM.md` — Season 2 routing

## Season 2 top 3 (implementation)

1. Camera bump/shake on nitro + hard brake (`city-nights-gamefeel`)
2. Settings sliders: motion blur, shake, screen flash
3. `cnDebug` feel toggles (deepnight-style Options)

## Couch

Owner: 15-min funnel per `CITY_NIGHTS_CONSOLE_FEEL.md`; file follow-up with `tortuca-playtest-report` template.