# Battleworld — cinematic reference (owner target look)

**North star:** third-person **superhero flight** toward **epic sky monuments** above a **cloud ocean**, with a **curved horizon** and high-altitude sun — not grey blocks at cockpit height.

## Reference frame

Owner reference (Nov 2026): hooded hero, billowing cape, metallic boots/gloves, flying **toward** a colossal **stone hand** rising through clouds; curved planet horizon; motion and scale like premium third-person flight games (Spider-Man **energy**, **flying** not swinging).

Store a copy for Kiln/QA: `/opt/cursor/artifacts/battleworld-cinematic-reference.jpg`

## What we implement in-engine (phased)

| Layer | Target | Module / flag |
|-------|--------|----------------|
| **Camera** | Over-shoulder chase, look **ahead** along flight path, FOV rises with speed/boost | `flight-cinematic-camera.ts` |
| **Sky** | Blue high-altitude gradient, deeper fog for depth | `sky-env.ts` `applyCinematicBattleworldSky` |
| **Cloud ocean** | Vast bright deck under hero — cities read as **above clouds** | `build-cinematic-atmosphere.ts` |
| **Monument** | **Reach Hand** — multi-finger stone pillar (first wow landmark) | `build-reach-hand-monument.ts` |
| **Hero read** | Cape planes + optional GLB | `build-hero-cape.ts` |
| **District cities** | Kenney / CC0 skylines (deploy `INSTALL_VISUAL_ASSETS`) | existing Kenney pipeline |
| **Globe** | Curved planet + cities on shell | `globe-coords.ts` + `VITE_BATTLEWORLD_GLOBE=1` (product-vision) |

## Kill list (does *not* match reference)

- Flat grey box grid filling the whole view
- Camera locked behind hero center with no look-ahead
- Night-only muddy fog with no cloud layer
- No silhouette landmark on horizon

## Couch QA shot

1. Boot Battleworld · dismiss flight coach  
2. Hold **W** + **Shift** toward **Reach Hand** beacon on horizon  
3. Screenshot should show: **blue sky**, **cloud deck**, **cape read**, monument scale

`npm run build && npm run test:playtest` — flight motion unchanged; cinematic layer is additive (`tier !== low` skips heavy clouds on Chromebook).