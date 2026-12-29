import type { AppBase, Entity, StandardMaterial } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import type { DistrictId } from './world-config';
import { coastalRainDistrict } from './regional-weather';
import { DrivingMotionBlurEffect, screenMotionVector } from './driving-motion-blur-effect';
import { WetRoadSsrEffect } from './wet-road-ssr-effect';

export type DrivingCameraPost = {
  setWetness: (strength: number, district: DistrictId | null) => void;
  setMotionBlur: (mph: number, steer: number, yawRateDegPerSec: number, blurScale?: number) => void;
  enabled: boolean;
};

/** @deprecated */ export type WetRoadController = DrivingCameraPost;

const roadDeckMaterials: StandardMaterial[] = [];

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

export function installDrivingCameraPost(
  app: AppBase,
  camera: Entity,
  preset: BayQualityPreset,
  coastalWeatherEnabled: boolean
): DrivingCameraPost {
  const cam = camera.camera;
  if (!cam) {
    return { enabled: false, setWetness: () => {}, setMotionBlur: () => {} };
  }

  if (preset === 'chromebook') {
    applyRoadWetnessMaterial(0.7);
    return {
      enabled: false,
      setWetness: (s) => applyRoadWetnessMaterial(s),
      setMotionBlur: () => {}
    };
  }

  cam.requestSceneColorMap(true);
  const wet = new WetRoadSsrEffect(app.graphicsDevice);
  wet.wetStrength = coastalWeatherEnabled ? 0.88 : 0.75;
  const motion = new DrivingMotionBlurEffect(app.graphicsDevice);
  cam.postEffects.addEffect(wet);
  cam.postEffects.addEffect(motion);

  return {
    enabled: true,
    setWetness(strength, district) {
      const s = wetRoadStrengthForDistrict(district, coastalWeatherEnabled) * strength;
      wet.wetStrength = Math.max(0, Math.min(1, s));
      applyRoadWetnessMaterial(s);
    },
    setMotionBlur(mph, steer, yawRateDegPerSec, blurScale = 1) {
      const scale = Math.max(0, Math.min(1, blurScale));
      if (scale <= 0.01) {
        motion.velocityX = 0;
        motion.velocityY = 0;
        motion.strength = 0;
        return;
      }
      const { x, y, strength } = screenMotionVector(mph, steer, yawRateDegPerSec);
      motion.velocityX = x;
      motion.velocityY = y;
      motion.strength = strength * scale;
    }
  };
}

export const installWetRoadReflections = installDrivingCameraPost;