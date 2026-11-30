import { Color, FOG_LINEAR, type AppBase } from 'playcanvas';
import type { BattleworldUniverse } from './battleworld';
import { UNIVERSE_FOG_TINT, UNIVERSE_SKY_AMBIENT } from './battleworld-districts';
import type { QualityTier } from './quality-tier';

/** Poly Haven CC0 — remote equirectangular (no local install). */
const POLYHAVEN_SKY_JPG =
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/jpg/1k/kloofendal_48d_partly_cloudy_puresky_1k.jpg';

export function applyCinematicBattleworldSky(app: AppBase): void {
  app.scene.exposure = 1.12;
  app.scene.ambientLight = new Color(0.42, 0.46, 0.52);
  app.scene.fog.type = FOG_LINEAR;
  app.scene.fogStart = 120;
  app.scene.fogEnd = 14000;
  app.scene.fogColor = new Color(0.48, 0.62, 0.82);
  const cam = app.root.findByName('camera') as import('playcanvas').Entity | null;
  const clear = new Color(0.38, 0.55, 0.78);
  if (cam?.camera) cam.camera.clearColor = clear;
}

export async function applySkyEnvironment(app: AppBase, tier: QualityTier): Promise<void> {
  applyCinematicBattleworldSky(app);
  app.scene.exposure = tier === 'low' ? 0.98 : app.scene.exposure;
  app.scene.ambientLight =
    tier === 'low' ? new Color(0.32, 0.36, 0.42) : app.scene.ambientLight;

  if (tier === 'low') return;

  await new Promise<void>((resolve) => {
    app.assets.loadFromUrl(POLYHAVEN_SKY_JPG, 'texture', (err, asset) => {
      if (!err && asset?.resource) {
        app.scene.skybox = asset.resource;
        app.scene.skyboxIntensity = tier === 'high' ? 1.15 : 0.85;
        app.scene.skyboxMip = 0;
      }
      resolve();
    });
  });
}

/** Optional Open-Meteo cloud code → fog tint (already used in Tortuca Pulse). */
export async function fetchBayWeatherMood(): Promise<{ cloud: number; wind: number } | null> {
  try {
    const res = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=37.77&longitude=-122.42&current=cloud_cover,wind_speed_10m'
    );
    if (!res.ok) return null;
    const j = (await res.json()) as { current?: { cloud_cover?: number; wind_speed_10m?: number } };
    const c = j.current;
    if (!c) return null;
    return { cloud: c.cloud_cover ?? 40, wind: c.wind_speed_10m ?? 8 };
  } catch {
    return null;
  }
}

let lastUniverseFog: BattleworldUniverse | null = null;
let lastUniverseSky: BattleworldUniverse | null = null;

/** Subtle fog tint when flying over a Marvel / DC / DBZ district. */
export function applyBattleworldUniverseFog(app: AppBase, universe: BattleworldUniverse): void {
  if (lastUniverseFog === universe) return;
  lastUniverseFog = universe;
  const [r, g, b] = UNIVERSE_FOG_TINT[universe];
  const base = app.scene.fogColor ?? new Color(0.04, 0.05, 0.09);
  app.scene.fogColor = new Color(
    Math.min(1, base.r + r),
    Math.min(1, base.g + g),
    Math.min(1, base.b + b)
  );
}

/** Sky + ambient tint when over a district (pairs with colored planet rim). */
export function applyBattleworldUniverseSky(app: AppBase, universe: BattleworldUniverse): void {
  if (lastUniverseSky === universe) return;
  lastUniverseSky = universe;
  const [r, g, b] = UNIVERSE_SKY_AMBIENT[universe];
  const base = app.scene.ambientLight ?? new Color(0.28, 0.3, 0.38);
  app.scene.ambientLight = new Color(
    Math.min(1, base.r * 0.55 + r),
    Math.min(1, base.g * 0.55 + g),
    Math.min(1, base.b * 0.55 + b)
  );
  app.scene.exposure = universe === 'dbz' ? 1.12 : universe === 'dc' ? 1.02 : 1.08;
}

export function applyWeatherMood(app: AppBase, mood: { cloud: number; wind: number } | null): void {
  if (!mood) return;
  const density = Math.min(1, mood.cloud / 100);
  app.scene.fogStart = 80 + density * 120;
  app.scene.fogEnd = 2200 - density * 400;
  app.scene.fogColor = new Color(
    0.04 + density * 0.08,
    0.05 + density * 0.07,
    0.09 + density * 0.06
  );
}
