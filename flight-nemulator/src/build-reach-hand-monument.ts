import { Color, Entity, Vec3, type AppBase } from 'playcanvas';
import { stone } from './build-cinematic-atmosphere';

function taperedFinger(
  parent: Entity,
  name: string,
  h: number,
  x: number,
  z: number,
  tiltDeg: number,
  mat: ReturnType<typeof stone>
): void {
  const seg = 3;
  const segH = h / seg;
  for (let s = 0; s < seg; s++) {
    const taper = 1 - s * 0.22;
    const joint = new Entity(`${name}-seg-${s}`);
    joint.setLocalScale(52 * taper, segH, 64 * taper);
    joint.setLocalPosition(x, 40 + s * segH + segH / 2, z);
    joint.setEulerAngles(0, 0, tiltDeg - 6 - s * 2);
    joint.addComponent('render', { type: 'box', material: mat });
    parent.addChild(joint);
  }
}

/** Colossal “reaching hand” — homage-safe original shape (reference: owner cinematic frame). */
export function buildReachHandMonument(app: AppBase, root: Entity, origin: Vec3): Entity {
  const monument = new Entity('monument-reach-hand');
  monument.setPosition(origin);
  root.addChild(monument);

  const baseMat = stone(0.58, 0.6, 0.64);
  const fingerMat = stone(0.74, 0.76, 0.8);
  const fingerHighlight = stone(0.82, 0.84, 0.88);
  fingerHighlight.emissive = new Color(0.12, 0.14, 0.18);
  fingerHighlight.emissiveIntensity = 0.35;
  fingerHighlight.update();

  const wrist = new Entity('reach-wrist');
  wrist.setLocalScale(320, 110, 260);
  wrist.setLocalPosition(0, 25, 0);
  wrist.addComponent('render', { type: 'box', material: baseMat });
  monument.addChild(wrist);

  const palm = new Entity('reach-palm');
  palm.setLocalScale(300, 95, 210);
  palm.setLocalPosition(0, 95, -20);
  palm.setLocalEulerAngles(-8, 0, 0);
  palm.addComponent('render', { type: 'box', material: baseMat });
  monument.addChild(palm);

  const fingerAngles = [-26, -4, 18];
  const fingerSpread = [-95, 0, 95];
  fingerAngles.forEach((deg, i) => {
    const mat = i === 1 ? fingerHighlight : fingerMat;
    taperedFinger(monument, `reach-finger-${i}`, 440 + i * 28, fingerSpread[i]!, -35, deg, mat);
  });

  taperedFinger(monument, 'reach-thumb', 260, 130, 60, 42, fingerMat);

  const beacon = new Entity('reach-beacon');
  beacon.setLocalPosition(0, 560, 0);
  beacon.setLocalScale(48, 48, 48);
  const glow = stone(0.9, 0.92, 0.95);
  glow.emissive = new Color(0.85, 0.88, 0.98);
  glow.emissiveIntensity = 1.45;
  glow.update();
  beacon.addComponent('render', { type: 'sphere', material: glow });
  monument.addChild(beacon);

  const rim = new Entity('reach-rim-light');
  rim.setLocalPosition(-400, 320, 200);
  rim.addComponent('light', {
    type: 'directional',
    color: new Color(0.75, 0.82, 0.95),
    intensity: 0.55,
    castShadows: false
  });
  rim.setEulerAngles(35, -55, 0);
  monument.addChild(rim);

  return monument;
}

/** Place hand ahead of district home so first flight has a clear landmark. */
export function reachHandPlacementForSpawn(spawn: Vec3): Vec3 {
  return new Vec3(spawn.x + 2200, spawn.y + 180, spawn.z + 3400);
}