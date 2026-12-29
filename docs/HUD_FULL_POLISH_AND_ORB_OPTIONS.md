# Full HUD polish + orb parity (research)

**Audience:** E — finish “power-up level” polish on phone and iPad without another layout revolution.  
**Baseline shipped:** orb ring nav (#192), device skin orange (#193), power-up (#199), view transitions + assembly (#200).

---

## 1. What “perfect” means here

| Layer | Goal | Not in scope (unless you say so) |
|-------|------|----------------------------------|
| **Orb identity** | Iris core feels as alive on **iPhone** as on **iPad landscape** | Replacing Kara/Dust with a new Three.js hobby project unrelated to Ship Notes |
| **Theme** | Glass, docks, maps, chips follow **Focus + device skin** (`--accent-*`, `--panel`) | Re-skinning every Hub/Plan panel copy |
| **Motion** | Same language as power-up: assemble, glide, scan, tap depth | New sound design (iPhone blocks until tap anyway) |
| **Discoverability** | Ring stays; optional denser “tactical” skin | Minimal orb-only mode (#5 in layout doc) |

---

## 2. The orb gap today (why phone feels different)

`CoreRing` picks the renderer by viewport width (`useWideCoreViewport`, **833px** = Tailwind `lg`):

| Viewport | Default core (combo + kara on) | Particles | Command deck |
|----------|--------------------------------|-----------|--------------|
| **iPhone / iPad portrait** | **K.A.R.A. filament** (2D canvas) | `ParticleCoreBackdrop` behind orb (orbits/cortex/strata) | Hidden — **duplicate** orb stack in `lg:hidden` |
| **iPad landscape+** | **Dust Orb** (Web Component + Three.js, lazy) | Same backdrop in center column | **Status \| Orb \| Up next** |

So the “wow” on desktop is often **3D dust**; on phone it is **filament tangle + SVG rings**. Both can be great, but they are **not the same character** — that is the uniqueness gap you felt.

Reference: [`HUD_ORB_LANTERN_AUDIT.md`](./HUD_ORB_LANTERN_AUDIT.md), [`DEEP_DIVE_DUST_ORB.md`](./DEEP_DIVE_DUST_ORB.md).

**Secondary gap — chrome color:** Many shells still hard-code **school cyan** (`rgb(94 231 255)`, `6_182_212`) in `.hud-glass`, `IrisDock`, `JarvisCinemaBar`, gauge labels. Orange daytime skin updates `--accent-*` but glass borders can still read teal.

---

## 3. Orb renderer options (pick one primary for phone)

### O1 — **Kara Pro** (evolve what phone already has) — *low risk, high fit*

Keep filament canvas on phone; bring it closer to Dust Orb *behavior* without WebGL:

- Wire **device skin** + `useHudAccent()` into filament glow (already partial).
- Add **outer reactor ticks** (power-up SVG language) as a light DOM layer on home only.
- Map phases 1:1: idle / listening / thinking / speaking / agitated (error) — mirror `dustOrbBridge`.
- Optional: **pause canvas** when `document.hidden` or module sheet covers core (battery).

| Pros | Cons |
|------|------|
| No new bundle; works on oldest iPhone PWA | Still 2D — not literally the same asset as iPad dust |
| Matches power-up + orange skin story | Canvas + particles = two motion systems unless merged |

**Effort:** small–medium. **Best if:** you want phone-native personality, not “desktop shrunk.”

---

### O2 — **Dust everywhere** (one orb, all widths) — *medium risk*

Remove `useDustCore = wide` gate; mount `DustOrbHost` on phone too with `setQuality('auto')` / capped particle count.

| Pros | Cons |
|------|------|
| True **same** Iris face on every device | ~Three.js cost + thermal on long voice sessions |
| State API already wired | First open loads 4 scripts (mitigate: prefetch after power-up) |

**Effort:** medium. **Best if:** parity means identical 3D, and you accept a Settings toggle “Lite orb” fallback to Kara.

---

### O3 — **Hybrid pref** (recommended default path) — *balanced*

Settings → HUD → **Orb renderer:** `Auto` | `Filament` | `Dust`

- **Auto:** Kara on phone (&lt;833px), Dust on wide (today), with **shared phase labels** and accent theming on both.
- **Dust** on phone: same as O2 but explicit opt-in.
- **Filament** on iPad: force Kara for battery-sensitive field use.

| Pros | Cons |
|------|------|
| Respects original dust doc (“premium wide, 2D phone”) while allowing **your** choice of sameness | Two codepaths to test |
| Clean A/B on your iPhone 17 | Slightly more prefs surface |

**Effort:** medium. **Best if:** you want both “unique phone” and “make it match when I want.”

---

### O4 — **Unified “Iris Core”** (single visual stack) — *higher effort*

One compositor: filament **or** dust as inner layer, plus **particleViz** merged *inside* the core (not a separate picker under More), ring gauges unchanged.

| Pros | Cons |
|------|------|
| One artistic identity; kills OFF/ORBITS/CORTEX/STRATA strip clutter on phone | Refactor `CoreRing` + prefs |
| Matches reference **R1/R3** (dense center, calm ring) | More design time to avoid R6 “too busy” |

**Effort:** medium–high. **Best if:** you are willing to drop the bottom particle picker for a calmer orb.

---

### O5 — **SVG Reactor only** (no canvas/WebGL on phone) — *safe, less unique*

Enhance static SVG core (ticks, bursts, voice ripples) like `PowerUpScreen`; Kara off by default on phone.

| Pros | Cons |
|------|------|
| Best battery + accessibility | Loses filament “only IRIS” feel you liked on combo HUD |
| Trivial `prefers-reduced-motion` | Feels like a downgrade vs current defaults |

**Effort:** low. **Best if:** performance trumps spectacle.

---

### O6 — **Tactical ring + calm core** (layout doc phase-2, no renderer change)

Keep O1 or O3 renderer; add **R3** satellites (icons + one live metric per chip) and **R4** standby line — orb center already shows phase text.

| Pros | Cons |
|------|------|
| Biggest “JARVIS density” win without 3D | Does not fix filament vs dust |
| Pairs with orange skin + glass token pass | More data on ring = layout QA per device |

**Effort:** medium (mostly UI). **Best if:** uniqueness = *information* around the orb, not only particles.

---

### Recommendation (research)

1. Ship **P1 theme tokens** (section 4) with any orb work — otherwise orange phone still fights teal glass.  
2. Default product path: **O3 Hybrid** + **O6 ring enrichment** + **O1 Kara Pro** improvements on the Filament path.  
3. Offer **O2** inside Hybrid as “Premium 3D orb on phone.”  
4. Defer **O4** unless you want to remove the particle picker strip.

### Shipped (wave 1 — branch `cursor/hud-full-polish-930a`)

- **O4 Unified Iris Core:** `particleViz` renders inside `CoreRing`; home picker strip removed (Settings only).  
- **P1:** `.hud-glass`, orb ring chips, header/tab bar borders, Iris dock, cinema face → `--accent-*`.

### Shipped (wave 2 — #205 + `cursor/hud-polish-p3-p6-930a`)

- **P2:** Ring satellites + header/command deck accent finish (#205).  
- **P3:** `HudHomeStatusStrip` on phone (time, Iris task, leave-by).  
- **O3 + O1:** Settings **Orb renderer** (`auto` | `filament` | `dust`); Kara reactor ticks when `reactorSkin`; dust/Kara pause when tab hidden; idle **dust script prefetch** after power-up.  
- **P4:** 44px chip floor; retire `8px` HUD labels on header/orb compact.  
- **P5:** `HudModuleShell` loading/empty; `GlassModule` / More sheet accent.  
- **P6:** `?polish=1` or `localStorage` `iris-hud-polish-fixture` seeds ring gauges (`data-hud-polish` on `<html>`).

---

## 4. App-wide polish tracks (parallel work)

| ID | Track | What changes | Phone impact |
|----|-------|----------------|--------------|
| **P1** | **Accent tokens** | `.hud-glass`, docks, cinema bar, orb chip secondary text → `rgb(var(--accent-*))` | Orange/purple weekends finally coherent |
| **P2** | **Ring satellites (R3)** | Icon + 1-line live value on Today/Inbox/Vitals/Plan chips | “Same uniqueness” as iPad status column |
| **P3** | **Phone status strip** | Slim row above orb: time, leave-by, Iris task mode (command deck lite) | Parity with lg Status column without 3-col grid |
| **P4** | **Touch + type floor** | Min 44px targets; retire `text-[8px]` on primary HUD; dim labels ≥ `/60` opacity | iPhone 17 field use |
| **P5** | **Module shells** | Shared empty/loading states; glass corners follow skin; less hard-coded cyan in panels | Every module feels “booted” |
| **P6** | **QA fixture** | Dev-only `?polish=1` or localStorage seed for inbox/plan/pulse (no Netlify) | Screenshot pass before merge |

**Order that matches your “power-up” bar:** P1 → orb option (O3+O1) → P2/P3 → P4 → P5 → P6 gate in `test:os` + visual checklist.

---

## 5. Visual style presets (optional pref)

From [`HUD_LAYOUT_AND_DEVICE_SKIN_RESEARCH.md`](./HUD_LAYOUT_AND_DEVICE_SKIN_RESEARCH.md) §C — one pref, **no layout change**:

| Style | Tick density | Ring | Center | Reference |
|-------|--------------|------|--------|-----------|
| `minimal` | Low | Labels only | Kara or dust, calm | R4 |
| `tactical` | Medium | Icons + metrics | Phase + thin reactor ring | R3 |
| `reactor` | High (home only) | Same | Extra SVG ring when `reactorSkin` | R1/R5 |

Default today ≈ `tactical` once P2 ships; `reactor` == existing `reactorSkin` amplified.

---

## 6. Success checks (before you call it perfect)

- [ ] iPhone 17 **orange daytime**: orb, glass, ring, power-up, and Focus change feel intentional (no rogue cyan).  
- [ ] Phone home: orb has **same emotional range** as iPad (listening/thinking/speaking/error obvious within 1s).  
- [ ] Open Inbox/Today/Plan: transition + sheet scan; compact orb not clipped under header.  
- [ ] Reduce Motion: instant switches, power-up short path still works.  
- [ ] `npm run test:os` + scripted screenshot matrix (phone 390×844, iPad 1180×820).

---

## 7. Related docs

- Layout archetypes: [`HUD_LAYOUT_AND_DEVICE_SKIN_RESEARCH.md`](./HUD_LAYOUT_AND_DEVICE_SKIN_RESEARCH.md)  
- Combo stack prefs: [`HUD_ORB_LANTERN_AUDIT.md`](./HUD_ORB_LANTERN_AUDIT.md)  
- Dust Orb: [`DEEP_DIVE_DUST_ORB.md`](./DEEP_DIVE_DUST_ORB.md)  
- Cross-device QA: [`CROSS_DEVICE_AUDIT.md`](./CROSS_DEVICE_AUDIT.md)