/** VantageGames console bundle — higher visual floor on phones. */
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