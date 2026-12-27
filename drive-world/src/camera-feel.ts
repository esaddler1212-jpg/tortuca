/**
 * Decaying chase-cam bump + noise shake (deepnight Camera.bump / shakeS — PlayCanvas port).
 */

export type CameraFeelEvent = 'nitro' | 'hardBrake' | 'curb';

export type CameraFeelOffsets = {
  forward: number;
  up: number;
  lateral: number;
  shakeX: number;
  shakeY: number;
};

const IMPULSE: Record<
  CameraFeelEvent,
  { forward: number; up: number; lateral: number; shake: number }
> = {
  nitro: { forward: -0.38, up: 0.1, lateral: 0, shake: 0.22 },
  hardBrake: { forward: 0.32, up: 0.06, lateral: 0, shake: 0.18 },
  curb: { forward: 0, up: 0.04, lateral: 0.28, shake: 0.26 }
};

export type CameraFeelState = {
  forward: number;
  up: number;
  lateral: number;
  shakeAmp: number;
  shakePhase: number;
  cooldownUntil: Record<CameraFeelEvent, number>;
};

export function createCameraFeelState(): CameraFeelState {
  return {
    forward: 0,
    up: 0,
    lateral: 0,
    shakeAmp: 0,
    shakePhase: 0,
    cooldownUntil: { nitro: 0, hardBrake: 0, curb: 0 }
  };
}

const COOLDOWN_S: Record<CameraFeelEvent, number> = {
  nitro: 0.35,
  hardBrake: 0.45,
  curb: 0.28
};

export function triggerCameraFeel(
  state: CameraFeelState,
  event: CameraFeelEvent,
  strength: number,
  nowS: number
): CameraFeelState {
  if (strength <= 0.01) return state;
  if (nowS < state.cooldownUntil[event]) return state;
  const imp = IMPULSE[event];
  const s = Math.min(1.4, strength);
  return {
    forward: state.forward + imp.forward * s,
    up: state.up + imp.up * s,
    lateral: state.lateral + imp.lateral * s,
    shakeAmp: Math.min(1, state.shakeAmp + imp.shake * s),
    shakePhase: state.shakePhase,
    cooldownUntil: { ...state.cooldownUntil, [event]: nowS + COOLDOWN_S[event] }
  };
}

export function tickCameraFeel(
  state: CameraFeelState,
  dt: number,
  shakeStrength: number
): { state: CameraFeelState; offsets: CameraFeelOffsets } {
  const strength = Math.max(0, Math.min(1, shakeStrength));
  if (strength <= 0.01) {
    const cleared = createCameraFeelState();
    cleared.cooldownUntil = state.cooldownUntil;
    return {
      state: cleared,
      offsets: { forward: 0, up: 0, lateral: 0, shakeX: 0, shakeY: 0 }
    };
  }

  const decay = Math.exp(-dt * 8.2);
  const forward = state.forward * decay;
  const up = state.up * decay;
  const lateral = state.lateral * decay;
  const shakeAmp = state.shakeAmp * Math.exp(-dt * 11);
  const shakePhase = state.shakePhase + dt * 38;
  const shakeX = Math.sin(shakePhase * 1.7) * shakeAmp * strength * 0.11;
  const shakeY = Math.cos(shakePhase * 2.3) * shakeAmp * strength * 0.09;

  return {
    state: { ...state, forward, up, lateral, shakeAmp, shakePhase },
    offsets: {
      forward: forward * strength,
      up: up * strength,
      lateral: lateral * strength,
      shakeX,
      shakeY
    }
  };
}

/** Hard brake: throttle released while speed was high and drops quickly. */
export function detectHardBrakeBump(
  mph: number,
  lastMph: number,
  throttle: number,
  minMph: number,
  dropMph: number
): boolean {
  return throttle === 0 && lastMph >= minMph && lastMph - mph >= dropMph;
}

/** Curb scrape proxy: high yaw rate while moving. */
export function detectCurbScrape(yawRateDegPerSec: number, mph: number): boolean {
  return mph > 18 && Math.abs(yawRateDegPerSec) > 52;
}