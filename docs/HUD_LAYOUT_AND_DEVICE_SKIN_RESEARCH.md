# Main HUD layout options + device color matching

**Audience:** E — pick a direction without losing what already works.  
**Context:** Tortuca home today = **orb-centric ring nav** ([`OrbNavigator`](../src/components/hud/OrbNavigator.tsx)) + optional **Combo 1+3+5** command deck on iPad landscape ([`HUD_ORB_LANTERN_AUDIT.md`](./HUD_ORB_LANTERN_AUDIT.md)).

Existing accents are **not fixed pink/cyan**: they follow **Focus mode** (`data-focus` on `<html>`) — school = cyan, network = green, weekend/holiday/vantage = purple. Orb filaments read `--accent-*` via `useHudAccent()`.

---

## A. Layout directions (keep current as baseline)

| ID | Name | What it looks like | Best on | Pros | Cons | Effort |
|----|------|-------------------|---------|------|------|--------|
| **0 (now)** | **Orb ring** | Speech orb center; Today/Vitals/Inbox/Plan/More on outer ring; module expands in glass sheet | iPhone field, iPad portrait | Thumb-friendly satellites; gauges stay on ring; matches voice-first | Dense on small phones; five labels compete near orb | **Shipped** (#192) |
| **1** | **Classic corner HUD** | Orb center; four gauge arcs; readouts in **corners** (pre–orb-nav) | iPad, large phones | Maximum label space per module; very readable at a glance | Navigation feels “spread out”; less cohesive than ring | Low (toggle pref) |
| **2** | **Bottom rail + center orb** | Orb upper-center; **horizontal chip rail** under orb (old tab bar, but visually tied to core) | iPhone one-hand | Familiar iOS tab mental model; orb stays hero | Rail steals vertical space; less “iron man” | Low |
| **3** | **Command deck (Combo 3)** | Landscape: **Status \| Orb \| Up next** three columns; ring or gauges in center column only | iPad ≥833px | Ops console; defers clutter to side panels | Phone layout still needs a variant (1 or 0) | **Partial** (deck exists; ring in core) |
| **4** | **Semicircle dock** | Orb sits on bottom third; modules arc **above** orb (180° dock, Dynamic Island–friendly) | iPhone Pro sizes | Clears top for captions/brief; orb near thumb | Awkward on iPad landscape | Medium |
| **5** | **Minimal orb** | Full-screen orb + voice; modules only via **voice / Iris open_module**; hidden “long-press” or edge swipe for power users | Walking, commute | Zero visual noise; fastest for “talk to Iris” | Bad for discoverability; hurts inbox/today triage | Medium + UX risk |
| **6** | **Widget orbit** | Ring satellites show **live widgets** (leave-by, 1-line inbox, AQI) not just labels; tap expands | All | Glanceable like Apple Watch complications | More API churn + layout testing per device | High |

### Recommendation (research-only)

- **Default stay on 0** for phone + iPad portrait (matches your orb-around-bar request).
- **iPad landscape:** keep **3** with orb column using **0** (already combined in Combo HUD).
- Add a **Settings → HUD → Layout** pref: `orbRing` | `cornerGauges` | `bottomRail` — ship **1** and **2** as toggles before building 4–6.

### References (patterns, not copies)

- **Automotive HUD:** focal point center, peripherals low-contrast until alert (maps to gauge `alert` amber).
- **Smart home hubs:** one primary control (orb/voice), satellites for rooms = our modules.
- **Apple Watch:** complication ring → our gauge fill on arc segments.
- **Vision Pro ornament bar:** spatial ring nav → validates orbital metaphor on phone.

---

## B. Matching HUD colors to your new phone

Today, Tortuca **already** shifts accent with Focus. A **device skin** adds a *second* layer: static hardware palette (phone finish) that tints chrome/orb **without** breaking focus semantics.

### Wired in app

- `src/lib/deviceSkin.ts` + `HudPrefs.deviceSkin` + `index.css` `[data-device-skin="iphone-17-orange-day"]`.
- Daytime gate: `isDeviceSkinDaytime()` (6 AM–8 PM local); `useHudAccent()` watches skin DOM attrs.

### E’s choices (Dec 2026)

| Choice | Decision |
|--------|----------|
| Phone | **iPhone 17** family |
| Color | **Orange**, active **daytime** (6 AM–8 PM local) |
| Layout | Keep **orb ring** (#192); no extra layout toggle yet |

**Shipped in app:** Settings → HUD → **Match phone chrome** → `iphone-17-orange-day` (default for migrated prefs v4). Night falls back to Focus accents only.

---

## C. Reference mood board (E — Dec 2026)

Six JARVIS-style references (cyan in photos → **map glow to `iphone-17-orange-day`**, not literal blue).  
Keep layout **orb ring (0)**; steal *visual language* and *secondary panels*, not wholesale desktop density.

| Ref | Archetype | What it does well | Cherry-pick for Tortuca | Phone vs iPad |
|-----|-----------|-------------------|-------------------------|---------------|
| **R1** | Holographic ring stack | Layered 3D rings + “Searching…” status column | **Filament depth** on `CoreRing` / Kara orb; left **status stack** (already in command deck Status column) | iPad deck + orb hero on phone |
| **R2** | C.Y.B.E.R. tactical hub | Central dial + **corner radar / globe / log** | Corner **glance widgets** (Pulse mini-map, leave-by %) *around* ring without moving nav off ring | Phone: 2 corners max |
| **R3** | **16-satellite radial** | Many labeled nodes on one ring + corner time/map/player | **Closest to OrbNavigator** — enrich ring chips with **icons + 1-line live data** (option 6); STANDBY pill → Iris phase chip | iPhone primary reference |
| **R4** | A.L.I.C.E. console | Center “STANDBY %” rings + **system / calendar / weather** tiles | Center **phase + task mode** inside orb; corners = Today/Urgent/Vitals **read-only** tiles (tap still opens module) | Split: tiles lg only |
| **R5** | Arc Reactor dashboard | Center reactor + **L/R diagnostic columns** | **Combo 3 command deck** — Status \| Orb \| Up next; suit wireframe → Woodhouse node health | iPad landscape |
| **R6** | Dense circular console | Max tick marks, side lists, weather block | **Too busy for phone** — borrow **hairline typography** + segmented arcs only; hide lists behind modules | Desktop inspiration only |

### Visual tokens to A/B (all refs → orange daytime)

| Token | Cyan refs use | Tortuca today | Orange iPhone 17 tweak |
|-------|----------------|---------------|-------------------------|
| Primary glow | `#22d3ee` / electric blue | `--accent-400` (focus or skin) | `--accent-400` orange skin (shipped) |
| Hairline strokes | 1px cyan 25–40% opacity | `hud-glass`, gauge tracks | Same opacity; hue from skin |
| Corner modules | Filled rectangles | `panel-hud`, `HudFrame` | Warm `--panel` tint when skin active |
| Center busy-ness | Many ticks / % | Dust/Kara orb + 4 gauges | Keep center **calm** — refs R2/R6 are upper bound |
| Bottom strip | Icon dock | *(removed)* orb ring | Ring **More** + voice; no second dock |

### Suggested phase-2 visuals (no layout change)

1. **R3 icons** on ring satellites (`Today` → calendar glyph, etc.) + badge stays.
2. **R4 standby line** — orb center shows `LISTENING` / `THINKING` / `STANDBY` under IRIS (already partial in CoreRing).
3. **R1 depth** — subtle second ring pass on home only when `reactorSkin` on.
4. **R5 on iPad** — deepen command deck side panels with one-line Pulse / revenue from Right now.

Assets for design review (agent artifacts, not committed): copies under `hud-references/` in cloud agent artifacts matching the six photos you sent.

---

## D. Next steps (when you pick)

1. Layout **0** locked — pick **one** visual lane above (recommend **R3 + R4** on phone, **R5** on iPad).
2. On-device screenshot: orange skin daytime vs night vs Focus change.
3. Optional: `hudVisualStyle` pref (`minimal` | `tactical` | `radial-dense`) controlling tick density only.

Related: [`IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`](./IRIS_FLEET_AND_GOALS_OPTIMIZATION.md) §3 (iPhone field role), [`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) Tier 0 HUD polish, [`HUD_ORB_LANTERN_AUDIT.md`](./HUD_ORB_LANTERN_AUDIT.md).