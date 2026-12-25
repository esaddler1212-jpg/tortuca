import { Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import { CITY_HUBS } from './city-map-registry';
import { snapToBayGround } from './openworldjs/ground-snap';
import {
  ArcLengthPath,
  advanceSplineLaneFollowers,
  initialLaneSpacing,
  offsetPolylineCenterline,
  TRAFFIC_CAR_LENGTH_M,
  TRAFFIC_SAFE_GAP_M
} from './spline-lane-traffic';

type HubLaneCar = {
  root: Entity;
  laneId: string;
  path: ArcLengthPath;
  follower: {
    s: number;
    speed: number;
    desiredSpeed: number;
    lengthM: number;
  };
};

const hubCars: HubLaneCar[] = [];

const HUB_TRAFFIC_IDS = new Set([
  'vallejo-harbor',
  'sf-downtown',
  'oakland-lake',
  'marin-bridge',
  'peninsula-mid',
  'sj-downtown'
]);

const GRID_LANE_WIDTH_M = 3.6;

function loopAround(cx: number, cz: number, r: number) {
  return [
    { x: cx - r, z: cz - r },
    { x: cx + r, z: cz - r },
    { x: cx + r, z: cz + r },
    { x: cx - r, z: cz + r },
    { x: cx - r, z: cz - r }
  ];
}

function hubLaneOffsets(count: number): number[] {
  if (count <= 1) return [0];
  const half = (count - 1) * 0.5;
  return Array.from({ length: count }, (_, i) => (i - half) * GRID_LANE_WIDTH_M);
}

export function spawnHubStreetTraffic(app: AppBase, preset: BayQualityPreset = 'balanced'): void {
  for (const car of hubCars) car.root.destroy();
  hubCars.length = 0;

  const maxHubs = preset === 'lush' ? 6 : preset === 'chromebook' ? 3 : 5;
  const lanesPerHub = preset === 'chromebook' ? 1 : 2;
  const carsPerLane = preset === 'lush' ? 2 : 1;
  const baseSpeed = preset === 'chromebook' ? 5.5 : 6.8;

  const mat = new StandardMaterial();
  mat.diffuse = new Color(0.42, 0.44, 0.5);
  mat.emissive = new Color(0.85, 0.45, 0.25);
  mat.emissiveIntensity = 0.18;
  mat.update();

  let hubsUsed = 0;
  let idx = 0;
  for (const hub of CITY_HUBS) {
    if (!HUB_TRAFFIC_IDS.has(hub.id)) continue;
    if (hubsUsed >= maxHubs) break;
    hubsUsed++;
    const r = (hub.blockM ?? 50) * 1.05;
    const center = loopAround(hub.centerX, hub.centerZ, r);
    const offsets = hubLaneOffsets(lanesPerHub);

    for (let li = 0; li < offsets.length; li++) {
      const lateral = offsets[li]!;
      const spine = offsetPolylineCenterline(center, lateral);
      const path = new ArcLengthPath(spine);
      if (path.totalLength < 20) continue;

      const s0 = initialLaneSpacing(
        path.totalLength,
        carsPerLane,
        TRAFFIC_SAFE_GAP_M,
        TRAFFIC_CAR_LENGTH_M,
        true
      );
      const laneId = `${hub.id}-lane-${li}`;

      for (let i = 0; i < carsPerLane; i++) {
        const root = new Entity(`hub-traffic-${hub.id}-${li}-${i}`);
        root.setLocalScale(1.45, 0.5, 2);
        root.addComponent('render', { type: 'box', material: mat });
        app.root.addChild(root);
        const desired = baseSpeed + (idx + i) * 0.45 + li * 0.25;
        hubCars.push({
          root,
          laneId,
          path,
          follower: {
            s: s0[i] ?? i * (TRAFFIC_CAR_LENGTH_M + TRAFFIC_SAFE_GAP_M),
            speed: desired * 0.9,
            desiredSpeed: desired,
            lengthM: TRAFFIC_CAR_LENGTH_M
          }
        });
        idx++;
      }
    }
  }
}

export function forEachHubTrafficPosition(fn: (x: number, z: number, key: string) => void): void {
  for (const car of hubCars) {
    const p = car.root.getPosition();
    fn(p.x, p.z, car.root.name);
  }
}

export function updateHubStreetTraffic(dt: number, enabled: boolean): void {
  if (!enabled) return;

  const byLane = new Map<string, HubLaneCar[]>();
  for (const car of hubCars) {
    const list = byLane.get(car.laneId) ?? [];
    list.push(car);
    byLane.set(car.laneId, list);
  }

  for (const group of byLane.values()) {
    if (group.length === 0) continue;
    const path = group[0]!.path;
    const followers = group.map((c) => c.follower);
    advanceSplineLaneFollowers(followers, path, dt, { loop: true, minGapM: TRAFFIC_SAFE_GAP_M });

    for (const car of group) {
      const sample = path.sample(car.follower.s, true);
      car.root.setPosition(sample.x, snapToBayGround(sample.x, sample.z, 1.35), sample.z);
      car.root.setEulerAngles(0, sample.yawDeg, 0);
    }
  }
}