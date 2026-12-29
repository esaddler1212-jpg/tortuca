import type { VoicePersonaPref } from "./voicePersona";
import type { DeviceSkinPreset } from "./deviceSkin";

/** Local HUD layout prefs (not synced — device-specific). */

import type { OrbRendererPref } from "../../shared/hudOrbRenderer";

export type ParticleViz = "off" | "orbits" | "cortex" | "strata";

export interface HudPrefs {
  /** Reactor home (phone) + command deck (iPad) + particle core (combo 1+3+5). */
  combo135: boolean;
  particleViz: ParticleViz;
  /** Red reactor ring accents on phone when combo is on. */
  reactorSkin: boolean;
  /** K.A.R.A. Original filament orb (canvas). */
  karaOrb: boolean;
  /** Auto = Dust on wide, Filament on phone; or force either renderer (O3). */
  orbRenderer: OrbRendererPref;
  /** JARVIS calm vs FRIDAY voice energy (see docs/IRIS_PERSONA_UI.md). */
  voicePersona: VoicePersonaPref;
  /** Hardware-matched accent; may be time-gated (see deviceSkin.ts). */
  deviceSkin: DeviceSkinPreset;
  /** Start-up animation when the app opens. */
  powerUp: boolean;
}

const KEY = "iris-hud-prefs";

export const DEFAULT_HUD_PREFS: HudPrefs = {
  combo135: true,
  particleViz: "orbits",
  reactorSkin: false,
  karaOrb: true,
  orbRenderer: "auto",
  voicePersona: "auto",
  deviceSkin: "iphone-17-orange-day",
  powerUp: true,
};

const PREFS_VER = 5;

export function loadHudPrefs(): HudPrefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_HUD_PREFS };
    const parsed = { ...DEFAULT_HUD_PREFS, ...JSON.parse(raw) } as HudPrefs & {
      _v?: number;
      lanternUnlock?: boolean;
    };
    if (parsed._v !== PREFS_VER) {
      const next: HudPrefs = {
        combo135: parsed.combo135 ?? true,
        karaOrb: parsed.karaOrb ?? true,
        particleViz: parsed.particleViz ?? DEFAULT_HUD_PREFS.particleViz,
        reactorSkin: parsed.reactorSkin ?? DEFAULT_HUD_PREFS.reactorSkin,
        orbRenderer: parsed.orbRenderer ?? DEFAULT_HUD_PREFS.orbRenderer,
        voicePersona: parsed.voicePersona ?? DEFAULT_HUD_PREFS.voicePersona,
        deviceSkin: parsed.deviceSkin ?? DEFAULT_HUD_PREFS.deviceSkin,
        powerUp: parsed.powerUp ?? DEFAULT_HUD_PREFS.powerUp,
      };
      localStorage.setItem(KEY, JSON.stringify({ ...next, _v: PREFS_VER }));
      return next;
    }
    delete parsed._v;
    delete (parsed as { lanternUnlock?: boolean }).lanternUnlock;
    return parsed;
  } catch {
    return { ...DEFAULT_HUD_PREFS };
  }
}

export function saveHudPrefs(patch: Partial<HudPrefs>): HudPrefs {
  const next = { ...loadHudPrefs(), ...patch };
  localStorage.setItem(KEY, JSON.stringify({ ...next, _v: PREFS_VER }));
  return next;
}
