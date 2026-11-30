import { Color, Entity, Vec3, type AppBase } from 'playcanvas';
import { stone } from './build-cinematic-atmosphere';

/** Colossal “reaching hand” — homage-safe original shape (reference: owner cinematic frame). */
export function buildReachHandMonument(app: AppBase, root: Entity, origin: Vec3): Entity {
  const monument = new Entity('monument-reach-hand');
  monument.setPosition(origin);
  root.addChild(monument);

  const baseMat = stone(0.62, 0.64, 0.68);
  const fingerMat = stone(0.78, 0.8, 0.84);

  const palm = new Entity('reach-palm');
  palm.setLocalScale(280, 90, 220);
  palm.setLocalPosition(0, 45, 0);
  palm.addComponent('render', { type: 'box', material: baseMat });
  monument.addChild(palm);

  const fingerAngles = [-22, 0, 22];
  const fingerSpread = [0, 55, 110];
  fingerAngles.forEach((deg, i) => {
    const finger = new Entity(`reach-finger-${i}`);
    const h = 420 + i * 35;
    finger.setLocalScale(55, h, 70);
    finger.setLocalPosition(fingerSpread[i]! - 55, 45 + h / 2, -40);
    finger.setEulerAngles(0, 0, deg - 8);
    finger.addComponent('render', { type: 'box', material: fingerMat });
    monument.addChild(finger);
  });

  const beacon = new Entity('reach-beacon');
  beacon.setLocalPosition(0, 520, 0);
  beacon.setLocalScale(40, 40, 40);
  const glow = stone(0.9, 0.92, 0.95);
  glow.emissive = new Color(0.85, 0.88, 0.95);
  glow.emissiveIntensity = 1.2;
  glow.update();
  beacon.addComponent('render', { type: 'sphere', material: glow });
  monument.addChild(beacon);

  return monument;
}

/** Place hand ahead of district home so first flight has a clear landmark. */
export function reachHandPlacementForSpawn(spawn: Vec3): Vec3 {
  return new Vec3(spawn.x + 2200, spawn.y + 180, spawn.z + 3400);
}