# Gatekeeper — vantagegames1 deploy pass

Run after **merge to `main`** and a **clear-cache** Netlify deploy (base directory **`vantage-games`**).

## Netlify (human)

1. **Deploys → Trigger deploy → Clear cache and deploy site**
2. Confirm build env (also in [`vantage-games/netlify.toml`](../vantage-games/netlify.toml)):
   - `INSTALL_VISUAL_ASSETS=true`
   - `VITE_BATTLEWORLD_GLOBE=1`
   - `VITE_FAMILY_TUNING=1` (console bundle)
3. Build log should show `netlify-visual-assets.sh` without hard failures.

## Automated (agent / CI)

```bash
npm run gatekeeper:vantagegames1
```

With couch screenshots:

```bash
PLAYTEST_SHOTS=/opt/cursor/artifacts npm run gatekeeper:vantagegames1
```

Requires `CHROME_PATH` (or default Chrome on the VM) for portrait tap-start. Skip browser in headless CI:

```bash
GATEKEEPER_SKIP_BROWSER=1 npm run gatekeeper:vantagegames1
```

### What it checks

**HTTP 200 alone is not a PV-4 pass.** The [December audit](./VANTAGEGAMES_COMPLETION_TODO.md) found four asset paths returning the game HTML. Until `gate-s4-ci` lands, inspect the GET bodies and test the actual starter `models/kenney/sedan.glb` before checking off PV-4.

| Layer | Verify |
|-------|--------|
| Launcher | `/` redirects or serves console shell |
| **PV-4** | Kenney city/roads + car GLB + BW hero + modular skyline return **200** on production |
| HTTP | `npm run smoke:vantagegames1` (all console paths) |
| Browser | Optional: City Nights mph + minimap; Battleworld HUD after tap start |

Artifacts: `gatekeeper-vantagegames1-report.json` + `vantagegames1-*-portrait.png` under `PLAYTEST_SHOTS`.

## Wow shots (release frames)

Locked beats: [`COUCH_QA_WOW_SHOTS.md`](./COUCH_QA_WOW_SHOTS.md)

**Local burst frames** (attach to finish notes when feel/visual PRs ship):

```bash
cd drive-world && npm run build && PLAYTEST_SHOTS=/opt/cursor/artifacts npm run test:smoke
cd ../flight-nemulator && npm run build && PLAYTEST_BURST=1 PLAYTEST_SHOTS=/opt/cursor/artifacts npm run test:playtest
```

**Production wow** still needs a 10‑minute phone landscape couch pass — [`PHONE_FIRST_10.md`](./PHONE_FIRST_10.md).

## Family “done” gate

All of:

1. `gatekeeper:vantagegames1` green on production URL  
2. PV-4 screenshots show roads/props/hero read (not grey-only)  
3. Boys hit **freeway nitro** (CN) and **Reach Hand swoop** (BW) once each  

Update [`VANTAGEGAMES_COMPLETION_TODO.md`](./VANTAGEGAMES_COMPLETION_TODO.md) checkboxes when true.