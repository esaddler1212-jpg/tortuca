# Cherry-pick — simulation upstream → PlayCanvas

**Rule:** Nothing here ships inside Netlify bundles unless ported to TypeScript/WASM with a license review. Godot Terrain3D and native Jolt are **reference only**.

## City Nights (`drive-world`)

| Upstream | Port target | First slice |
|----------|-------------|-------------|
| **Jolt Physics** | Compare to Ammo vehicle in `vehicle.js` | Document friction / suspension targets in `research/findings/` |
| **Recast** | Cop chase + hub AI | Offline bake nav mesh from Bay height samples → path hints (`openworldjs/ground-snap.ts`) |
| **Terrain3D** | Hills / Marin fog read | Shader + LOD ideas for `regional-weather.ts` / terrain strips — no Godot import |
| **Effekseer** | Nitro / heat / crash | Export burst FX as sprite sheets → `vehicle-debris-vfx.ts` |
| **voxeltools** | Blockout before Kenney | Greybox freeway interchanges → replace with Kenney roads pass |

## Battleworld (`flight-nemulator`)

| Upstream | Port target | First slice |
|----------|-------------|-------------|
| **Effekseer** | Super / pair-boss juice | Replace grey `vfx.ts` rings with authored bursts |
| **voxeltools** | District blockouts | Pre-Kenney skyline layout for `build-city-kenney.ts` slots |
| **Recast** | Drone swarm paths | Optional: 2D nav on globe tangent plane |

## Agent workflow

1. `npm run simulation-upstream:bootstrap`
2. Read upstream README in `upstream/<id>/`
3. Write a **one-page** finding under `drive-world/research/findings/` or `flight-nemulator/research/findings/` with **PlayCanvas-only** port plan
4. Implement smallest slice in TS; run `npm run test:os`

## Do not

- Submodule these into `public/` or commit full trees
- Replace PlayCanvas with Godot/Unreal for VantageGames couch path without owner call
- Paste upstream secrets or large binaries into Iris memory