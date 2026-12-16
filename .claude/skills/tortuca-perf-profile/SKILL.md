---
name: tortuca-perf-profile
description: Browser perf pass for IRIS Alfred shell, City Nights (Bay quality), or Battleworld graphics tier.
---

**IRIS / Alfred (Netlify PWA)**

1. After bundle changes, run `npm run build` and note `vendor-react`, `index-*.js`, `vendor-leaflet` sizes.
2. First paint: home command deck + K.A.R.A. orb; confirm orb pauses in background tabs (`document.hidden`).
3. Open **Vitals** once — Pulse/Leaflet should load lazily; idle prefetch should reduce tab flash.
4. iPad / older Chromebook: check module tab transitions (`prefers-reduced-motion`, `contain` on `.hud-glass`).
5. See [`docs/OS_SMOOTH_FULL_AUDIT_2026-12.md`](../../docs/OS_SMOOTH_FULL_AUDIT_2026-12.md).

**City Nights**

1. Settings → Bay quality: test **Chromebook**, **Balanced**, **Lush / Console TV**.
2. Note traffic, coastal weather, fuel toggles; measure hitch near Vallejo hub (streaming).
3. Check freeway lamp cap in `build-world.ts` / audit doc; avoid new per-frame allocations in `game-loop.ts`.
4. Document in findings: fps feel, draw-call concerns, recommended default for boys console.

**Battleworld**

1. Graphics quality Medium/High; orbit rim once; note quality probe outcome.
2. Kenney/worldgacha optional installs — do not commit gitignored GLB blobs.

Never ship secrets or student PII in perf logs.