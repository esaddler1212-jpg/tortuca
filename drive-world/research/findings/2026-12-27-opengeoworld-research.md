# OpenGeoWorld research (Urban Geo Analytics)

**Source:** [perezjoan/opengeoworld](https://github.com/perezjoan/opengeoworld) (MIT, v1.3.0) · [Live demo](https://urbangeoanalytics.com/opengeoworld/) · Engine: [Relief.js](https://github.com/perezjoan/reliefjs) (three.js + Rapier WASM + VRM)

Tortuca has **no prior OpenGeoWorld references**. This note maps the project to **City Nights** (`drive-world/`, PlayCanvas + authored Bay) and lists safe cherry-picks.

## What it is

Browser-only **research stack**: pick any lat/lon + radius (100 m–1 km), fetch parallel **open geodata** (OSM vector tiles, national agencies where available, AWS terrain tiles, Esri imagery, JRC population grids), decode in JS (MVT protobuf, GeoTIFF range reads, WFS JSON), mesh a walkable city, export GLB/GeoJSON/3D Tiles, then **walk or drone** in an embedded Relief.js world. Static hosting only — data stays in the visitor’s browser (IndexedDB for built places).

Representative build times (README): ~500 buildings @ 300 m in 4–6 s; ~5.7k buildings @ 1 km in ~8 s (laptop).

## Architecture (simplified)

```
apps/web (vanilla JS)          apps/world (Next static → Relief.js)
─────────────────────          ───────────────────────────────────
data.js → fetch providers      place.ts → read IndexedDB GLB
mesh.js → three.js meshes      Rapier colliders + VRM avatar + drone
roads.js, facades.js, roofs    traffic animated in world + preview
export.js → GLB / GeoJSON      minimap ← postMessage player pose
place-store.js → IndexedDB
```

Key modules worth skimming if cherry-picking algorithms (not engines):

| Module | Idea |
|--------|------|
| `apps/web/src/data.js` | Provider fan-out + fallbacks |
| `apps/web/src/mesh.js` | Local ENU frame, terrain quays, building extrusion |
| `apps/web/src/roads.js` | Road ribbons draped on terrain; bridge decks |
| `apps/web/src/facades.js` + `assets/facades/` | Regional procedural materials (no real building photos) |
| `apps/web/src/traffic.js` | Lane/sidewalk placement + animation |
| `apps/web/src/app.js` | `trafficFor`, `parkCrowd`, GHS-POP density curve |
| `apps/web/src/geo.js` | Drive side, facade region, tropical trees |

## Crowd & traffic (high ROI for CN)

OpenGeoWorld derives **walker/car caps from GHS-POP 2025** (COG GeoTIFF on AWS, HTTP range reads — ~0.1–1.2 MB per place):

- Density blend: geometric mean of 90th percentile inside radius vs mean within 1.5 km (with floor so parks in cities still get people).
- Caps: walkers ≈ `1100 × min(1, density/14000)^1.6`, cars ≈ `400 × min(1, density/14000)^1.25` (halved on phones).
- Hard limits: ≤1 walker per 6 m sidewalk, ≤1 car per 25 m lane.
- Placement weights: segment length × road class × `0.2 + √(local_density/14000)`; entities follow viewer (not a full city sim).

**City Nights today:** hub box-cars on square loops (`hub-street-traffic.ts`), freeway drones (`freeway-traffic-drones.ts`), fixed counts from `bayQualityPreset` — no population model, no sidewalk walkers.

**Port ideas (PlayCanvas, authored hubs — not full OSM):**

1. Map each `CITY_HUBS` entry to a **hand-tuned density tier** (Vallejo suburban, SF core, etc.) using the same power curves as OGW but constants in `shared/agentGuardrails.ts` or `vice86-density.ts`.
2. Weight **sidewalk crowd** spawns along hub polylines by tier × edge length (when `cursor/sidewalk-crowd` or equivalent lands).
3. Cap cars/walkers per hub from tier instead of flat `carsPerHub`.

## Roads & buildings (medium ROI)

- **Narrow estimated roads** between tight building frontages (OGW shrinks class-based 6 m roads when wall clearance &lt; width). CN uses authored blocks + Kenney kits — could apply when generating procedural side streets off hub splines.
- **Provenance flags** (`measured | mapped | estimated | generated`) on exports. Useful if Tortuca ever ships a “data honesty” debug panel or GeoJSON export for education — not needed for couch wow.
- **GHS-BUILT-H** height inference for footprint-only OSM buildings — irrelevant while Bay stays hand-placed; note for a hypothetical “import real block” experiment only.

## Data & ops (low ROI for Netlify game)

- Client-side OSM/IGN pipeline conflicts with **IRIS auth**, cost caps, and **fixed Bay fantasy map** — do not wire live Overpass/Nominatim into the PWA without product approval and rate-limit design.
- **IndexedDB place cache** pattern is instructive for offline “photo mode stills” or couch builds, not multiplayer.
- **3D Tiles / geoid export** — out of scope for PlayCanvas shipping build.

## Engine stack — do not vendor

| OpenGeoWorld | City Nights |
|--------------|-------------|
| three.js + Relief.js + Rapier | PlayCanvas + Ammo |
| VRM low-poly avatar + drone | Car chase / waymo / flight |
| Runtime GLB from OSM | CC0 + procedural + `build-*` kits |

Replacing PlayCanvas with Relief.js would be a **new game**, not a Season 2 slice. Treat OGW like [openworldjs](https://github.com/simon-li/openworldjs): **algorithms and discipline**, not runtime swap.

## License & hygiene

- Repo: **MIT**. Relief.js MIT (fork of oncyber **awe** MIT). Data layers carry ODbL / Etalab / CC BY — only matters if you ship their fetchers or redistribute facade tiles (`apps/web/assets/facades/`).
- Before cloning for deep diff: zip + [MAYA Sentinel](https://github.com/MAYA-Platform/MAYA-Sentinel) per `AGENTS.md` (large monorepo, generated assets).

## Recommended next steps (Tortuca)

| Priority | Action | Owner |
|----------|--------|-------|
| P1 | Live demo pass: Paris 300 m + Marfa 300 m with **People and traffic** on — note FPS + feel vs CN at Vallejo dusk | Couch / Craft (`CITY_NIGHTS_CRAFT_ANYTHING.md`) |
| P2 | Spec **hub density tiers** + spawn caps inspired by `trafficFor` (constants only, no GHS fetch in v1) | `hub-street-traffic.ts` / sidewalk crowd slice |
| P3 | Optional spike branch: range-read GHS-POP for **one** SF hub lat/lon in a dev-only `?cnGeoDebug=1` tool — never default Netlify | Agent experiment |
| — | Do **not** merge `packages/engine` or full `apps/web` into `drive-world/` | — |

## Related Tortuca docs

- [`docs/CITY_NIGHTS_OPEN_WORLD_TIERS.md`](../../../docs/CITY_NIGHTS_OPEN_WORLD_TIERS.md) — parity vs Battleworld
- [`docs/third-party/OPENWORLDJS_FILEMAP.md`](../../../docs/third-party/OPENWORLDJS_FILEMAP.md) — prior open-world cherry-pick map
- [`docs/SIMULATION_UPSTREAM.md`](../../../docs/SIMULATION_UPSTREAM.md) — Recast/nav for traffic lanes (complements OGW placement math)
- [`docs/CITY_NIGHTS_CRAFT_ANYTHING.md`](../../../docs/CITY_NIGHTS_CRAFT_ANYTHING.md) — browser study workflow

## Out of scope

- Worldwide “any place on Earth” in City Nights product vision (Bay-first, game feel, CPM2 loop).
- Server-side tiling, API keys, or storing user-built cities on Netlify Blobs without privacy review.
- Cloning photo facade library (~250 regional tiles) — CN uses Tier 0 procedural + CC0 GLB path per `VISUAL_UPGRADE_TIERS.md`.