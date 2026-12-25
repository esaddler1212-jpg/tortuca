import { Color, type LightComponent, type StandardMaterial } from 'playcanvas';

import { wrapTimeOfDay } from './day-night-cycle';

/** 0 = full day (emissive off), 1 = full night glow. Slow ramp across sunset. */
export function duskEmissiveBlend(timeOfDay: number): number {
  const t = wrapTimeOfDay(timeOfDay);
  if (t >= 0.36 && t < 0.6) return 0;
  if (t >= 0.6 && t < 0.82) {
    const u = (t - 0.6) / 0.22;
    return u * u * (3 - 2 * u);
  }
  if (t >= 0.82 || t < 0.2) return 1;
  if (t >= 0.2 && t < 0.36) {
    const u = (t - 0.2) / 0.16;
    return 1 - u * u * (3 - 2 * u);
  }
  return 0;
}

type WindowSlot = { mat: StandardMaterial; base: number; occupancy: number };
type SignSlot = { mat: StandardMaterial; base: number };
type TailSlot = {
  light: LightComponent;
  lensMat: StandardMaterial;
  brake: boolean;
  offIntensity: number;
  brakeIntensity: number;
  offEmissive: number;
  brakeEmissive: number;
};

const windows: WindowSlot[] = [];
const signs: SignSlot[] = [];
const tails: TailSlot[] = [];

let lastBlend = 1;

export function getNightEmissiveBlend(): number {
  return lastBlend;
}

export function registerWindowEmissive(
  mat: StandardMaterial,
  baseIntensity: number,
  occupancy: number
): void {
  mat.emissiveIntensity = 0;
  mat.update();
  windows.push({ mat, base: baseIntensity, occupancy: Math.max(0, Math.min(1, occupancy)) });
}

export function registerShopSignEmissive(mat: StandardMaterial, baseIntensity: number): void {
  mat.emissiveIntensity = 0;
  mat.update();
  signs.push({ mat, base: baseIntensity });
}

export function registerTailLightEmissive(
  light: LightComponent,
  lensMat: StandardMaterial,
  offIntensity: number,
  brakeIntensity: number,
  offEmissive: number,
  brakeEmissive: number
): void {
  lensMat.emissiveIntensity = 0;
  lensMat.update();
  tails.push({
    light,
    lensMat,
    brake: false,
    offIntensity,
    brakeIntensity,
    offEmissive,
    brakeEmissive
  });
}

export function setVehicleTailBrake(
  tailLeft: { light?: LightComponent },
  tailRight: { light?: LightComponent },
  on: boolean
): void {
  for (const slot of tails) {
    if (slot.light === tailLeft.light || slot.light === tailRight.light) slot.brake = on;
  }
}

export function applyNightEmissive(timeOfDay: number): void {
  const blend = duskEmissiveBlend(timeOfDay);
  lastBlend = blend;

  for (const w of windows) {
    const lit = blend * w.occupancy;
    w.mat.emissiveIntensity = w.base * lit;
    w.mat.update();
  }
  for (const s of signs) {
    s.mat.emissiveIntensity = s.base * blend;
    s.mat.update();
  }
  for (const t of tails) {
    const night = 0.06 + blend * 0.94;
    const intensity = (t.brake ? t.brakeIntensity : t.offIntensity) * night;
    t.light.intensity = intensity;
    const em = (t.brake ? t.brakeEmissive : t.offEmissive) * blend;
    t.lensMat.emissiveIntensity = em;
    t.lensMat.update();
  }
}

export function windowOccupancyFromHash(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  const h = s - Math.floor(s);
  if (h < 0.26) return 0;
  if (h < 0.42) return 0.35;
  return 0.55 + (h - 0.42) * 0.85;
}