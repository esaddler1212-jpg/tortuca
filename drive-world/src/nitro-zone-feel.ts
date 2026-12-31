import type { AppBase, Entity } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import { pulseVehicleUnderglow } from './drive-feel';

const IDLE_EXPOSURE = 0.55;
const ZONE_EXPOSURE = 0.64;

export const IDLE_FOV: Record<BayQualityPreset, number> = {
  chromebook: 71,
  balanced: 72,
  lush: 74,
  console: 73
};

export const BOOST_FOV: Record<BayQualityPreset, number> = {
  chromebook: 77,
  balanced: 79,
  lush: 86,
  console: 80
};

function canvasEl(): HTMLCanvasElement | null {
  return document.getElementById('application-canvas') as HTMLCanvasElement | null;
}

/** Midnight Club Zone read — Lush gets exposure punch + canvas grade; all presets get FOV stretch. */
export function applyNitroZoneFeel(
  app: AppBase,
  camera: Entity,
  vehicle: Entity,
  boosting: boolean,
  dt: number,
  preset: BayQualityPreset,
  flashStrength = 1
): void {
  const cam = camera.camera;
  if (!cam) return;

  const targetFov = boosting ? BOOST_FOV[preset] : IDLE_FOV[preset];
  cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 7.5);
  pulseVehicleUnderglow(vehicle, boosting);

  const flash = Math.max(0, Math.min(1, flashStrength));
  const zonePostFx = boosting && preset !== 'chromebook' && flash > 0.01;
  const lushGrade = preset === 'lush';
  const targetExp = zonePostFx
    ? lushGrade
      ? IDLE_EXPOSURE + (ZONE_EXPOSURE - IDLE_EXPOSURE) * flash
      : IDLE_EXPOSURE + 0.07 * flash
    : IDLE_EXPOSURE;
  if (zonePostFx || preset === 'lush' || !boosting) {
    app.scene.exposure += (targetExp - app.scene.exposure) * Math.min(1, dt * 6);
  }
  const el = canvasEl();
  if (el) {
    if (zonePostFx) {
      if (lushGrade) {
        const b = 1 + 0.08 * flash;
        const c = 1 + 0.06 * flash;
        const sat = 1 + 0.18 * flash;
        el.style.filter = `brightness(${b}) contrast(${c}) saturate(${sat})`;
      } else {
        const b = 1 + 0.05 * flash;
        const c = 1 + 0.04 * flash;
        const sat = 1 + 0.1 * flash;
        el.style.filter = `brightness(${b}) contrast(${c}) saturate(${sat})`;
      }
    } else {
      el.style.filter = '';
    }
  }
}

export function nitroZoneActive(preset: BayQualityPreset, boosting: boolean): boolean {
  return boosting && preset === 'lush';
}
