import { Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import { snapToBayGround } from './openworldjs/ground-snap';
import { freewayDroneBudget } from './vice86-density';
import {
  ArcLengthPath,
  advanceSplineLaneFollowers,
  initialLaneSpacing,
  offsetPolylineCenterline,
  TRAFFIC_CAR_LENGTH_M,
  TRAFFIC_SAFE_GAP_M,
  type XZ
} from './spline-lane-traffic';
import { FREEWAY_101, FREEWAY_880, FREEWAY_I80, FREEWAY_WIDTH_M } from './world-config';

type LaneCar = {
  root: Entity;
  laneId: string;
  path: ArcLengthPath;
  loop: boolean;
  follower: {
    s: number;
    speed: number;
    desiredSpeed: number;
    lengthM: number;
  };
};

const laneCars: LaneCar[] = [];

const LANE_WIDTH_M = FREEWAY_WIDTH_M / 4;

function sliceCenterline(waypoints: XZ[], start: number, end: number): XZ[] {
  return waypoints.slice(start, end).map((p) => ({ x: p.x, z: p.z }));
}

function laneOffsetsTwoEachSide(): { lateralM: number; label: string }[] {
  const inner = LANE_WIDTH_M * 0.5;
  const outer = LANE_WIDTH_M * 1.5;
  return [
    { lateralM: -outer, label: 'wb-in' },
    { lateralM: -inner, label: 'wb-out' },
    { lateralM: inner, label: 'eb-out' },
    { lateralM: outer, label: 'eb-in' }
  ];
}

const ARTERY_SLICES: {
  id: string;
  center: (preset: BayQualityPreset) => XZ[];
}[] = [
  {
    id: 'i80',
    center: (preset) =>
      sliceCenterline(
        FREEWAY_I80,
        preset === 'chromebook' ? 6 : 3,
        preset === 'lush' ? 14 : preset === 'chromebook' ? 10 : 12
      )
  },
  {
    id: '880',
    center: (preset) =>
      sliceCenterline(
        FREEWAY_880,
        preset === 'chromebook' ? 5 : 2,
        preset === 'lush' ? 12 : preset === 'chromebook' ? 9 : 10
      )
  },
  {
    id: '101',
    center: (preset) =>
      sliceCenterline(
        FREEWAY_101,
        preset === 'chromebook' ? 4 : 2,
        preset === 'lush' ? 11 : preset === 'chromebook' ? 8 : 9
      )
  }
];

function carsForPathLength(pathLen: number, capRemaining: number): number {
  const pitch = TRAFFIC_CAR_LENGTH_M + TRAFFIC_SAFE_GAP_M;
  const maxFit = Math.max(1, Math.floor(pathLen / pitch));
  return Math.min(maxFit, capRemaining);
}

function speedSpreadMps(base: number, index: number): number {
  return base + (index % 5) * 0.85 + (index % 3) * 0.35;
}

export function spawnFreewayLaneTraffic(
  app: AppBase,
  preset: BayQualityPreset = 'balanced',
  vice86NeonRead = true
): void {
  for (const c of laneCars) c.root.destroy();
  laneCars.length = 0;

  const budget = freewayDroneBudget(preset, vice86NeonRead);
  let spawned = 0;

  const matNeon = new StandardMaterial();
  matNeon.diffuse = new Color(0.35, 0.55, 0.95);
  matNeon.emissive = new Color(0.2, 0.65, 1);
  matNeon.emissiveIntensity = preset === 'chromebook' ? 0.45 : 0.65;
  matNeon.opacity = 0.92;
  matNeon.blendType = 2;
  matNeon.update();

  const matAmbient = new StandardMaterial();
  matAmbient.diffuse = new Color(0.5, 0.52, 0.55);
  matAmbient.emissive = new Color(0.2, 0.5, 0.65);
  matAmbient.emissiveIntensity = 0.22;
  matAmbient.update();

  const baseSpeed = preset === 'chromebook' ? 11 : preset === 'lush' ? 16 : 13.5;
  const laneDefs = preset === 'chromebook' ? laneOffsetsTwoEachSide().slice(0, 2) : laneOffsetsTwoEachSide();

  let idx = 0;
  for (const artery of ARTERY_SLICES) {
    const center = artery.center(preset);
    if (center.length < 2) continue;

    for (const laneDef of laneDefs) {
      if (spawned >= budget) break;
      const eastbound = laneDef.lateralM > 0;
      const spine = eastbound ? [...center].reverse() : center;
      const lateral = eastbound ? -Math.abs(laneDef.lateralM) : laneDef.lateralM;
      const forward = offsetPolylineCenterline(spine, lateral);
      const path = new ArcLengthPath(forward);
      if (path.totalLength < 40) continue;

      const want = carsForPathLength(path.totalLength, budget - spawned);
      const count = Math.max(1, Math.min(want, preset === 'lush' ? 4 : 3));
      const s0 = initialLaneSpacing(path.totalLength, count, TRAFFIC_SAFE_GAP_M, TRAFFIC_CAR_LENGTH_M, false);

      for (let i = 0; i < count && spawned < budget; i++) {
        const useNeon = artery.id === 'i80' && vice86NeonRead && laneDef.lateralM < 0;
        const root = new Entity(`freeway-lane-${artery.id}-${laneDef.label}-${idx++}`);
        root.setLocalScale(1.55, 0.52, 2.05);
        root.addComponent('render', {
          type: 'box',
          material: useNeon ? matNeon : matAmbient
        });
        app.root.addChild(root);
        const desired = speedSpreadMps(baseSpeed, idx + i);
        laneCars.push({
          root,
          laneId: `${artery.id}-${laneDef.label}`,
          path,
          loop: false,
          follower: {
            s: s0[i] ?? i * (TRAFFIC_CAR_LENGTH_M + TRAFFIC_SAFE_GAP_M),
            speed: desired * 0.92,
            desiredSpeed: desired,
            lengthM: TRAFFIC_CAR_LENGTH_M
          }
        });
        spawned++;
      }
    }
  }
}

export function forEachFreewayLaneTrafficPosition(fn: (x: number, z: number, key: string) => void): void {
  for (const car of laneCars) {
    const p = car.root.getPosition();
    fn(p.x, p.z, car.root.name);
  }
}

export function updateFreewayLaneTraffic(dt: number, enabled: boolean): void {
  if (!enabled) return;
  const byLane = new Map<string, LaneCar[]>();
  for (const car of laneCars) {
    const list = byLane.get(car.laneId) ?? [];
    list.push(car);
    byLane.set(car.laneId, list);
  }

  for (const group of byLane.values()) {
    if (group.length === 0) continue;
    const path = group[0]!.path;
    const loop = group[0]!.loop;
    const followers = group.map((c) => c.follower);
    advanceSplineLaneFollowers(followers, path, dt, { loop, minGapM: TRAFFIC_SAFE_GAP_M });

    for (const car of group) {
      const sample = path.sample(car.follower.s, loop);
      const y = snapToBayGround(sample.x, sample.z, 2.75);
      car.root.setPosition(sample.x, y, sample.z);
      car.root.setEulerAngles(-8, sample.yawDeg, 0);
    }
  }
}

/** @deprecated use spawnFreewayLaneTraffic */
export const spawnFreewayTrafficDrones = spawnFreewayLaneTraffic;
export const updateFreewayTrafficDrones = updateFreewayLaneTraffic;
export const forEachFreewayDronePosition = forEachFreewayLaneTrafficPosition;