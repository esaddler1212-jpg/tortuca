import type { AppBase, Entity, StandardMaterial } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import type { DistrictId } from './world-config';
import { coastalRainDistrict } from './regional-weather';
import { WetRoadSsrEffect } from './wet-road-ssr-effect';

export type WetRoadController = {
  setWetness: (strength: number, district: DistrictId | null) => void;
  enabled: boolean;
};

let roadDeckMaterials: StandardMaterial[] = [];

export function registerRoadDeckMaterial(mat: StandardMaterial): void {
  roadDeckMaterials.push(mat);
}

export function applyRoadWetnessMaterial(strength: number): void {
  const w = Math.max(0, Math.min(1, strength));
  for (const mat of roadDeckMaterials) {
    mat.gloss = 0.52 + w * 0.38;
    mat.metalness = 0.06 + w * 0.28;
    mat.diffuse.set(0.1 - w * 0.02, 0.105 - w * 0.02, 0.11 - w * 0.01);
    mat.update();
  }
}

export function wetRoadStrengthForDistrict(
  district: DistrictId | null,
  coastalWeatherEnabled: boolean
): number {
  const base = coastalWeatherEnabled && coastalRainDistrict(district) ? 1 : 0.82;
  return base;
}

export function installWetRoadReflections(
  app: AppBase,
  camera: Entity,
  preset: BayQualityPreset,
  coastalWeatherEnabled: boolean
): WetRoadController {
  const cam = camera.camera;
  if (!cam) {
    return { enabled: false, setWetness: () => {} };
  }

  if (preset === 'chromebook') {
    applyRoadWetnessMaterial(0.7);
    return { enabled: false, setWetness: (s) => applyRoadWetnessMaterial(s) };
  }

  cam.requestSceneColorMap(true);
  const effect = new WetRoadSsrEffect(app.graphicsDevice);
  effect.wetStrength = coastalWeatherEnabled ? 0.88 : 0.75;
  cam.postEffects.addEffect(effect);

  return {
    enabled: true,
    setWetness(strength, district) {
      const s = wetRoadStrengthForDistrict(district, coastalWeatherEnabled) * strength;
      effect.wetStrength = Math.max(0, Math.min(1, s));
      applyRoadWetnessMaterial(s);
    }
  };
}