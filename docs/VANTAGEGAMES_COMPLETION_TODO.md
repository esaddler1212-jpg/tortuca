# VantageGames — completion todo (to family “done”)

**North star:** [`PRODUCT_VISION.md`](./PRODUCT_VISION.md) · **Inspiration:** [`VANTAGEGAMES_INSPIRATION.md`](./VANTAGEGAMES_INSPIRATION.md) · **Owner locks:** [`VANTAGEGAMES_OWNER_DECISIONS.md`](./VANTAGEGAMES_OWNER_DECISIONS.md)

**Production URL:** https://vantagegames1.netlify.app · **Launcher:** `/console/`

**Done (ranked — all four must feel true on the couch):**

1. Boys **want to play again tomorrow**
2. **One wow moment** per game per session
3. **Looks like a real game** (roads, cities, GLBs — not blocks)
4. **~20 min without parent help**

---

## A. Ship & verify (Gatekeeper) — do first

| Status | Task | Verify |
|--------|------|--------|
| [ ] | Netlify deploy **main** · base `vantage-games` · **clear cache** | New build id on dashboard |
| [x] | Env: `INSTALL_VISUAL_ASSETS=true`, `VITE_BATTLEWORLD_GLOBE=1` | `vantage-games/netlify.toml` (+ family tuning) |
| [x] | HTTP smoke: `/` → `/console/` → both games | `npm run smoke:vantagegames1` |
| [x] | Automated gatekeeper pass (HTTP + PV-4 assets) | `npm run gatekeeper:vantagegames1` |
| [ ] | Phone **landscape** 10 min each game | [`PHONE_FIRST_10.md`](./PHONE_FIRST_10.md) |
| [ ] | Optional: Deck / iPad pass (owner #1 both) | Gamepad browse on shell + one game |

---

## B. Product vision tracks (PV-1 … PV-4)

| ID | Task | Status | Verify |
|----|------|--------|--------|
| PV-1 | Vision + deploy docs | [x] | This file + `VANTAGE_GAMES_DEPLOY.md` |
| PV-2 | CN phone defaults + first-10 coach | [x] mostly | `PHONE_FIRST_10` + playtest portrait |
| PV-3 | BW globe + flight feel + swoop + charters | [x] | `test:flight-nemulator`, inspiration slice |
| PV-4 | **CC0 visuals live on vantagegames1** | [x] HTTP | Screenshot + couch: `GATEKEEPER_VANTAGEGAMES1.md` |

**PV-4 is the main “looks real” gate** — Iris/agents: no Trustfund until PV-4 green (owner #12).

---

## C. City Nights — Nightshift

### Feel (Midnight Club × Forza × CPM2)

| Status | Task | Ref |
|--------|------|-----|
| [x] | Vallejo egress + starter road + maze exclusion | merged |
| [x] | Nitro FOV/grade on balanced/console | `nitro-zone-feel.ts` |
| [x] | Wow locked: **freeway nitro** toast | `game-loop.ts` + `PRODUCT_VISION.md` |
| [ ] | Chapter 1 → Bay unlock **obvious** in 10 min | Manual `PHONE_FIRST_10` |
| [x] | Heat meter on HUD (phone) | `HudApp.tsx` heat bar |
| [ ] | Ghost sprint PB toast “one more run” | CPM / Horizon loop |

### Look (GTA-ish density)

| Status | Task | Ref |
|--------|------|-----|
| [x] | Kenney / CC0 streets on **production** build | `gatekeeper:vantagegames1` PV-4 probes |
| [x] | Semi-real asphalt + props at Balanced/Lush | Console bundle → **Lush** default landscape + awaited building PBR |
| [ ] | Vehicle GLBs > block fallback on deploy | `install-free-packs.sh` |

### Audio (#8)

| Status | Task | Ref |
|--------|------|-----|
| [x] | Procedural radio stations | `game-music.ts` |
| [ ] | Optional CC0 BGM files in playlist | `VANTAGEGAMES_MUSIC.md` |
| [x] | Kenney SFX on deploy install | Netlify visual script |

### Finish program

| Status | Task | Ref |
|--------|------|-----|
| [x] | Close remaining **cn-d** slices to program % target | 12/12 in `game-finish-status.json` |
| [x] | `game-finish:report` after each slice | Program 24/24 |

---

## D. Battleworld — Skyring

### Feel (GTA fly + Fortnite districts)

| Status | Task | Ref |
|--------|------|-----|
| [x] | Globe shell + cinematic camera + cloud deck + Reach Hand | main |
| [x] | GTA **swoop** (dive + boost) | `INSPIRATION_FEEL_SLICE.md` |
| [x] | District **level** chip + charter dialogue | `district-charters.ts` |
| [x] | **Charter pick buttons** per district | `HudApp.tsx` |
| [x] | Procedural flight music + boost duck | `game-music.ts` |
| [x] | Wow locked: **Reach Hand** approach | `COUCH_QA_WOW_SHOTS.md` |
| [ ] | Territory / wave-10 juice obvious once per session | Couch smoke |
| [ ] | Optional: **swing** slice (after swoop OK on couch) | Future branch |

### Look (reference + globe)

| Status | Task | Ref |
|--------|------|-----|
| [ ] | Hero + cape GLB (Kiln) — procedural OK until then | owner #14 |
| [x] | Hand monument read (procedural) | Tapered Reach Hand + rim light (`build-reach-hand-monument.ts`) |
| [x] | District skylines visible on globe flight path | Globe build + landmark density bump |
| [x] | CC0 Kenney towns on medium+ tier | `build-city-kenney.ts` + console tier floor |

### Systems

| Status | Task | Ref |
|--------|------|-----|
| [x] | Charter roster **UI** tie-in (district heroes) | `district-charters.ts` |
| [ ] | Offline autosave streak visible on couch | `BATTLEWORLD_CONSOLE_FEEL.md` |
| [ ] | Optional Alfred **lattice** save when signed in | owner #3 both |

### Finish program

| Status | Task | Ref |
|--------|------|-----|
| [x] | Close remaining **bw-d** slices | 12/12 in status json |
| [x] | `game-finish:report` per slice | Program 24/24 |

---

## E. Console shell & studio

| Status | Task | Ref |
|--------|------|-----|
| [x] | console-skill workflow + `vantage:console-analyze` | main |
| [x] | Unified launcher `/console/` | `netlify.toml` |
| [x] | `controls.json` couch schema | `console-studio/` |
| [x] | **Family tuning menu** (`VITE_FAMILY_TUNING=1` on console build) | `family-tuning.ts` + HUD |
| [x] | Agents update `STATE.md` each session | `console-studio/STATE.md` |

---

## F. Owner wow picks (locked)

| Game | Wow | QA |
|------|-----|-----|
| **CN** | Freeway nitro | `COUCH_QA_WOW_SHOTS.md` |
| **BW** | Reach Hand swoop | `COUCH_QA_WOW_SHOTS.md` |

---

## G. Explicitly later (do not block PV-4)

- Trustfund third game
- Full multiplayer / live rooms
- PS2Recomp / native ports
- Paid asset marketplaces in repo

---

## Commands (quick)

```bash
npm run test:os                    # full gate before large PRs
npm run test:flight-nemulator      # Battleworld
cd drive-world && npm run test:smoke   # City Nights headless
npm run smoke:vantagegames1        # production HTTP
npm run gatekeeper:vantagegames1   # HTTP + PV-4 + optional browser
npm run vantage:console-analyze    # studio inventory
npm run game-finish:report -- --agent nightshift|skyring --slice <id> --status done --summary "…"
```

---

## Suggested merge order for agents

1. **Gatekeeper:** PV-4 deploy + couch proof + wow screenshots  
2. **Kiln:** CN roads + BW hero/hand GLBs on vantagegames1  
3. **Nightshift:** CN chapter-10 path + finish slices  
4. **Skyring:** wave juice + finish slices  
5. **Gatekeeper:** optional lattice on Alfred when ready  

_Update checkboxes in PRs; Iris reads `game-finish-status.json` + this file._