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

### Proposed pref (not wired yet)

```ts
// src/lib/hudPrefs.ts (future)
export type DeviceSkinPreset =
  | "default"           // accent from focus only (current)
  | "iphone-ultramarine"
  | "iphone-teal"
  | "iphone-natural"
  | "iphone-black"
  | "samsung-titanium"
  | "pixel-sage"
  | "custom";

export interface HudPrefs {
  // ...
  deviceSkin: DeviceSkinPreset;
  /** Optional: extract from wallpaper upload (client-side canvas), never uploaded */
  customAccentRgb?: [number, number, number];
}
```

### Implementation approach

1. **Preset table** — map each phone color to `--accent-400/500/600` and `--panel` RGB triplets (see `index.css` focus blocks).
2. **`data-device-skin` on `<html>`** — merged **after** focus: `accent' = mix(focusAccent, deviceTint, 0.35)` so school/network/weekend still read differently.
3. **Orb** — `KaraFilamentOrb` / dust core already use `useHudAccent()`; device skin updates the same variables.
4. **Reactor skin** — optional stronger glow on phone when skin matches hardware (Settings checkbox stays).
5. **QA** — snapshot tests for contrast (WCAG AA on labels); `test:devices` checklist + real device screenshot.

### E’s choices (Dec 2026)

| Choice | Decision |
|--------|----------|
| Phone | **iPhone 17** family |
| Color | **Orange**, active **daytime** (6 AM–8 PM local) |
| Layout | Keep **orb ring** (#192); no extra layout toggle yet |

**Shipped in app:** Settings → HUD → **Match phone chrome** → `iphone-17-orange-day` (default for migrated prefs v4). Night falls back to Focus accents only.

---

## C. Next steps (when you pick)

1. Confirm layout **0** as default; choose **one alternate** to prototype behind a pref (suggest **1** corner or **4** semicircle).
2. Confirm phone model + finish → add preset + Settings row “Match my phone”.
3. Optional doc-only: A/B screenshots on your device before merge.

Related: [`IRIS_FLEET_AND_GOALS_OPTIMIZATION.md`](./IRIS_FLEET_AND_GOALS_OPTIMIZATION.md) §3 (iPhone field role), [`VISUAL_UPGRADE_TIERS.md`](./VISUAL_UPGRADE_TIERS.md) Tier 0 HUD polish.