# Roadmap & inspiration

Tracked ideas borrowed from other tools (see links below). Status is relative to **Pascal Dream Home** in `tools/pascal-dream-home`.

## Borrow list

| Idea | Inspired by | Target | Status |
|------|-------------|--------|--------|
| Brief step as **chat** (plain language → layout) | [Plancio](https://plancio.com/en/), [Maket](https://www.maket.ai/) | Wizard + optional Architect MCP | Planned |
| **WebGPU walk** with clear “preview needs GPU” messaging | [Luw.ai Studio](https://luw.ai/studio-ai/) | Preview step | Partial (WebGL tab default + Pascal WebGPU tab) |
| **Self-check** after generate (door swings, overlaps) | Luw.ai Archiagent validation | Post-generate audit panel | Planned |
| **No-account** flow + local project backup | [OpenPlan3D](https://openplan3d.com/), [Plan Your Layout](https://planyourlayout.com/) | JSON download + optional localStorage | Partial (JSON export) |
| Extra exports (**PDF / DXF**) from Pascal scene | OpenPlan3D, Planimity, TrueDraft | Export menu | Planned (via Pascal editor / CLI) |
| **Work / live** massing (studio + dwelling), not rack math | WH Planner / Waresify patterns reframed for live-work | `warehouse` property type | Shipped |
| **Tape-measure** style aisle / clearance readout in preview | [Tutelia](https://tutelia.io/en/layout-magazzino-3d/), FreeRoomPlanner | Studio ↔ living dimension overlay | Planned |
| **Architect** handoff for generative floor plans | [Pascal Architect](https://editor.pascal.app/docs/developers/mcp) skill | Preview → **Run Architect** (hosted MCP + `PASCAL_API_KEY`) | Optional paid |
| **Free OSS AI layout** | [FLOORA](https://github.com/AutodeskAILab/floora) (Apache-2.0) | Self-hosted `/api` + brief → plan DSL | Planned — see `docs/OSS_FREE_STACK.md` |
| **Free full editor fork** | [openPlan3D](https://github.com/laanlabs/openPlan3D) (MIT) | Interchange JSON / embed | Planned — see `docs/OSS_FREE_STACK.md` |
| Furnishing pass / catalog | Coohom, Homestyler | Out of scope for v0; editor/MCP | Backlog |
| Production homebuilder rules & options | [Higharc](https://www.higharc.com/product/studio) | Out of scope | Backlog |

## Work / live intent

The fourth property type (`warehouse` in code) is a **live-work** shell: open **studio / shop / office** volume plus an enclosed **living quarter** (bed, bath, kitchenette-style zone)—not pallet positions, WMS slots, or inventory density.

## Contributing

When you ship a row, move it to **Shipped** and link the PR. Keep this file the single roadmap for the tool.