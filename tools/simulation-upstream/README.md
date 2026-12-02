# Simulation upstream (physics · terrain · VFX · nav)

Five reference toolchains for **PlayCanvas browser** games — **not vendored into the PWA**.

| Repo | Upstream |
|------|----------|
| Jolt Physics | [jrouwe/JoltPhysics](https://github.com/jrouwe/JoltPhysics) |
| Terrain3D | [TokisanGames/Terrain3D](https://github.com/TokisanGames/Terrain3D) |
| Effekseer | [effekseer/Effekseer](https://github.com/effekseer/Effekseer) |
| voxeltools | [arendvw/voxeltools](https://github.com/arendvw/voxeltools) |
| Recast & Detour | [recastnavigation/recastnavigation](https://github.com/recastnavigation/recastnavigation) |

## Bootstrap

```bash
npm run simulation-upstream:bootstrap
```

Refresh: `SIMULATION_UPSTREAM_PULL=1 npm run simulation-upstream:bootstrap`

Clones land in `upstream/` (gitignored). Catalog: [`catalog.json`](./catalog.json).

## Safety

Before trusting a fresh upstream on your workstation, zip and run [MAYA Sentinel](../maya-sentinel/README.md) (`ai-surface` mode). CI only checks docs + catalog wiring (`npm run test:upstream-tools`).

## Tortuca map

See [`CHERRY_PICK.md`](./CHERRY_PICK.md) and [`docs/SIMULATION_UPSTREAM.md`](../../docs/SIMULATION_UPSTREAM.md).