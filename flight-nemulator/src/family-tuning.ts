const KEY = 'flight-family-tuning';

export type FamilyTuning = {
  musicVolume: number;
  flightSpeedMul: number;
};

const defaults: FamilyTuning = { musicVolume: 0.42, flightSpeedMul: 1 };

export function familyTuningEnabled(): boolean {
  const v = (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_FAMILY_TUNING;
  return v === '1' || v === 'true';
}

export function loadFamilyTuning(): FamilyTuning {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaults };
    const p = JSON.parse(raw) as Partial<FamilyTuning>;
    return {
      musicVolume: clamp(p.musicVolume ?? defaults.musicVolume, 0, 1),
      flightSpeedMul: clamp(p.flightSpeedMul ?? defaults.flightSpeedMul, 0.75, 1.35)
    };
  } catch {
    return { ...defaults };
  }
}

export function saveFamilyTuning(t: FamilyTuning): void {
  localStorage.setItem(KEY, JSON.stringify(t));
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}