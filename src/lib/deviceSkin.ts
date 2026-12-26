/** Device-matched HUD chrome (local pref; layered over focus-mode accents). */

import { localHour } from "../../shared/timezone";

export type DeviceSkinPreset = "default" | "iphone-17-orange-day";

/** Local wall clock 6:00–19:59 — orange iPhone skin active. */
export function isDeviceSkinDaytime(timeZone: string, now = new Date()): boolean {
  const h = localHour(timeZone, now);
  return h >= 6 && h < 20;
}

export function resolveDeviceSkinDom(preset: DeviceSkinPreset, timeZone: string, now = new Date()): "active" | "off" {
  if (preset === "default") return "off";
  if (preset === "iphone-17-orange-day" && isDeviceSkinDaytime(timeZone, now)) return "active";
  return "off";
}

export function applyDeviceSkinDom(preset: DeviceSkinPreset, timeZone: string, now = new Date()): void {
  const el = document.documentElement;
  const state = resolveDeviceSkinDom(preset, timeZone, now);
  if (state === "active" && preset !== "default") {
    el.dataset.deviceSkin = preset;
    el.dataset.deviceSkinActive = "day";
  } else {
    delete el.dataset.deviceSkin;
    delete el.dataset.deviceSkinActive;
  }
}

export const DEVICE_SKIN_LABELS: Record<DeviceSkinPreset, string> = {
  default: "Focus colors only (school / network / weekend)",
  "iphone-17-orange-day": "iPhone 17 orange — daytime (6 AM–8 PM local)",
};