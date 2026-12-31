import { Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import { CITY_HUBS, pointInCityHub, type CityHub } from './city-map-registry';
import { snapToBayGround } from './openworldjs/ground-snap';
import {
  onHubRoadDeck,
  onHubSidewalk,
  sidewalkRepelFromRoad,
  sidewalkWalkTangent,
  streetDeckY
} from './street-utils';

type Pedestrian = {
  root: Entity;
  hub: CityHub;
  x: number;
  z: number;
  vx: number;
  vz: number;
  speed: number;
  dirSign: number;
  hue: number;
};

const pedestrians: Pedestrian[] = [];

const CROWD_HUB_IDS = new Set([
  'sf-downtown',
  'oakland-lake',
  'vallejo-harbor',
  'sj-downtown',
  'peninsula-mid',
  'marin-bridge'
]);

const SEP_RADIUS_M = 1.45;
const SEP_RADIUS2 = SEP_RADIUS_M * SEP_RADIUS_M;

function crowdBudget(preset: BayQualityPreset): number {
  if (preset === 'chromebook') return 14;
  if (preset === 'lush') return 56;
  return 34;
}

function hubsForCrowd(preset: BayQualityPreset): CityHub[] {
  const all = CITY_HUBS.filter((h) => CROWD_HUB_IDS.has(h.id));
  if (preset === 'chromebook') return all.slice(0, 3);
  if (preset === 'lush') return all;
  return all.slice(0, 5);
}

function randomSidewalkPoint(hub: CityHub, rng: () => number): { x: number; z: number } | null {
  const blockM = hub.blockM ?? 52;
  for (let attempt = 0; attempt < 48; attempt++) {
    const x = hub.centerX + (rng() * 2 - 1) * hub.radiusM * 0.88;
    const z = hub.centerZ + (rng() * 2 - 1) * hub.radiusM * 0.88;
    if (!pointInCityHub(x, z, hub)) continue;
    if (onHubSidewalk(x, z, hub)) return { x, z };
    void blockM;
  }
  return null;
}

function makePedMaterial(hue: number): StandardMaterial {
  const mat = new StandardMaterial();
  mat.diffuse = new Color(0.35 + hue * 0.2, 0.32, 0.38);
  mat.emissive = new Color(0.55 + hue * 0.15, 0.45, 0.5);
  mat.emissiveIntensity = 0.12;
  mat.update();
  return mat;
}

export function spawnSidewalkCrowd(app: AppBase, preset: BayQualityPreset = 'balanced'): void {
  for (const p of pedestrians) p.root.destroy();
  pedestrians.length = 0;

  const budget = crowdBudget(preset);
  const hubs = hubsForCrowd(preset);
  let seed = 90210;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  let placed = 0;
  let guard = 0;
  while (placed < budget && guard < budget * 80) {
    guard++;
    const hub = hubs[Math.floor(rng() * hubs.length)]!;
    const spot = randomSidewalkPoint(hub, rng);
    if (!spot) continue;

    const hue = rng();
    const root = new Entity(`ped-${hub.id}-${placed}`);
    root.setLocalScale(0.42, 1.05, 0.36);
    root.addComponent('render', { type: 'box', material: makePedMaterial(hue) });
    app.root.addChild(root);

    const speed = 1.05 + rng() * 0.95;
    const dirSign = rng() > 0.5 ? 1 : -1;
    pedestrians.push({
      root,
      hub,
      x: spot.x,
      z: spot.z,
      vx: 0,
      vz: 0,
      speed,
      dirSign,
      hue
    });
    placed++;
  }
}

function cellKey(ix: number, iz: number): string {
  return `${ix},${iz}`;
}

function buildNeighborGrid(cellM: number): Map<string, number[]> {
  const grid = new Map<string, number[]>();
  pedestrians.forEach((p, i) => {
    const ix = Math.floor(p.x / cellM);
    const iz = Math.floor(p.z / cellM);
    const key = cellKey(ix, iz);
    const bucket = grid.get(key) ?? [];
    bucket.push(i);
    grid.set(key, bucket);
  });
  return grid;
}

function steerPedestrian(p: Pedestrian, dt: number, grid: Map<string, number[]>, selfIndex: number): void {
  const tangent = sidewalkWalkTangent(p.x, p.z, p.hub);
  let ax = tangent.x * p.dirSign;
  let az = tangent.z * p.dirSign;
  const tanLen = Math.hypot(ax, az) || 1;
  ax /= tanLen;
  az /= tanLen;

  const cellM = 5;
  const ix = Math.floor(p.x / cellM);
  const iz = Math.floor(p.z / cellM);
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const bucket = grid.get(cellKey(ix + dx, iz + dz));
      if (!bucket) continue;
      for (const j of bucket) {
        if (j === selfIndex) continue;
        const other = pedestrians[j]!;
        const ox = p.x - other.x;
        const oz = p.z - other.z;
        const d2 = ox * ox + oz * oz;
        if (d2 > SEP_RADIUS2 || d2 < 1e-5) continue;
        const d = Math.sqrt(d2);
        const strength = ((SEP_RADIUS_M - d) / SEP_RADIUS_M) * 4.2;
        ax += (ox / d) * strength;
        az += (oz / d) * strength;
      }
    }
  }

  const repel = sidewalkRepelFromRoad(p.x, p.z, p.hub);
  ax += repel.x;
  az += repel.z;
  if (onHubRoadDeck(p.x, p.z, p.hub)) {
    ax += repel.x * 2.5;
    az += repel.z * 2.5;
  }

  if (!onHubSidewalk(p.x, p.z, p.hub) && !onHubRoadDeck(p.x, p.z, p.hub)) {
    const back = sidewalkRepelFromRoad(p.x, p.z, p.hub);
    ax += back.x * 1.4;
    az += back.z * 1.4;
  }

  const aLen = Math.hypot(ax, az) || 1;
  const desiredVx = (ax / aLen) * p.speed;
  const desiredVz = (az / aLen) * p.speed;
  const blend = Math.min(1, 4.5 * dt);
  p.vx += (desiredVx - p.vx) * blend;
  p.vz += (desiredVz - p.vz) * blend;

  p.x += p.vx * dt;
  p.z += p.vz * dt;

  if (!pointInCityHub(p.x, p.z, p.hub)) {
    p.x -= p.vx * dt * 1.2;
    p.z -= p.vz * dt * 1.2;
    p.dirSign *= -1;
  } else if (!onHubSidewalk(p.x, p.z, p.hub) && onHubRoadDeck(p.x, p.z, p.hub)) {
    const push = sidewalkRepelFromRoad(p.x, p.z, p.hub);
    p.x += push.x * 0.08;
    p.z += push.z * 0.08;
  }

  const y = Math.max(snapToBayGround(p.x, p.z, streetDeckY(p.x, p.z) + 0.55), streetDeckY(p.x, p.z) + 0.52);
  p.root.setPosition(p.x, y, p.z);
  const yaw = (Math.atan2(p.vx, p.vz) * 180) / Math.PI;
  p.root.setEulerAngles(0, yaw, 0);
}

export function updateSidewalkCrowd(dt: number, enabled: boolean): void {
  if (!enabled || pedestrians.length === 0) return;
  const grid = buildNeighborGrid(5);
  pedestrians.forEach((p, i) => steerPedestrian(p, dt, grid, i));
}

export function forEachSidewalkCrowdPosition(fn: (x: number, z: number, key: string) => void): void {
  for (const p of pedestrians) {
    fn(p.x, p.z, p.root.name);
  }
}