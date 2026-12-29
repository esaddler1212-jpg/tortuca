import { BLEND_NORMAL, Color, CULLFACE_BACK, Entity, StandardMaterial, type AppBase } from 'playcanvas';

/** Simple billowing cape read (procedural until CC0 cloak mesh). */
export function attachHeroCape(app: AppBase, hero: Entity, tint: [number, number, number]): Entity {
  const capeRoot = new Entity('hero-cape');
  capeRoot.setLocalPosition(0, 0.4, 0.35);
  capeRoot.setLocalEulerAngles(12, 0, 0);
  hero.addChild(capeRoot);

  const mat = new StandardMaterial();
  mat.diffuse = new Color(tint[0] * 0.35, tint[1] * 0.55, tint[2] * 0.4);
  mat.emissive = new Color(tint[0] * 0.08, tint[1] * 0.12, tint[2] * 0.1);
  mat.emissiveIntensity = 0.25;
  mat.opacity = 0.92;
  mat.blendType = BLEND_NORMAL;
  mat.cull = CULLFACE_BACK;
  mat.update();

  const left = new Entity('cape-left');
  left.setLocalScale(1.1, 2.8, 0.08);
  left.setLocalPosition(-0.55, -1.1, 0.25);
  left.setLocalEulerAngles(8, -18, 0);
  left.addComponent('render', { type: 'box', material: mat });

  const right = new Entity('cape-right');
  right.setLocalScale(1.1, 2.8, 0.08);
  right.setLocalPosition(0.55, -1.1, 0.25);
  right.setLocalEulerAngles(8, 18, 0);
  right.addComponent('render', { type: 'box', material: mat });

  const center = new Entity('cape-center');
  center.setLocalScale(0.85, 3.1, 0.06);
  center.setLocalPosition(0, -1.25, 0.45);
  center.setLocalEulerAngles(12, 0, 0);
  center.addComponent('render', { type: 'box', material: mat });

  capeRoot.addChild(left);
  capeRoot.addChild(right);
  capeRoot.addChild(center);

  return capeRoot;
}

export function tickHeroCape(capeRoot: Entity | null, speedKmh: number, dt: number): void {
  if (!capeRoot) return;
  void dt;
  const t = performance.now() * 0.001;
  const flutter = Math.sin(t * 6) * 4 + Math.min(speedKmh / 40, 12);
  capeRoot.setLocalEulerAngles(10 + flutter * 0.3, 0, Math.sin(t * 4) * 3);
}