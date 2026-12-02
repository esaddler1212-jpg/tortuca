# VantageGames — music plan (owner #8)

**Policy:** Never block deploy on missing tracks. **SFX always.** **Music** = procedural CC0-safe beds now; optional file playlists when packs install.

## City Nights

| Layer | Implementation |
|-------|----------------|
| **Radio beds** | Procedural stations in `drive-world/src/game-music.ts` (Bay ambient, synth, lofi, pulse) |
| **File playlist** | Optional ACE-Step / `public/music/` when `musicUsePlaylist` (settings) |
| **SFX** | `game-audio.ts` + Kenney pack via `install-free-packs.sh` |

**Vibe:** Midnight Club / GTA night drive — low bass, filtered cruise, district tone shift.

## Battleworld

| Layer | Implementation |
|-------|----------------|
| **Flight bed** | `flight-nemulator/src/game-music.ts` — **Skyline cruise** (default), **Hero pulse**, **Orbit ambient** |
| **Boost duck** | Music dips on boost (GTA swoop) |
| **SFX** | Kenney + procedural tones in `game-audio.ts` |

**Vibe:** Open-world soar (GTA-at-altitude + superhero pulse), not licensed OST.

## Deploy / Netlify

`INSTALL_VISUAL_ASSETS=true` already runs Kenney **interface** sounds into both games.  
**Next (Kiln):** add CC0 loops from [FreePD](https://freepd.com) or Kenney Music packs into `public/music/` — wire like City Nights playlist mode.

## Couch test

1. Tap **Play** once (unlocks Web Audio).  
2. CN: Settings → radio station cycles.  
3. BW: music should start on first gesture; boost should duck the bed.