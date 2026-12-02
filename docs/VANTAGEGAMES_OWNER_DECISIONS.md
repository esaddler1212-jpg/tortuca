# VantageGames — owner decisions (console-skill rewrite)

Captured **Dec 2026** from owner answers. Agents treat this as binding unless owner updates it.

| # | Question | Decision |
|---|----------|----------|
| 1 | Ship targets | **Both** — phone landscape **and** Steam Deck / iPad (portrait OK off phone-primary) |
| 2 | Burst screenshots every deploy | **No** — not a required gate |
| 3 | Saves | **Both** — offline-first on vantagegames1 **plus** optional Alfred lattice when signed in |
| 4 | Locked wow QA shot per game | **Yes** — see [`COUCH_QA_WOW_SHOTS.md`](./COUCH_QA_WOW_SHOTS.md) |
| 5 | Globe / districts | **Districts = levels** — Fortnite-style: full access to districts, **roster charters tied to district** |
| 6 | One launcher flow | **Yes** — merge **games-hub** shell + **vantage-games** distro (single entry) |
| 7 | Battleworld feel | **GTA if you could fly** (or swing) — open aerial chaos, not menu lock-on |
| 8 | BGM on deploy | Owner unsure → **default:** SFX always; BGM when CC0 pack present, **never block deploy** for missing BGM |
| 9 | Mod / tuning | **Both** — `VITE_*` flags **and** in-game family tuning menu (when enabled) |
| 10 | Hub vs vantage packaging | **Solo use / easiest access** — one URL, console shell at `/console/`, root redirects there |
| 11 | STATE.md each agent session | **Yes** (implied) |
| 12 | Trustfund / Alfred scope | **Yes** — stay out until PV-4 green on production |
| 13 | controls.json | **One file**, per-game sections (`city_nights`, `battleworld`) |
| 14 | Reach Hand art | **Procedural OK** until Kiln GLB; do not gate ship on hand mesh |

## Feel notes (Battleworld)

- **Not** Spider-Man lock-on combat.
- **Is** GTA-scale freedom at altitude: boost, swoop, blast through districts you “own” on the roster.
- Swing is a **nice-to-have** later slice; flight is primary.

## Districts (Fortnite-inspired)

Each homage district is a **level**: drop in, fly the charter roster for that district, territory/wave loops stay. Globe connects districts; no gating wall between regions once tutorial clears.

## Sound (plain language for #8)

Games always have **driving/flight SFX**. **Music** is optional frosting from CC0 installs (`INSTALL_VISUAL_ASSETS`). Shipping without a soundtrack is fine; we add BGM when packs land, not a deploy blocker.