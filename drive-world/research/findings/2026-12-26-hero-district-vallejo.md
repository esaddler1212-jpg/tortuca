# Hero district — Vallejo estate (Tier 0)

## What changed

Procedural **hero read** at `HERO_VALLEJO_ESTATE` (500, 900): garage door + sign emissives, pump canopy glow, driveway string lights, harbor fill toward taco truck (495, 985). Taco awnings join `applyNightEmissive` dusk curve.

No new GLBs — CC0 procedural only.

## Couch wow pass

1. Settings → **Lush nights** or **Console / TV**; coastal weather **on**.
2. Spawn / safehouse; wait for **dusk** (HUD time or ~in-game evening).
3. Stand on driveway facing **hero sign** + string lights; taco glow down the block.
4. Optional vista: **Vallejo waterfront** (`lacamas-vallejo`) — park under 14 mph for orbit cam.
5. Photo mode **P** — exposure slider in Settings.

## Optional Tier 1

`bash tools/gamedev-resources/install-free-packs.sh --city-glb` for Kenney ring at estate anchor.

## Gate

`scripts/check-hero-district-vallejo.mts` (via `check-art-district-manifest`).