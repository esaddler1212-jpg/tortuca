# Season 2 feel — ship note (2026-12-26)

## Shipped

- `camera-feel.ts`: nitro engage, hard brake (>42 mph → drop ≥14 with no throttle), curb proxy (yaw >52°/s @ >18 mph).
- Settings: **Camera shake**, **Motion blur**, **Nitro screen punch**, **Photo mode sensitivity** (More → Settings).
- `?cnDebug=1` console: `feel1`, `shake0/1`, `blur0/1`, `flash0`.

## Couch verify

1. Balanced preset, Vallejo → I-80.
2. Hold nitro (A / RT) — short forward cam punch + FOV (unchanged).
3. 50+ mph, release throttle — brake bump.
4. Hard turn at speed — light lateral shake (curb proxy).
5. Set shake/blur to 0 — effects off without reload.

## Gate

`npm run test:city-nights-complete` includes `check-camera-feel.mts`.