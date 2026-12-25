# Iris Jarvis (isair) + World Monitor add-ons (A + B)

Shipped from [`IRIS_JARVIS_WM_DEEP_DIVE.md`](./IRIS_JARVIS_WM_DEEP_DIVE.md). **C** → [`IRIS_JARVIS_WM_DEFERRED.md`](./IRIS_JARVIS_WM_DEFERRED.md).

## A — Netlify / PWA

| Id | Feature | Where |
|----|---------|--------|
| J-A1 | Playbook recall gate | `shared/irisRecallGate.ts`, `ask.ts` |
| J-A2 | Opt-in room context lines | `ask.ts` + `HudPrefsPanel` + `useConversation.ts` |
| J-A3 | Routing hints (heuristic) | `shared/irisRoutingHint.ts`, `ask.ts` |
| J-A4 | Secret-shape block on remember | `shared/agentGuardrails.ts` |
| J-A5 | Three-JARVIS footnote | `TeamPanel.tsx` |
| W-A1 | World Monitor bridge | `netlify/functions/worldmonitor-bridge.ts` |
| W-A2 | MCP allowlist | `shared/worldMonitor.ts`, `_worldMonitor.ts` |
| W-A3 | WM context on geo asks | `_worldMonitor.worldMonitorContextForAsk` |
| W-A4 | Hub/Pulse WM deep links | `HubPanel.tsx`, `PulsePanel.tsx` |
| W-A5 | Scout/research WM enrichment | `_irisSpecialists.ts`, `business-research.ts` |
| W-A6 | Stocks-first policy | `teamContextForIris()` |

### Env (World Monitor)

- `WORLDMONITOR_MCP_URL` — e.g. `https://worldmonitor.app/api/mcp` or self-host `/api/mcp`
- `WORLDMONITOR_API_KEY` **or** `WORLDMONITOR_OAUTH_TOKEN`
- Daily cap: `WORLDMONITOR_BRIDGE_DAILY` (12) in `agentGuardrails.ts`

## B — Mac / VPS (docs + tooling)

| Id | Feature | Where |
|----|---------|--------|
| J-B1 | isair bootstrap | `tools/jarvis-isair/`, `npm run jarvis-isair:bootstrap` |
| J-B2 | Fleet + command deck crew line | `IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`, `HudHomeCommandDeck.tsx` |
| J-B3–B6 | Sidecar READMEs | `tools/jarvis-isair/README.md`, mac-sidecar README |
| W-B1–B4 | Self-host WM on VPS | `docs/SERVER_PLAN.md`, secrets policy |
| W-B3 | Operator shortcuts | `TeamPanel.tsx` |
| W-B5 | Scout CII citation | `teamContextForIris()` |