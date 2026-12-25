import './pc-global';
import {
  AppBase,
  AppOptions,
  Asset,
  AssetListLoader,
  CameraComponentSystem,
  CollisionComponentSystem,
  Color,
  Entity,
  FILLMODE_FILL_WINDOW,
  Keyboard,
  LightComponentSystem,
  ModelComponentSystem,
  RESOLUTION_AUTO,
  RenderComponentSystem,
  RigidBodyComponentSystem,
  ScriptComponentSystem,
  BinaryHandler,
  ContainerHandler,
  JsonHandler,
  MaterialHandler,
  RenderHandler,
  ScriptHandler,
  TextureHandler,
  WasmModule,
  createGraphicsDevice
} from 'playcanvas';

import { preloadDeckPbr } from './deck-pbr';
import { applyCityNightsSky } from './sky-env-cn';
import { preloadBuildingPbr } from './building-pbr';
import { buildDrivingWorld } from './build-world';
import { placeDistrictKenneyProps } from './build-kenney-districts';
import { placeFreewayKenneyProps } from './build-kenney-freeway';
import { placeNatureKenneyProps } from './build-kenney-nature';
import { placeFreewayRoadProps } from './build-kenney-roads';
import { placeSuburbanKenneyProps } from './build-kenney-suburban';
import { placeOsmLandmarkMarkers } from './build-osm-landmarks';
import { startGameSession } from './game-loop';
import { installOpenworldDevCommands } from './openworldjs/dev-commands';
import { getHudSnapshot, requestSkipWaymo } from './game-bridge';
import { runCityNightsSelfTests } from './cn-self-tests';
import { installMobileShell } from './install-mobile-shell';
import { isIOS, recommendedPixelRatio } from './mobile-platform';
import { applyFrameCap, applyResolutionScale, installRenderCap } from './console-graphics';
import { loadSettings, type GameSettings } from './game-settings';
import { setMasterVolume, setSfxVolume } from './game-audio';
import { tryMergeCloudOnBoot } from './game-cloud-save';
import { preloadAllVehicleModels, preloadBootVehicleModels, preloadGarageStarterModels } from './vehicle-gltf';
import { mountReactHud } from './hud/mount';
import { applyDayNightCycle, createDayNightCycle, type DayNightCycle } from './day-night-cycle';
import { applyNightEmissive } from './night-emissive';
import { installWetRoadReflections } from './wet-road-reflections';
import { NIGHT_AMBIENT, NIGHT_SKY } from './night-palette';
import { WORLD_HALF_M } from './world-config';

WasmModule.setConfig('Ammo', {
  glueUrl: './ammo/ammo.wasm.js',
  wasmUrl: './ammo/ammo.wasm.wasm'
});

await new Promise<void>((resolve) => {
  WasmModule.getInstance('Ammo', () => resolve());
});

installMobileShell();
mountReactHud();
installOpenworldDevCommands();

const canvas = document.getElementById('application-canvas') as HTMLCanvasElement;
const speedEl = document.getElementById('speed') as HTMLParagraphElement;

const device = await createGraphicsDevice(canvas, {
  antialias: false,
  powerPreference: isIOS() ? 'low-power' : 'high-performance'
});
const basePixelRatio = recommendedPixelRatio();
const bootSettings = loadSettings();
applyResolutionScale(device, bootSettings, basePixelRatio);
setMasterVolume(bootSettings.masterVolume);
setSfxVolume(bootSettings.sfxVolume ?? 0.9);

const options = new AppOptions();
options.graphicsDevice = device;
options.keyboard = new Keyboard(window);

const vehicleScript = new Asset('vehicle-script', 'script', { url: './scripts/vehicle.js' });
options.componentSystems = [
  RenderComponentSystem,
  ModelComponentSystem,
  CameraComponentSystem,
  LightComponentSystem,
  ScriptComponentSystem,
  CollisionComponentSystem,
  RigidBodyComponentSystem
];
options.resourceHandlers = [
  ScriptHandler,
  RenderHandler,
  MaterialHandler,
  TextureHandler,
  JsonHandler,
  BinaryHandler,
  ContainerHandler
];

const app = new AppBase(canvas);
app.init(options);
app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
app.setCanvasResolution(RESOLUTION_AUTO);

const resize = () => app.resizeCanvas();
window.addEventListener('resize', resize);

await new Promise<void>((resolve) => {
  new AssetListLoader([vehicleScript], app.assets).load(() => resolve());
});

app.start();
installRenderCap(app);
applyFrameCap(app, bootSettings);
window.addEventListener('drive-world:settings', (ev) => {
  const s = { ...loadSettings(), ...(ev as CustomEvent<Partial<GameSettings>>).detail };
  applyResolutionScale(device, s, basePixelRatio);
  applyFrameCap(app, s);
  setMasterVolume(s.masterVolume);
  setSfxVolume(s.sfxVolume ?? 0.9);
  app.resizeCanvas();
});

app.scene.ambientLight = NIGHT_AMBIENT.clone();
const lushRead =
  bootSettings.bayQualityPreset === 'lush' || bootSettings.bayQualityPreset === 'console';
app.scene.exposure = lushRead ? 0.62 : 0.55;
app.scene.fogStart = 60;
app.scene.fogEnd = Math.min(2200, WORLD_HALF_M * 0.85);

try {
  await tryMergeCloudOnBoot();
} catch {
  /* optional cloud */
}
try {
  await preloadBootVehicleModels(app);
  await preloadGarageStarterModels(app);
} catch (err) {
  console.warn('[city-nights] Boot vehicle models failed to preload; block fallback only.', err);
}
void preloadAllVehicleModels(app).catch(() => {
  console.warn('[city-nights] Background vehicle preload incomplete.');
});

await preloadDeckPbr(app);
await preloadBuildingPbr(app);
await applyCityNightsSky(app, bootSettings);
buildDrivingWorld(app);
void placeDistrictKenneyProps(app);
void placeFreewayKenneyProps(app);
void placeNatureKenneyProps(app);
void placeFreewayRoadProps(app);
void placeSuburbanKenneyProps(app);
void placeOsmLandmarkMarkers(app);

const baseShadowDistance = isIOS() ? 80 : 140;
const sunLight = new Entity('sun-light');
sunLight.addComponent('light', {
  type: 'directional',
  color: new Color(0.45, 0.5, 0.75),
  intensity: 0.22,
  castShadows: !isIOS(),
  shadowDistance: baseShadowDistance,
  shadowResolution: isIOS() ? 512 : 1024
});
sunLight.setEulerAngles(55, 30, 0);
app.root.addChild(sunLight);

const camera = new Entity('camera');
camera.addComponent('camera', {
  fov: 74,
  farClip: 3600,
  clearColor: NIGHT_SKY.clone()
});
app.root.addChild(camera);

const dayNight = createDayNightCycle(app, sunLight, camera, baseShadowDistance);
applyDayNightCycle(dayNight);
applyNightEmissive(dayNight.timeOfDay);
const wetRoad = installWetRoadReflections(app, camera, bootSettings.bayQualityPreset, bootSettings.coastalWeatherEnabled !== false);
startGameSession(app, speedEl, dayNight, wetRoad);

if (new URLSearchParams(location.search).has('cnDebug')) {
  let renders = 0;
  let ticks = 0;
  const baseRender = app.render.bind(app);
  app.render = () => {
    renders++;
    baseRender();
  };
  app.on('update', () => ticks++);
  (window as unknown as { __cityNights?: unknown }).__cityNights = {
    app,
    renders: () => renders,
    ticks: () => ticks,
    hud: getHudSnapshot,
    runSelfTests: runCityNightsSelfTests,
    skipCinematic: requestSkipWaymo
  };
}
