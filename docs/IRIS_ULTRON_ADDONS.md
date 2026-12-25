# Iris Ultron-inspired add-ons (A + B)

Shipped from research on [AbuZar-Ansarii/Ultron](https://github.com/AbuZar-Ansarii/Ultron) (desktop agent) and [modelscope/ultron](https://github.com/modelscope/ultron) (collective memory/skills). **Deferred items (C)** are in [`IRIS_ULTRON_DEFERRED.md`](./IRIS_ULTRON_DEFERRED.md).

## A — Netlify / PWA (Iris)

| Id | Feature | Where |
|----|---------|--------|
| A1 | Pre-turn playbook recall (L0) | `shared/irisPlaybook.ts`, `netlify/functions/ask.ts` |
| A2 | Typed memory (`preference` / `pattern` / `error` / `ops` / `life`) | `irisMemory` records + `inferMemoryType` |
| A3 | Dedup / merge on `remember` | `mergeOrAddMemory` in `ask.ts` |
| A4 | `recall_playbook` tool | `netlify/functions/_iris.ts` |
| A5 | Topic headline monitors | `/api/iris-topic-monitors`, `topic-watch-scheduled.ts` |
| A6 | Workspace rituals | `shared/workspaceRituals.ts`, `start_workspace_ritual` tool |
| A7 | HUD task mode chip | `HudHeader` + `useConversation` `taskMode` |
| A8 | Proactive one-liner | `irisProactiveLine`, `proactive-brief-scheduled.ts` |
| A9 | Scout playbook proposals | `irisPlaybookPending`, Team card, `/api/iris-playbook-pending` |
| A10 | Delegate Ledger / Courier / Navigator / Woodhouse | `DELEGATABLE_SPECIALIST_IDS`, `_irisSpecialists.ts` |
| A11 | Delegate trace + report snippets | `TeamPanel` |
| A12 | Skill package metadata | `.claude/skills/*/_meta.json`, [`CURSOR_SKILLS_META.md`](./CURSOR_SKILLS_META.md) |

### Voice examples (new)

- “Start coding ritual” → `start_workspace_ritual`
- “Ask Ledger what’s on Today” → `consult_specialist` + ledger
- “Have Scout research …” → pending playbook proposal on Team after run

### Optional fleet memory (ModelScope)

Session-gated **`POST /api/ultron-bridge`** with `ULTRON_API_URL` + `ULTRON_AGENT_ID`. Only `pattern` / `error` / `ops` uploads; uses ModelScope `/memory/search` and `/memory/upload` paths.

## B — Mac sidecar (Woodhouse node)

See [`tools/mac-sidecar/README.md`](../tools/mac-sidecar/README.md): chronos-lite snapshot, ritual POST, git sentinel, network audit. Register via `WOODHOUSE_NODES` in Netlify.

## Name collision

| Repo | Meaning in Tortuca |
|------|-------------------|
| AbuZar Ultron | Not embedded — sidecar rituals only |
| ModelScope Ultron | Optional bridge + doc reference |
| MCU Ultron | Degraded HUD skin (`IRIS_PERSONA_UI.md`) |