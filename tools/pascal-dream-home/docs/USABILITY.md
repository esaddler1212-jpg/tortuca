# Usability audit (Dream Home)

Last reviewed with **main** after Architect + property-type picker (#183).

## What works today

| Flow | Status |
|------|--------|
| Choose property type (home, apartment, condo, work/live) | Cards on step 1; chips on brief + preview |
| Brief → procedural massing → JSON download | Shipped |
| WebGPU 3D preview | Works on GPU browsers; hint when WebGPU missing or SwiftShader |
| Pascal Architect (hosted MCP) | Needs `PASCAL_API_KEY` in `.env.local`; fallback copy for Cursor MCP |

## Run locally

```bash
cd tools/pascal-dream-home
npm ci
npm run dev    # http://localhost:3004
npm test
npm run build  # production typecheck + bundle
```

## Known limits

- **Not wired into Tortuca Netlify PWA** — standalone tool under `tools/`; deploy separately or run locally.
- **3D preview** needs WebGPU (Chrome/Edge/Safari with GPU). Cloud VMs and CI often show a blank canvas; JSON export and Architect handoff still work.
- **Architect** uses Pascal credits; without a server API key the wizard shows setup steps only.
- **After changing property type on preview**, re-run Architect if you already queued a turn (brief/massing must match).

## Troubleshooting

| Symptom | What to do |
|---------|------------|
| Blank 3D viewport | Read the amber WebGPU banner; export JSON or use Architect |
| Run Architect disabled | Add `PASCAL_API_KEY` to `.env.local` and restart `npm run dev` |
| `next build` workspace warning | Tool sets `turbopack.root` to this folder; run commands from `tools/pascal-dream-home` |
| Port 3004 in use | `npm run dev -- --port 3005` |

## Quality gates

- `npm test` — scene generation for all property types + Architect brief formatting
- `npm run build` — must pass before deploy (TypeScript includes app code, excludes `*.test.ts`)