# Pascal Dream Home

Standalone wizard built on [Pascal Editor](https://github.com/pascalorg/editor) npm packages. Helps someone sketch a **home**, **apartment**, **condo**, or **work / live space** from a short brief, preview it in 3D, and export Pascal JSON for the full editor or MCP agents.

The **work / live** type is a live-work shell (open studio or shop plus an enclosed living quarter)—not a distribution warehouse or inventory planner.

## Run

```bash
cd tools/pascal-dream-home
npm install
npm run dev
```

Open [http://localhost:3004](http://localhost:3004).

### Pascal Architect (hosted MCP)

On the preview step, **Run Architect** queues a turn on `https://editor.pascal.app/api/mcp` (create project, optional wizard seed, `ask_architect`). Set a server API key:

```bash
cp .env.example .env.local
# add PASCAL_API_KEY from https://editor.pascal.app/settings/developer
```

Without a key, the wizard still shows setup instructions and a copyable brief for Cursor + Pascal hosted MCP.

**Free tier (no API keys):** procedural massing, **WebGL** 3D preview tab, and JSON download. See [`docs/OSS_FREE_STACK.md`](docs/OSS_FREE_STACK.md) for open-source clones (openPlan3D, Areaform) and models (FLOORA).

## Tests & production build

```bash
npm test
npm run build
```

Usability notes, limits, and troubleshooting: [`docs/USABILITY.md`](docs/USABILITY.md).

## Roadmap

Feature ideas borrowed from other apps (Plancio, Luw.ai, OpenPlan3D, Tutelia, Pascal Architect, etc.) live in [`docs/ROADMAP.md`](docs/ROADMAP.md).

Upstream implementation may also live in `pascalorg/editor` under `apps/dream-home` when contributing back to Pascal.