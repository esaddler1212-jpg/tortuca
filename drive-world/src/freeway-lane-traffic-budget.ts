import type { BayQualityPreset } from './bay-quality';

/** Preset caps — Chromebook stays ≤3 drones total on main arteries. */
export const FREEWAY_DRONE_BUDGET: Record<BayQualityPreset, number> = {
  chromebook: 3,
  balanced: 6,
  console: 6,
  lush: 9
};

export function freewayDroneCountForPreset(preset: BayQualityPreset, vice86NeonRead = true): number {
  const base = FREEWAY_DRONE_BUDGET[preset];
  if (!vice86NeonRead || preset === 'chromebook') return base;
  return Math.min(base + 2, 12);
}