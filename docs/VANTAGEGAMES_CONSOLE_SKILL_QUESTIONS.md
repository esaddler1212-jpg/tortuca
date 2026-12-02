# VantageGames — questions after console-skill analysis

Answer these to **rewrite** how vantagegames1 works (launcher, build, agent roles).
North star: [`PRODUCT_VISION.md`](./PRODUCT_VISION.md).

## Generated

_Last run: 2026-12-02T02:03:35.257Z_

1. Play anywhere: is **phone landscape only** the ship target, or also Steam Deck / iPad portrait off?
2. Tester loop: should every deploy run **burst screenshots** (PLAYTEST_BURST) as a release gate?
3. Saves: keep **device-local only** on vantagegames1, or add optional Alfred lattice sync?
4. Wow moments (PRODUCT_VISION): pick one locked QA shot per game for console-tester acceptance?
5. Globe: one stylized Battleworld planet vs Earth-like — does console-levels treat districts as “levels”?
6. Console shell: merge **games-hub** and **vantage-games** launchers into one STATE-driven flow?
7. Physics: Spider-Man **lock-on** vs open soar — which drives camera + input schema in controls.json?
8. Sound: ship with **muted BGM** until CC0 tracks land, or block deploy on missing audio tier?
9. Mod layer: env-only (`VITE_*`) vs in-game **cheat/mod menu** for family tuning?

## Framework (fixed — confirm alignment)

11. Do we treat **games-hub** as `console-anywhere` packaging and **vantage-games** as the family-facing distro only?
12. Should agents always read/write `vantage-games/console-studio/STATE.md` at session start (console-reverse pattern)?
13. Are **Trustfund** and Alfred APIs out of scope until PV-4 is green on production?
14. Who owns **controls.json** — one couch preset for both games or per-game overrides?
15. For the reference **stone hand** look: accept procedural spike until Kiln GLB, or gate BW on art?

## Role gaps (from latest analyze)


Re-run: `npm run vantage:console-analyze`