# Mac mini / Woodhouse sidecar (Iris Ultron add-ons B1–B5)

Run on **macOS** (Mac mini or iMac), reachable over **Tailscale** or LAN. Alfred polls snapshots via `WOODHOUSE_NODES` in Netlify.

## Quick start

```bash
cd tools/mac-sidecar
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export WOODHOUSE_NODE_ID="ecs-mac-mini"
export TORTUCA_REPO="$HOME/tortuca"   # optional: git sentinel
export HOME_ASSISTANT_URL=""          # optional: B1 scenes
python3 woodhouse_node.py
```

Default listen: `http://0.0.0.0:8787`

Register in Netlify:

```json
WOODHOUSE_NODES=[{"id":"ecs-mac-mini","displayName":"Mac mini","nodeType":"sidecar","baseUrl":"https://100.x.x.x:8787"}]
```

## Endpoints

| Path | Method | Feature |
|------|--------|---------|
| `/api/woodhouse/snapshot` | GET | Chronos-lite: front app + session minutes (B2) |
| `/api/woodhouse/ritual` | POST | `{"scene":"focus"}` — volume + optional HA (B1) |
| `/api/woodhouse/git` | GET | Read-only `git status -sb` + diff stat (B4) |
| `/api/woodhouse/network-audit` | GET | Allowlisted host TLS/DNS smoke (B5) |

## ModelScope Ultron (B3)

Use Netlify **`/api/ultron-bridge`** (session-gated) with env:

- `ULTRON_API_URL` — self-hosted Ultron base URL  
- `ULTRON_BRIDGE_SECRET` — optional Bearer  
- `ULTRON_AGENT_ID` — fleet agent uuid  

Do not expose Ultron credentials to the PWA client.

See [`docs/IRIS_ULTRON_ADDONS.md`](../../docs/IRIS_ULTRON_ADDONS.md).

## isair/jarvis + Woodhouse (J-B3)

Run **[isair/jarvis](https://github.com/isair/jarvis)** on the same Mac for room voice (`npm run jarvis-isair:bootstrap`). Optional MCP can call this node's snapshot URL for git/network audits — no credentials in the PWA.

Memory: local `jarvis.db` stays on the Mac; Iris playbook stays in Netlify Blobs ([`tools/jarvis-isair/README.md`](../jarvis-isair/README.md)).