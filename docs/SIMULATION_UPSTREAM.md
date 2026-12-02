# Simulation upstream (Jolt · Terrain3D · Effekseer · voxeltools · Recast)

Loaded for **local agent + workstation** use. VantageGames on Netlify stays **PlayCanvas + Ammo** today.

## Bootstrap

```bash
npm run simulation-upstream:bootstrap
```

## What each repo is for

| Tool | Why Tortuca cares |
|------|-------------------|
| [JoltPhysics](https://github.com/jrouwe/JoltPhysics) | Modern rigid-body reference; compare car feel vs Ammo |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) | Large-world terrain UX (Godot) → inspire Bay height + fog |
| [Effekseer](https://github.com/effekseer/Effekseer) | Author particles once; export for web sprites/mesh FX |
| [voxeltools](https://github.com/arendvw/voxeltools) | Fast voxel blockouts before CC0 GLB pass |
| [recastnavigation](https://github.com/recastnavigation/recastnavigation) | Navmesh for AI traffic, cops, flying drone lanes |

## PlayCanvas port map

- **Physics:** keep Ammo in City Nights unless a WASM Jolt experiment is scoped and bench-tested on Chromebook.
- **Terrain:** continue `hillOffsetM`, Kenney roads, openworldjs cherry-pick — Terrain3D informs LOD/shader only.
- **VFX:** Effekseer → texture atlases + `game-loop` burst hooks (see [`COUCH_QA_WOW_SHOTS.md`](./COUCH_QA_WOW_SHOTS.md)).
- **Nav:** Recast offline bake → JSON polylines consumed by TS (no native plugin in browser).

Cherry-pick checklist: [`tools/simulation-upstream/CHERRY_PICK.md`](../tools/simulation-upstream/CHERRY_PICK.md).

## Related

- [`UPSTREAM_GAME_TOOLCHAIN.md`](./UPSTREAM_GAME_TOOLCHAIN.md) — ACE-Step, OpenGame, Summer Engine
- [`docs/third-party/OPENWORLDJS_FILEMAP.md`](./third-party/OPENWORLDJS_FILEMAP.md) — terrain skip list