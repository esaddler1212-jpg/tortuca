import { BLEND_NORMAL, Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';
import type { QualityTier } from './quality-tier';

const stone = (r: number, g: number, b: number): StandardMaterial => {
  const m = new StandardMaterial();
  m.diffuse = new Color(r, g, b);
  m.gloss = 0.28;
  m.metalness = 0.05;
  m.update();
  return m;
};

/** Bright cloud deck — cities and monuments read above the layer. */
export function buildCloudOcean(app: AppBase, root: Entity, tier: QualityTier): void {
  if (tier === 'low') return;

  const layers = tier === 'high' ? 4 : 2;
  const parent = new Entity('cloud-ocean');
  root.addChild(parent);

  for (let i = 0; i < layers; i++) {
    const cloud = new Entity(`cloud-layer-${i}`);
    const y = 18 + i * 22;
    const spread = 22000 - i * 1200;
    cloud.setLocalScale(spread, 0.6 + i * 0.15, spread);
    cloud.setLocalPosition(0, y, 0);
    const mat = new StandardMaterial();
    mat.diffuse = new Color(0.92, 0.94, 0.97);
    mat.emissive = new Color(0.55, 0.58, 0.62);
    mat.emissiveIntensity = 0.35 + i * 0.08;
    mat.opacity = 0.22 + i * 0.06;
    mat.blendType = BLEND_NORMAL;
    mat.update();
    cloud.addComponent('render', { type: 'box', material: mat });
    parent.addChild(cloud);
  }
}

/** Curved horizon hint — low ring at distance. */
export function buildHorizonHazeRing(app: AppBase, root: Entity): void {
  const ring = new Entity('horizon-haze');
  ring.setLocalScale(38000, 120, 38000);
  ring.setLocalPosition(0, -40, 0);
  const mat = new StandardMaterial();
  mat.diffuse = new Color(0.35, 0.5, 0.72);
  mat.emissive = new Color(0.2, 0.35, 0.55);
  mat.emissiveIntensity = 0.4;
  mat.opacity = 0.15;
  mat.blendType = BLEND_NORMAL;
  mat.update();
  ring.addComponent('render', { type: 'cylinder', material: mat });
  root.addChild(ring);
}

export { stone };