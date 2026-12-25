import { applyBayQualityPreset, type BayQualityPreset } from './bay-quality';
import type { GameSettings } from './game-settings';
import { isTouchPrimary } from './mobile-platform';

/** VantageGames bundle served under `/console/*` on vantagegames1. */
export function isVantageConsoleBundle(): boolean {
  const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
  if (env?.VITE_VANTAGE_CONSOLE === '1') return true;
  if (typeof location === 'undefined') return false;
  return location.pathname.includes('/console/');
}

export function isLandscapeViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= window.innerHeight;
}

/** First-run defaults when no saved settings — phone landscape = Lush nights read. */
export function applyVantageConsoleBootDefaults(base: GameSettings): GameSettings {
  if (!isVantageConsoleBundle()) return base;
  let preset: BayQualityPreset = 'console';
  if (isTouchPrimary() && isLandscapeViewport()) preset = 'lush';
  else if (isTouchPrimary()) preset = 'balanced';
  return applyBayQualityPreset(base, preset);
}