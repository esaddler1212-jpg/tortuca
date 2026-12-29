# Simulation upstream bootstrap — 2026-12-02

**Command:** `npm run simulation-upstream:bootstrap`  
**Catalog:** `tools/simulation-upstream/catalog.json`

## Cloned (shallow, local only — `upstream/` gitignored)

| Id | HEAD (at bootstrap) | Tortuca first use |
|----|---------------------|-------------------|
| jolt-physics | `33df8bc` | Vehicle feel notes vs Ammo |
| terrain3d | `69699ff` | Bay terrain LOD / shader ideas |
| effekseer | `b570008` | Nitro + super VFX export path |
| voxeltools | `bc84a41` | Freeway greybox → Kenney |
| recastnavigation | `9f4ce64` | Cop / traffic nav bake |

## Next implementation slices (suggested)

1. **Effekseer** — one nitro burst atlas → City Nights `nitro-zone-feel.ts` companion sprite
2. **Recast** — offline mesh from Vallejo spawn bbox → JSON path for one cop chase test
3. **Jolt** — research doc only unless WASM port is approved (Chromebook gate)

Cherry-pick rules: `tools/simulation-upstream/CHERRY_PICK.md` · portal doc `docs/SIMULATION_UPSTREAM.md`.