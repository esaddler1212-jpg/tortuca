import { Color, Entity, type AppBase, type LightComponent } from 'playcanvas';

import { NIGHT_AMBIENT, NIGHT_FOG, NIGHT_SKY } from './night-palette';

/** Canonical clock: 0 = midnight, 0.25 = sunrise, 0.5 = solar noon, 0.75 = sunset, wraps at 1. */
export type DayNightCycle = {
  timeOfDay: number;
  autoAdvance: boolean;
  dayLengthSec: number;
  sun: Entity;
  camera: Entity;
  app: AppBase;
  baseShadowDistance: number;
};

const SKY_BLUE = new Color(0.38, 0.58, 0.92);
const SKY_ORANGE = new Color(0.95, 0.45, 0.22);
const SKY_PURPLE = new Color(0.22, 0.12, 0.38);
const SUN_DAY = new Color(1, 0.97, 0.88);
const SUN_DUSK = new Color(1, 0.55, 0.28);
const SUN_MOON = new Color(0.55, 0.62, 0.92);
const DAY_AMBIENT = new Color(0.42, 0.44, 0.48);

const scratch = {
  sky: new Color(),
  fog: new Color(),
  ambient: new Color(),
  sun: new Color()
};

export function wrapTimeOfDay(t: number): number {
  return ((t % 1) + 1) % 1;
}

function smooth01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function lerpColor(a: Color, b: Color, t: number, out: Color): Color {
  out.r = a.r + (b.r - a.r) * t;
  out.g = a.g + (b.g - a.g) * t;
  out.b = a.b + (b.b - a.b) * t;
  return out;
}

/** Piecewise sky: purple night → orange dawn/dusk → blue day. */
export function skyPaletteAt(timeOfDay: number): {
  sky: Color;
  fog: Color;
  ambient: Color;
  sunColor: Color;
  sunIntensity: number;
  exposure: number;
  nightness: number;
} {
  const t = wrapTimeOfDay(timeOfDay);
  const elev = Math.sin((t - 0.25) * Math.PI * 2);
  const dayness = smooth01((elev + 0.12) / 1.05);

  const sky = scratch.sky;
  if (t < 0.18) {
    lerpColor(SKY_PURPLE, NIGHT_SKY, smooth01(t / 0.18), sky);
  } else if (t < 0.28) {
    lerpColor(SKY_PURPLE, SKY_ORANGE, smooth01((t - 0.18) / 0.1), sky);
  } else if (t < 0.38) {
    lerpColor(SKY_ORANGE, SKY_BLUE, smooth01((t - 0.28) / 0.1), sky);
  } else if (t < 0.62) {
    sky.copy(SKY_BLUE);
  } else if (t < 0.72) {
    lerpColor(SKY_BLUE, SKY_ORANGE, smooth01((t - 0.62) / 0.1), sky);
  } else if (t < 0.84) {
    lerpColor(SKY_ORANGE, SKY_PURPLE, smooth01((t - 0.72) / 0.12), sky);
  } else {
    lerpColor(SKY_PURPLE, NIGHT_SKY, smooth01((t - 0.84) / 0.16), sky);
  }

  const fog = lerpColor(NIGHT_FOG, sky, 0.35 + dayness * 0.4, scratch.fog);
  const ambient = lerpColor(NIGHT_AMBIENT, DAY_AMBIENT, dayness, scratch.ambient);
  const sunColor =
    dayness > 0.55
      ? lerpColor(SUN_DUSK, SUN_DAY, smooth01((dayness - 0.55) / 0.45), scratch.sun)
      : lerpColor(SUN_MOON, SUN_DUSK, smooth01(dayness / 0.55), scratch.sun);

  const sunIntensity = 0.08 + dayness * 1.05;
  const exposure = 0.32 + dayness * 0.38;
  const nightness = 1 - dayness;

  return {
    sky: sky.clone(),
    fog: fog.clone(),
    ambient: ambient.clone(),
    sunColor: sunColor.clone(),
    sunIntensity,
    exposure,
    nightness
  };
}

export function sunAnglesForTime(timeOfDay: number): { pitchDeg: number; yawDeg: number; aboveHorizon: number } {
  const t = wrapTimeOfDay(timeOfDay);
  const arc = (t - 0.25) * Math.PI * 2;
  const elev = Math.sin(arc);
  const pitchDeg = -18 + elev * 92;
  const yawDeg = 35 + t * 215;
  return { pitchDeg, yawDeg, aboveHorizon: Math.max(0, elev) };
}

export function createDayNightCycle(
  app: AppBase,
  sun: Entity,
  camera: Entity,
  baseShadowDistance: number
): DayNightCycle {
  return {
    timeOfDay: 0.72,
    autoAdvance: true,
    dayLengthSec: 720,
    sun,
    camera,
    app,
    baseShadowDistance
  };
}

export function tickDayNightCycle(cycle: DayNightCycle, dt: number): void {
  if (!cycle.autoAdvance) return;
  cycle.timeOfDay = wrapTimeOfDay(cycle.timeOfDay + dt / Math.max(60, cycle.dayLengthSec));
}

export function applyDayNightCycle(cycle: DayNightCycle): {
  exposure: number;
  nightness: number;
} {
  const pal = skyPaletteAt(cycle.timeOfDay);
  const angles = sunAnglesForTime(cycle.timeOfDay);

  cycle.app.scene.ambientLight = pal.ambient;
  cycle.app.scene.fog.color = pal.fog;

  const cam = cycle.camera.camera;
  if (cam) cam.clearColor = pal.sky;

  cycle.sun.setEulerAngles(angles.pitchDeg, angles.yawDeg, 0);
  const light = cycle.sun.light as LightComponent | undefined;
  if (light) {
    light.color = pal.sunColor;
    light.intensity = pal.sunIntensity;
    const lowSun = 1 - smooth01(angles.aboveHorizon / 0.35);
    const stretch = 1 + lowSun * 2.8;
    light.shadowDistance = cycle.baseShadowDistance * stretch;
    light.shadowBias = 0.04 + lowSun * 0.07;
    light.normalOffsetBias = 0.3 + lowSun * 0.45;
  }

  if (cycle.app.scene.skybox) {
    cycle.app.scene.skyboxIntensity = 0.06 + pal.nightness * 0.5;
  }

  return { exposure: pal.exposure, nightness: pal.nightness };
}

export function setTimeOfDay(cycle: DayNightCycle, t: number): void {
  cycle.timeOfDay = wrapTimeOfDay(t);
}