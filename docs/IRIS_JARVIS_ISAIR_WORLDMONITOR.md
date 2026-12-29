# Research: isair/jarvis & koala73/worldmonitor

Quick orientation for Tortuca / Iris. Clones on the dev VM (reference only, not vendored):

- `/agent/repos/jarvis-isair` — [isair/jarvis](https://github.com/isair/jarvis.git)
- `/agent/repos/worldmonitor` — [koala73/worldmonitor](https://github.com/koala73/worldmonitor.git)

## Name map (avoid mixing JARVISes)

| Project | What it is | In Tortuca today |
|---------|------------|------------------|
| **[isair/jarvis](https://github.com/isair/jarvis)** | Packaged **local-first voice** app (Python 3.11+, Ollama/OpenAI-compatible, Whisper, diary + knowledge graph) | **Not** bootstrapped in-repo yet |
| **[MAL19INDUSTRIES/JARVIS-OS-V.2](https://github.com/MAL19INDUSTRIES/JARVIS-OS-V.2)** | **Gemini Live** PyQt + optional FastAPI/Next stack | [`jarvis-os-v2/`](../../jarvis-os-v2/) — `npm run jarvis-os-v2:bootstrap` |
| **[OpenJarvis / alfred-jarvis](alfred-jarvis/)** | Alfred persona + ECS ops on the iMac | Documented companion, not Iris |
| **Iris voice skin** | JARVIS / FRIDAY copy + HUD | `voicePersona.ts`, Netlify `/api/ask` |

## isair/jarvis — highlights

- **Third person in the room:** short rolling transcript so “Jarvis, what do you think?” uses recent dialogue, not only the last utterance.
- **Local memory:** diary + knowledge graph under `~/.local/share/jarvis`; **redaction** before model context and persisted diary.
- **Speech:** name-triggered listening; companion **Chat** (silent text) shares the same thread.
- **Tools:** web search, weather, time, screenshot OCR, optional text/Markdown folder search, nutrition, optional location.
- **MCP:** user-supplied servers (browser, Home Assistant, GitHub, etc.) — same *idea* as extending Iris via strict Netlify tools, different trust boundary.
- **Shipped binaries** for macOS / Windows / Linux; dictation hotkey (macOS 26+ dictation limitation per upstream README).

### Tortuca fit (suggested tiers)

| Tier | Idea | Notes |
|------|------|--------|
| **A** | Run on **Mac mini / iMac** next to Iris PWA | Voice layer for the room; Iris stays signed-in chief-of-staff on iPhone/iPad |
| **B** | Borrow **redaction + rolling voice context** patterns | Compare with `safeFact`, ask history clamps in `agentGuardrails.ts` |
| **B** | **MCP catalog doc** only | Link from Team → optional desktop tools; no MCP marketplace in PWA (AGENTS.md) |
| **C** | Embed isair UI or sync memory into Blobs | Duplicate memory stores; review + consent |

**Do not** route Family Purpose / student context through an unreviewed desktop Jarvis without explicit product sign-off.

### Mac bootstrap (experimental)

```bash
git clone https://github.com/isair/jarvis.git
cd jarvis
bash scripts/run_macos.sh   # or run_linux.sh / run_windows.ps1
```

Config: `~/.config/jarvis/config.json` — see upstream [CONFIGURATION.md](https://github.com/isair/jarvis/blob/main/docs/CONFIGURATION.md).

---

## worldmonitor — highlights

- **Real-time global dashboard:** curated OSINT/news, **CII** (country instability), conflict/maritime/aviation/cyber/climate **map layers**, finance/tech/commodity/**energy** site variants from one codebase.
- **Surfaces:** hosted free dashboard, **Tauri** desktop, `npx worldmonitor` TUI, **MCP** (`https://worldmonitor.app/mcp`), REST/SDKs (paid tiers on hosted).
- **License:** **AGPL-3.0** — self-host is fine; **embedding** their UI or forking into Tortuca needs license review.
- **Stack:** TypeScript, globe.gl / deck.gl, large `api/mcp/registry/*` tool surface.

### Overlap with Iris today

| World Monitor | Tortuca |
|---------------|---------|
| News / OSINT briefs | Hub feeds (`shared/hub.ts`), Scout research |
| Map layers | **Pulse** digital basemap (`PulseMap.tsx`) — local canvas, no tile CDN |
| Markets / macro | `/api/stocks`, Money module |
| Topic watch | Iris topic monitors (Ultron A5) |
| Geopolitical CII | Not shipped — gap |

### Tortuca fit (suggested tiers)

| Tier | Idea | Notes |
|------|------|--------|
| **A** | **MCP client** from Iris (Scout/Hub) for `world_brief`, country risk, news intelligence | Session-gated proxy like `ultron-bridge`; respect WM OAuth quotas |
| **A** | **Deep link** from Hub/Pulse to hosted WM variant | Zero AGPL surface in bundle |
| **B** | **Self-host** WM on VPS (Coolify) for Revenue OS / ECS war room | Docker per upstream docs; keys on server |
| **C** | Import deck.gl layer catalog into Pulse | Bundle weight + AGPL + design overlap |

---

## Next steps (pick one)

1. **isair:** add optional `tools/jarvis-isair/bootstrap.sh` + AGENTS.md one-liner (mirror `jarvis-os-v2`).
2. **worldmonitor:** prototype `netlify/functions/worldmonitor-bridge.ts` (read-only MCP tools, env `WORLDMONITOR_MCP_URL`).
3. **Docs only:** fold tier **C** rows into [`IRIS_ULTRON_DEFERRED.md`](./IRIS_ULTRON_DEFERRED.md) when you want a single defer ledger.

Related: [`IRIS_ULTRON_ADDONS.md`](./IRIS_ULTRON_ADDONS.md), [`jarvis-os-v2/CHERRY_PICK.md`](../jarvis-os-v2/CHERRY_PICK.md), [`IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`](./IRIS_FLEET_AND_GOALS_OPTIMIZATION.md).