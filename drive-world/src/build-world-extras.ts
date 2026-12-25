import { Color, Entity, StandardMaterial, Vec3, type AppBase } from 'playcanvas';

import type { BayQualityPreset } from './bay-quality';
import { hillOffsetM } from './bay-terrain';
import { CRUISE_VISTAS } from './cruise-vistas';
import { COLLECTIBLES } from './world-extras';

/** Switchback blocks — Lombard-inspired. */
export function buildLombardStreet(app: AppBase): void {
  const mat = new StandardMaterial();
  mat.diffuse = new Color(0.12, 0.14, 0.1);
  mat.emissive = new Color(0.15, 0.35, 0.2);
  mat.emissiveIntensity = 0.25;
  mat.update();

  const x0 = -820;
  const z = -680;
  for (let i = 0; i < 8; i++) {
    const y = hillOffsetM(x0 + i * 18, z) + 2 + i * 1.2;
    const seg = new Entity(`lombard-${i}`);
    seg.setLocalScale(16, 1.2, 28);
    seg.setPosition(x0 + i * 18, y, z + i * 22);
    seg.setEulerAngles(-8, 20, 0);
    seg.addComponent('render', { type: 'box', material: mat });
    seg.addComponent('collision', { type: 'box', halfExtents: new Vec3(8, 0.6, 14) });
    seg.addComponent('rigidbody', { type: 'static' });
    app.root.addChild(seg);
  }
}

export function buildCollectibles(app: AppBase): void {
  const mat = new StandardMaterial();
  mat.diffuse = new Color(0.9, 0.75, 0.2);
  mat.emissive = new Color(1, 0.85, 0.3);
  mat.emissiveIntensity = 0.9;
  mat.update();

  for (const c of COLLECTIBLES) {
    const y = hillOffsetM(c.x, c.z) + (c.yOffset ?? 3);
    const e = new Entity(`collectible-${c.id}`);
    e.setLocalScale(3.5, 3.5, 3.5);
    e.setPosition(c.x, y, c.z);
    e.addComponent('render', { type: 'sphere', material: mat });
    app.root.addChild(e);
  }
}

/** Legacy hook — freeway/hub convoys use spline lane traffic (`freeway-lane-traffic`, `hub-street-traffic`). */
export function spawnAmbientTraffic(_app: AppBase, _preset: BayQualityPreset = 'balanced'): void {}

export function forEachAmbientTrafficPosition(_fn: (x: number, z: number, key: string) => void): void {}

export function updateAmbientTraffic(_dt: number, _enabled: boolean): void {}

export function buildCruiseVistas(app: AppBase): void {
  const rail = new StandardMaterial();
  rail.diffuse = new Color(0.25, 0.55, 0.85);
  rail.emissive = new Color(0.15, 0.35, 0.65);
  rail.emissiveIntensity = 0.35;
  rail.update();

  const sign = new StandardMaterial();
  sign.diffuse = new Color(0.12, 0.12, 0.14);
  sign.emissive = new Color(0.9, 0.55, 0.25);
  sign.emissiveIntensity = 0.55;
  sign.update();

  for (const v of CRUISE_VISTAS) {
    const y = hillOffsetM(v.x, v.z) + 0.6;
    const pad = new Entity(`vista-pad-${v.id}`);
    pad.setLocalScale(14, 0.35, 10);
    pad.setPosition(v.x, y, v.z);
    pad.addComponent('render', { type: 'box', material: rail });
    app.root.addChild(pad);

    const post = new Entity(`vista-sign-${v.id}`);
    post.setLocalScale(0.4, 3.2, 0.4);
    post.setPosition(v.x + 5, y + 1.8, v.z);
    post.addComponent('render', { type: 'box', material: sign });
    app.root.addChild(post);
  }
}
