import type { AutopilotPreset } from './autopilot-cruise';
import type { BayQualityPreset } from './bay-quality';
import type { MusicStationId } from './game-music';
import { isTouchPrimary } from './mobile-platform';
import { applyVantageConsoleBootDefaults } from './vantage-console';

export type GameSettings = {
  masterVolume: number;
  /** Quick preset — fog, traffic, sideshow, fuel */
  bayQualityPreset: BayQualityPreset;
  fogQuality: 'low' | 'med' | 'high';
  /** Gentle tank drain + free pumps; off = always full power */
  fuelSimEnabled: boolean;
  showTraffic: boolean;
  showSideshow: boolean;
  /** Defer distant hub blocks; show skyline shells until you approach */
  hubStreamingEnabled: boolean;
  photoSensitivity: number;
  musicVolume: number;
  musicStation: MusicStationId;
  musicEnabled: boolean;
  musicUsePlaylist: boolean;
  /** Preferred ACE-Step bed file under public/music/ when playlist mode is on. */
  musicAceStepBedFile?: string;
  autopilotPreset: AutopilotPreset;
  /** SF/Marin mist + wet-road mood */
  coastalWeatherEnabled: boolean;
  /** Anonymous session length rollups (no PII) */
  shareSessionStats: boolean;
  /** Landmark sprint rival pacing (Summer racing easy/medium/hard). */
  sprintRivalTier: 'easy' | 'medium' | 'hard';
  /** SFX stings + engine gain (music has musicVolume) */
  sfxVolume: number;
  /** 0 = uncapped; 30 / 60 caps GPU draw rate (sim still ticks each frame) */
  frameCapFps: 0 | 30 | 60;
  /** Multiplier on device pixel ratio (performance / TV) */
  resolutionScale: number;
  /** Larger HUD type for TV / couch */
  tvHudMode: boolean;
  /** Tier 5 — show WGS84 under minimap (anchor fit; not GPS truth) */
  experimentalGeoHud: boolean;
  /** Tier 6 — Vice ’86 neon density (freeway drones + storefront emissive) */
  vice86NeonRead: boolean;
  /** Chase cam shake on nitro / brake / curb (0 = off) */
  feelShakeStrength: number;
  /** Speed motion blur multiplier when post stack is on (0 = off) */
  feelMotionBlur: number;
  /** Nitro zone exposure + CSS grade punch (0 = off) */
  feelNitroFlash: number;
};

const KEY = 'drive-world-settings-v1';

const defaults: GameSettings = {
  masterVolume: 0.85,
  bayQualityPreset: 'balanced',
  fogQuality: 'med',
  fuelSimEnabled: true,
  showTraffic: true,
  showSideshow: true,
  hubStreamingEnabled: true,
  photoSensitivity: 1,
  musicVolume: 0.55,
  musicStation: 'ambient',
  musicEnabled: true,
  musicUsePlaylist: false,
  autopilotPreset: 'tour',
  coastalWeatherEnabled: true,
  shareSessionStats: true,
  sprintRivalTier: 'medium',
  sfxVolume: 0.9,
  frameCapFps: 0,
  resolutionScale: 1,
  tvHudMode: false,
  experimentalGeoHud: false,
  vice86NeonRead: true,
  feelShakeStrength: 1,
  feelMotionBlur: 1,
  feelNitroFlash: 1
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      let base = { ...defaults };
      if (isTouchPrimary()) {
        base.fogQuality = 'low';
        base.bayQualityPreset = 'balanced';
        base.resolutionScale = 0.88;
        base.frameCapFps = 60;
        base.musicUsePlaylist = true;
      }
      base = applyVantageConsoleBootDefaults(base);
      return base;
    }
    return { ...defaults, ...(JSON.parse(raw) as GameSettings) };
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(s: GameSettings): void {
  localStorage.setItem(KEY, JSON.stringify(s));
}
