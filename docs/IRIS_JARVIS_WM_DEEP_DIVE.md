# Deep dive: isair/jarvis + worldmonitor → Iris feature list (A / B / C)

Research date: 2026-12. Upstream repos stay **outside** Tortuca (clone locally for reference; do not vendor without license review).

| Repo | Role | License / commercial |
|------|------|---------------------|
| [isair/jarvis](https://github.com/isair/jarvis) | Local voice desktop (Python 3.11+, PyQt6 shell + daemon) | **Personal free**; commercial requires [baris@writeme.com](mailto:baris@writeme.com) |
| [koala73/worldmonitor](https://github.com/koala73/worldmonitor) | Global OSINT dashboard + MCP (~105 tools) | **AGPL-3.0** app; MIT SDKs; hosted **EULA** |

Fleet context: Iris = Netlify PWA; Mac mini/iMac = sidecars; iPhone/iPad = clients only.

---

## Part 1 — isair/jarvis deep dive

### What it is

A **shipped consumer desktop app** (macOS arm64/x64, Windows, Linux) and the same core as **Python source**. Not a web stack. Architecture splits:

- **`src/desktop_app/`** — tray, floating face, chat window, settings wizard, task centre, memory viewer (PyQt6).
- **`src/jarvis/`** — long-running **daemon**: voice, reply engine, SQLite memory, builtins + MCP tools.

`desktop_app` never imports business logic backward from UI; IPC over **stdin/stdout** with prefixed lines (`__CHAT_QUERY__:`, `__TASK__:`, `TASK:`, etc.).

### Voice and conversation

1. **Capture** — `sounddevice` → VAD → **Whisper** (faster-whisper or MLX).
2. **Ambient buffer** — `listening/transcript_buffer.py` (~120s rolling text) so follow-ups use **room context**, not only the wake utterance.
3. **Wake** — fuzzy aliases + spoken stop handling (`wake_detection.py`); mitigates TTS echo (still an edge case per upstream issues).
4. **Intent judge** — `Tier.FAST` model (`intent_judge.py`) classifies whether to engage before paying for full chat.
5. **Single-flight lock** — one `run_reply_engine()` at a time for voice + text (`daemon.py`).
6. **TTS** — Piper (packages) or Chatterbox (source); **Low Power Mode** skips LLM warmup, short Ollama `keep_alive`.

### LLM routing

- **FAST** (`fast_model`): intent judge, tool router, digests, small classifiers.
- **CHAT** (`llm_chat_model`): agentic reply loop, planner, diary/graph extraction.
- Backends: **Ollama** or **OpenAI-compatible** (`jarvis/llm/factory.py`).
- Authoritative hop list: upstream `docs/llm_contexts.md`.

### Reply engine (agentic loop)

`reply/engine.py` — `run_reply_engine()`:

- Optional **planner** (`reply/planner.py`).
- **Tool selection** — `tools/selection.py`: `keyword` | `embedding` | `llm` | `all`; always includes `stop`.
- Up to **`agentic_max_turns`** (default 8); native tool calls or text fallback.
- **Untrusted fences** on web search/fetch/document tools.
- Enrichment: `reply/enrichment.py` + **`recall_gate.should_recall()`** — skip diary/graph fetch when hot window already has answers.

### Memory model

| Store | Location | Purpose |
|-------|----------|---------|
| SQLite DB | `~/.local/share/jarvis/jarvis.db` | Diary FTS (+ optional vector hybrid), meals, task records |
| Graph | `memory_nodes` / revisions in same DB | Branches: user, directives, world — warm profile every turn |
| In-session | `DialogueMemory` | Rolling turns, tool carryover |
| Dictation | `dictation_history.json` | Separate paste channel |

**Redaction** (`utils/redact.py`) before LLM context and persisted diary/tasks — emails, cards, tokens, JWTs. Chat UI may still show raw user typing.

### Built-in tools (registry)

`screenshot`, `webSearch`, `localFiles`, `documentSearch`, `fetchWebPage`, `logMeal` / `fetchMeals` / `deleteMeal`, `getWeather`, `getTime`, `stop`, `toolSearchTool`, `refreshMCPTools` — see `jarvis/tools/registry.py`.

### MCP

Stdio-only persistent sessions per server (`tools/external/mcp_runtime.py`); tools named `{server}__{tool}`. Config in `Settings.mcps` → `~/.config/jarvis/config.json`.

### Background tasks & dictation

- **Tasks** (opt-in): `TaskManager` — one worker, same engine without TTS, cancel + redacted persistence.
- **Dictation**: hotkey → Whisper → clipboard paste; **not** on macOS 26+ per upstream; Linux X11-biased.

### Tortuca collision matrix

| isair/jarvis | Tortuca already |
|--------------|-----------------|
| Local diary + graph | Iris `irisMemory` playbook + Blobs (`shared/irisPlaybook.ts`) |
| Voice room context | Cloud STT/TTS on `/api/ask`; no ambient buffer |
| FAST intent gate | Iris tool loop + guardrails |
| MCP desktop | Strict Netlify server tools; AGENTS.md — no marketplace in PWA |
| MAL19 **JARVIS-OS-V.2** | `jarvis-os-v2/` Gemini experiment — **different repo** |
| **alfred-jarvis** | OpenJarvis ECS — different persona/stack |

---

## Part 2 — worldmonitor deep dive

### What it is

**TypeScript monorepo**: Vite SPA (6 public **variants**: world, tech, finance, commodity, happy, energy), **Vercel Edge** API (`api/`), **~105 MCP tools** (`api/mcp/registry/`), **Tauri 2** desktop, **`npx worldmonitor`** TUI, MIT **SDKs** (Python/Ruby/Go/Rust).

Hosted: [worldmonitor.app](https://www.worldmonitor.app) with free tier + Pro; MCP OAuth quotas (**5** cached calls/day free account, **50** Pro).

### Map and data plane

- **deck.gl + MapLibre** flat map (`src/components/DeckGLMap.ts`); **globe.gl** globe (`GlobeMap.ts`).
- **50+ layer keys** — `src/config/map-layer-definitions.ts` (`LAYER_REGISTRY`).
- Sources (representative): GDELT, RSS catalog (`scripts/shared/news-catalog.json`), ACLED/UCDP, OpenSky, **AISstream** relay, USGS/FIRMS, cyber seeds, Cloudflare outages, GPS jamming, **CII choropleth**, Finnhub/Polymarket, etc. Freshness metadata: `src/services/data-freshness.ts`.
- **AIS + RSS relay** often via `scripts/ais-relay.cjs` / Railway; self-host runs Docker stack + **seeders** on a schedule.

### CII (Country Instability Index)

- Methodology: `docs/methodology/cii-risk-scores.mdx`
- Weights: `shared/cii-weights.ts` (31 Tier-1 countries)
- Scorer: `server/worldmonitor/intelligence/v1/get-risk-scores.ts`
- MCP: `get_country_risk`, history helpers in `api/mcp/_cii-history.ts`

Distinct from **Resilience** layer (Pro / desktop relay).

### News / OSINT pipeline

Feed SSOT → server digest (`server/worldmonitor/news/v1/list-feed-digest.ts`) → client clustering (`src/workers/analysis.worker.ts`) → country rules (`shared/country-headline-match.ts`). Attribution: `shared/source-attribution-manifest.json`.

### MCP surface (categories)

| Category | Example tools |
|----------|----------------|
| Cached situational | `get_market_data`, `get_conflict_events`, `get_news_intelligence`, `get_military_posture`, `get_chokepoint_status` |
| Country intel | `get_world_brief`, `get_country_brief`, `get_country_risk`, `get_country_coverage` |
| Analysis | `analyze_situation`, `get_signal_convergence`, `get_focal_points` |
| Macro / trade | `get_economic_data`, `get_fred_series`, `get_tariff_averages`, `get_wto_trade_flows` |
| History / embeddings | `search_intel_history`, `get_similar_events` |
| Meta | `get_sources`, `describe_tool`, `get_mcp_allowance` |

Entry: `api/mcp/handler.ts` (Edge); self-host `http://localhost:3000/api/mcp` with `WORLDMONITOR_VALID_KEYS`.

### Self-host (sketch)

`docker-compose.yml`: app + Redis REST + AIS relay; required secrets `RELAY_SHARED_SECRET`, `REDIS_PASSWORD`, `REDIS_TOKEN`, `WM_SESSION_SECRET`; optional Finnhub/FRED/ACLED keys. See `SELF_HOSTING.md`.

### AGPL vs Iris integration

| Pattern | Copyleft risk |
|---------|----------------|
| Deep link / open hosted WM | None on Tortuca code |
| MCP/REST **proxy** from Netlify (OAuth or API key) | No AGPL embed; obey WM **EULA** + quotas |
| MIT **SDK** in functions | SDK OK; hosted API still EULA |
| Copy `src/` map panels into Pulse | **High** — network use triggers AGPL compliance |
| Self-host full stack on VPS | AGPL on that deployment; Iris calls private MCP |

### Tortuca overlap

| WM | Tortuca |
|----|---------|
| Global RSS/OSINT + briefs | Hub `DEFAULT_FEEDS`, Scout |
| CII / country risk | **Gap** |
| Finnhub markets | `/api/stocks` (duplicate spend if both always-on) |
| Topic/geo intelligence | `irisTopicMonitor` (headline-only) |
| Bay/local Pulse canvas | `PulseMap.tsx` — different scope |

---

## Part 3 — Feature list for Iris (A / B / C)

Same convention as Ultron: **A** = ship in Netlify/PWA or documented fleet default soon; **B** = Mac sidecar / VPS / pattern port; **C** = defer or notes-only.

### A — Netlify / PWA (Iris)

| Id | Feature | Source | Tortuca touchpoint |
|----|---------|--------|-------------------|
| J-A1 | **Recall gate** — skip memory/RAG when turn already has fresh tool output | isair `recall_gate.py` | `ask.ts` context builder before playbook block |
| J-A2 | **Spoken “room context” stub** — last N transcript lines from client (opt-in) | isair transcript buffer | Extend ask body schema + `clampIrisContext`; no server mic |
| J-A3 | **Tool router hint** — FAST classification “needs web / needs specialist / answer direct” | isair `selection.py` + intent judge | Lightweight pre-pass or Iris system slice (cap cost) |
| J-A4 | **Redaction parity audit** — extend `safeFact` rules from isair patterns (JWT, auth headers) | isair `utils/redact.py` | `shared/agentGuardrails.ts` |
| J-A5 | **Team doc: three JARVISes** | — | Link `jarvis-os-v2`, `alfred-jarvis`, isair in Team/HUD footnote |
| W-A1 | **`worldmonitor-bridge`** — session-gated MCP proxy, allowlist ~8 tools | WM MCP | Mirror `ultron-bridge.ts`; env `WORLDMONITOR_MCP_URL`, OAuth token |
| W-A2 | **Allowlisted tools** — `get_world_brief`, `get_country_risk`, `get_news_intelligence`, `get_signal_convergence`, `get_chokepoint_status`, `analyze_situation`, `get_sources`, `get_mcp_allowance` | WM | Iris tool or Scout pre-step |
| W-A3 | **CII snippet in Right now** — country + band + 24h move (cached 1h) | WM CII | `ask.ts` optional block when user asks geo/markets |
| W-A4 | **Hub “Open in World Monitor”** deep links with variant + layer query | WM embed URLs | `HubPanel.tsx` / Pulse footer |
| W-A5 | **Scout WM enrichment** — one MCP call before `runBusinessResearch` when query matches geo/trade | WM | `business-research.ts` + daily cap in `agentGuardrails.ts` |
| W-A6 | **Deduplicate Finnhub** — prefer Tortuca `/api/stocks`; WM `get_market_data` only when stocks empty | WM | Money module policy in Iris persona |

### B — Mac sidecar / fleet (not in PWA bundle)

| Id | Feature | Source | Tortuca touchpoint |
|----|---------|--------|-------------------|
| J-B1 | **`tools/jarvis-isair/bootstrap.sh`** + verify checklist | isair | Parity with `jarvis-os-v2:bootstrap` |
| J-B2 | **Run isair Jarvis on Mac mini** as room voice; Iris on mobile stays system of record | isair releases | Fleet doc + HudHomeCommandDeck status (manual ping) |
| J-B3 | **Woodhouse node → isair MCP** — expose ritual/git snapshot to Jarvis MCP config | both | Extend `tools/mac-sidecar/woodhouse_node.py` README |
| J-B4 | **Line-delimited IPC adapter** — optional small daemon wrapping isair chat IPC for Alfred scripts | isair `daemon.py` | `alfred-jarvis/` cross-link only |
| J-B5 | **Local hybrid memory** — sidecar holds diary; Iris playbook holds cross-device prefs (no auto-sync v1) | isair DB | Document boundary in playbook types |
| J-B6 | **Dictation channel doc** — when to use isair hotkey vs Iris voice | isair | `IRIS_FLEET_AND_GOALS_OPTIMIZATION.md` |
| W-B1 | **Self-host WM on VPS** (Docker) for Revenue OS war room | WM `SELF_HOSTING.md` | `docs/SERVER_PLAN.md` reference |
| W-B2 | **Private MCP URL** in Netlify env pointing at self-host | WM | `worldmonitor-bridge` target |
| W-B3 | **`npx worldmonitor` on Mac** for terminal situational check | WM CLI | Team card “operator shortcuts” |
| W-B4 | **AIS/relay keys on VPS only** — never Netlify env for AISstream | WM relay | Secrets policy |
| W-B5 | **CII methodology citation** in spoken Scout reports | WM docs | Specialist prompt in `_irisSpecialists.ts` scribe/scout |

### C — Deferred / notes only

| Id | Feature | Source | Why defer |
|----|---------|--------|-----------|
| J-C1 | Embed PyQt face / ship isair binary inside Tortuca | isair | License + wrong surface (PWA) |
| J-C2 | Sync isair `jarvis.db` ↔ Iris Blobs | isair | Two memory truths; consent |
| J-C3 | Replace Iris STT with local Whisper on phone | isair | iOS not supported upstream |
| J-C4 | Nutrition/meal tools in Iris | isair | Scope; Family Purpose sensitivity |
| J-C5 | Commercial isair without license | isair | Legal |
| W-C1 | Import deck.gl / `LAYER_REGISTRY` into Pulse | WM | AGPL + bundle size |
| W-C2 | Host WM SPA inside Tortuca iframe default | WM | AGPL §13 if modified |
| W-C3 | Full MCP catalog (105 tools) in Iris | WM | Cost, noise, guardrails |
| W-C4 | Orbital imagery / investigations MCP tools | WM | Cost + niche |
| W-C5 | Replace Hub RSS with WM news catalog | WM | Loses Bay/local curation |
| W-C6 | WM Pro subscription assumed in product | WM | Business decision |

---

## Part 4 — Suggested implementation order

If you pick a batch like Ultron A+B:

1. **W-A1 + W-A2 + W-A4** — bridge, allowlist, deep links (lowest AGPL risk, fills CII gap).
2. **J-A1 + J-A4** — recall gate + redaction (small shared diffs).
3. **J-B1 + J-B2** — Mac bootstrap docs + fleet role.
4. **W-B1** — VPS war room when Coolify lands.

---

## References

- Short map: [`IRIS_JARVIS_ISAIR_WORLDMONITOR.md`](./IRIS_JARVIS_ISAIR_WORLDMONITOR.md)
- Ultron shipped/deferred: [`IRIS_ULTRON_ADDONS.md`](./IRIS_ULTRON_ADDONS.md), [`IRIS_ULTRON_DEFERRED.md`](./IRIS_ULTRON_DEFERRED.md)
- Gemini Jarvis experiment: [`jarvis-os-v2/CHERRY_PICK.md`](../jarvis-os-v2/CHERRY_PICK.md)
- Upstream: [isair/jarvis CONFIGURATION](https://github.com/isair/jarvis/blob/main/docs/CONFIGURATION.md), [worldmonitor ARCHITECTURE](https://github.com/koala73/worldmonitor/blob/main/ARCHITECTURE.md)