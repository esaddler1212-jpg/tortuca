# isair/jarvis — local room voice (fleet companion)

Upstream **[isair/jarvis](https://github.com/isair/jarvis)** is a **local-first voice desktop** (diary + knowledge graph + MCP). Tortuca does **not** ship it in the Iris PWA.

## Bootstrap (Mac)

```bash
npm run jarvis-isair:bootstrap
cd tools/jarvis-isair/Jarvis
bash scripts/run_macos.sh
```

Updates: `JARVIS_ISAIR_PULL=1 npm run jarvis-isair:bootstrap`

## vs other “Jarvis” stacks in this repo

| Stack | Role |
|-------|------|
| **isair/jarvis** (this folder) | Room voice on Mac mini / iMac |
| [`jarvis-os-v2/`](../jarvis-os-v2/) | Gemini Live experiment |
| [`alfred-jarvis/`](../alfred-jarvis/) | OpenJarvis Alfred |
| **Iris PWA** | Chief of staff (signed-in, guardrails) |

## Memory boundary (B5)

- **isair:** local `jarvis.db` diary/graph on the Mac.
- **Iris:** typed playbook in Blobs (`shared/irisPlaybook.ts`).
- No automatic sync in v1 — opt-in copy only with explicit product approval.

## Woodhouse + MCP (B3)

Point isair `config.json` `mcps` at scripts you trust (e.g. Home Assistant). Woodhouse HTTP snapshot: `tools/mac-sidecar/woodhouse_node.py` — register in Netlify `WOODHOUSE_NODES`.

## IPC (B4)

Upstream daemon speaks line-delimited JSON on stdin/stdout (`__CHAT_QUERY__:`, etc.). For Alfred automation, wrap the daemon — see [`alfred-jarvis/README.md`](../../alfred-jarvis/README.md).

## Dictation (B6)

Use isair **hotkey dictation** to paste into arbitrary apps on the Mac where supported; use **Iris voice** for chief-of-staff turns in the PWA. macOS 26+ dictation limits apply upstream.