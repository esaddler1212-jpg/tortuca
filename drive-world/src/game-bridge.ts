import type { AutopilotPreset } from './autopilot-cruise';
import type { CameraMode, GamePhase, SavedProgress } from './game-progress';
import { loadSettings } from './game-settings';
import type { LandmarkDef } from './landmark-registry';
import type { GameSettings } from './game-settings';
import type { DistrictId } from './world-config';

export type { CameraMode };

export type NavTarget = {
  label: string;
  x: number;
  z: number;
  scenicId?: string;
};

export type HudSnapshot = {
  playerX: number;
  playerZ: number;
  yaw: number;
  mph: number;
  phase: GamePhase;
  ridingWaymo: boolean;
  progress: SavedProgress | null;
  nextLandmark: Pick<LandmarkDef, 'id' | 'name' | 'x' | 'z'> | null;
  cameraMode: CameraMode;
  waterPhase: number;
  photoMode: boolean;
  /** Orbit camera around car in photo mode (degrees / meters). */
  photoOrbit?: { yawDeg: number; pitchDeg: number; radiusM: number };
  photoExposure?: number;
  nearGarage: boolean;
  settings: GameSettings;
  flightMode?: boolean;
  autopilotActive?: boolean;
  autopilotPreset?: AutopilotPreset;
  atVista?: boolean;
  vistaName?: string | null;
  vistaPulse?: number;
  nearGarageReplay?: boolean;
  district?: DistrictId;
  /** 0–1 day-night clock (midnight → sunrise → noon → sunset). */
  timeOfDay?: number;
  atSafehouse?: boolean;
  homeSafehouseName?: string;
  serviceSafehouseName?: string;
  homeServiceMode?: 'valet' | 'garage';
  streetName?: string | null;
  fuelPercent?: number;
  nearGas?: boolean;
  parkingSpotName?: string;
  activeSideshowName?: string;
  navTarget?: NavTarget | null;
  navObjective?: NavTarget | null;
  navTurnLabel?: string;
  navRoutePoints?: { x: number; z: number }[];
  storefrontStripLabel?: string | null;
  /** 0–100 nitro tank (Midnight Club–style boost) */
  nitroPercent?: number;
  nitroBoosting?: boolean;
  /** Neon Drift–style near-miss chain (0 when idle). */
  nearMissChain?: number;
  /** Lush preset + boost — MC Nitro Zone grade */
  nitroZoneActive?: boolean;
  driftScore?: number;
  driftGoal?: number;
  driftPadName?: string | null;
  dragTreeLabel?: string | null;
  timeAttackElapsedMs?: number | null;
  timeAttackProgress?: string | null;
  heatHunted?: boolean;
  ghostRivalLabel?: string | null;
  pinnedChapterLabel?: string | null;
  pinnedChapterHint?: string | null;
  landmarkSprintLabel?: string | null;
  /** Ghost circuit minimap segments (3 routes). */
  ghostCircuitRoutes?: { id: string; name: string; x1: number; z1: number; x2: number; z2: number; pbMs: number }[];
  ghostCircuitRoster?: string | null;
  garageInteriorCam?: boolean;
  gamepadConnected?: boolean;
  simPaused?: boolean;
  /** Tokyo bonus map active (minimap / nav switch to Tokyo bounds). */
  inTokyo?: boolean;
  /** Board-flight prompt at SFO gate / Haneda pad. */
  flightPrompt?: { label: string; ready: boolean; detail?: string } | null;
  /** Cinematic flight in progress (0–1 fade to black between legs). */
  flightCinematic?: { label: string; fade: number } | null;
  /** Bay-wide street rep 0–100 */
  streetRepPercent?: number;
  streetRepRankLabel?: string;
  /** Current district rep when driving */
  regionRepPercent?: number;
  regionRepLabel?: string;
};

export type TouchDrive = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  climb: boolean;
  descend: boolean;
  nitro: boolean;
};

type HudListener = (snap: HudSnapshot) => void;

let snapshot: HudSnapshot = {
  playerX: 0,
  playerZ: 0,
  yaw: 0,
  mph: 0,
  phase: 'waymo_ride',
  ridingWaymo: false,
  progress: null,
  nextLandmark: null,
  cameraMode: 'chase',
  waterPhase: 0,
  photoMode: false,
  nearGarage: false,
  settings: loadSettings(),
  flightMode: false
};

const listeners = new Set<HudListener>();

let skipWaymoHandler: (() => void) | null = null;
let toggleCameraHandler: (() => void) | null = null;
let togglePhotoHandler: (() => void) | null = null;
let setPhotoExposureHandler: ((value: number) => void) | null = null;
let fastTravelHandler: ((d: DistrictId) => void) | null = null;
let landHereHandler: ((x: number, z: number, label: string) => void) | null = null;
let navTarget: NavTarget | null = null;
let toggleAutopilotHandler: (() => void) | null = null;
let cycleAutopilotPresetHandler: (() => void) | null = null;
let savePhotoCardHandler: (() => void) | null = null;
let waymoReplayHandler: (() => void) | null = null;
let vistaCamHandler: (() => void) | null = null;
let setHomeSafehouseHandler: ((id: string) => void) | null = null;
let claimSafehouseHandler: ((name: string) => void) | null = null;
let startTaxiHandler: ((contractId: string) => void) | null = null;
let dynoPullHandler: (() => void) | null = null;
let boardFlightHandler: (() => void) | null = null;
let vehicleSwapHandler: ((vehicleId: string) => void) | null = null;

let touchDrive: TouchDrive = {
  up: false,
  down: false,
  left: false,
  right: false,
  climb: false,
  descend: false,
  nitro: false
};

export function publishHud(patch: Partial<HudSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  for (const fn of listeners) fn(snapshot);
}

export function subscribeHud(fn: HudListener): () => void {
  listeners.add(fn);
  fn(snapshot);
  return () => listeners.delete(fn);
}

export function getHudSnapshot(): HudSnapshot {
  return snapshot;
}

export function registerSkipWaymo(fn: () => void): void {
  skipWaymoHandler = fn;
}

export function registerToggleCamera(fn: () => void): void {
  toggleCameraHandler = fn;
}

export function registerTogglePhoto(fn: () => void): void {
  togglePhotoHandler = fn;
}

export function registerSetPhotoExposure(fn: (value: number) => void): void {
  setPhotoExposureHandler = fn;
}

export function requestSetPhotoExposure(value: number): void {
  setPhotoExposureHandler?.(value);
}

export function registerFastTravel(fn: (d: DistrictId) => void): void {
  fastTravelHandler = fn;
}

export function registerLandHere(fn: (x: number, z: number, label: string) => void): void {
  landHereHandler = fn;
}

export function requestLandHere(x: number, z: number, label: string): void {
  landHereHandler?.(x, z, label);
}

export function requestSetNavTarget(target: NavTarget | null): void {
  navTarget = target;
  publishHud({ navTarget: target });
}

export function getNavTarget(): NavTarget | null {
  return navTarget;
}

export function registerToggleAutopilot(fn: () => void): void {
  toggleAutopilotHandler = fn;
}

export function requestToggleAutopilot(): void {
  toggleAutopilotHandler?.();
}

export function registerCycleAutopilotPreset(fn: () => void): void {
  cycleAutopilotPresetHandler = fn;
}

export function requestCycleAutopilotPreset(): void {
  cycleAutopilotPresetHandler?.();
}

export function registerSavePhotoCard(fn: () => void): void {
  savePhotoCardHandler = fn;
}

export function requestSavePhotoCard(): void {
  savePhotoCardHandler?.();
}

export function registerWaymoReplay(fn: () => void): void {
  waymoReplayHandler = fn;
}

export function requestWaymoReplay(): void {
  waymoReplayHandler?.();
}

export function registerVistaCam(fn: () => void): void {
  vistaCamHandler = fn;
}

export function requestVistaCam(): void {
  vistaCamHandler?.();
}

export function registerSetHomeSafehouse(fn: (id: string) => void): void {
  setHomeSafehouseHandler = fn;
}

export function requestSetHomeSafehouse(id: string): void {
  setHomeSafehouseHandler?.(id);
}

export function registerClaimSafehouse(fn: (name: string) => void): void {
  claimSafehouseHandler = fn;
}

export function requestClaimSafehouse(name: string): void {
  claimSafehouseHandler?.(name);
}

export function registerStartTaxi(fn: (contractId: string) => void): void {
  startTaxiHandler = fn;
}

export function requestStartTaxi(contractId: string): void {
  startTaxiHandler?.(contractId);
}

export function registerDynoPull(fn: () => void): void {
  dynoPullHandler = fn;
}

export function requestDynoPull(): void {
  dynoPullHandler?.();
}

export function requestSkipWaymo(): void {
  skipWaymoHandler?.();
}

export function requestToggleCamera(): void {
  toggleCameraHandler?.();
}

export function requestTogglePhoto(): void {
  togglePhotoHandler?.();
}

export function requestFastTravel(district: DistrictId): void {
  fastTravelHandler?.(district);
}

export function setTouchDrive(partial: Partial<TouchDrive>): void {
  touchDrive = { ...touchDrive, ...partial };
}

export function getTouchDrive(): TouchDrive {
  return touchDrive;
}

export function isTouchDriveActive(): boolean {
  return (
    touchDrive.up ||
    touchDrive.down ||
    touchDrive.left ||
    touchDrive.right ||
    touchDrive.climb ||
    touchDrive.descend ||
    touchDrive.nitro
  );
}

export function computeTouchControls(): { steering: number; throttle: number; vertical: number; nitro: boolean } {
  const t = touchDrive;
  let steering = 0;
  let throttle = 0;
  let vertical = 0;
  if (t.left) steering += 1;
  if (t.right) steering -= 1;
  if (t.up) throttle += 1;
  if (t.down) throttle -= 1;
  if (t.climb) vertical += 1;
  if (t.descend) vertical -= 1;
  return { steering, throttle, vertical, nitro: t.nitro };
}

export function registerBoardFlight(fn: () => void): void {
  boardFlightHandler = fn;
}

export function requestBoardFlight(): void {
  boardFlightHandler?.();
}

export function registerVehicleSwap(fn: (vehicleId: string) => void): void {
  vehicleSwapHandler = fn;
}

export function requestVehicleSwap(vehicleId: string): void {
  vehicleSwapHandler?.(vehicleId);
}
