import { Color, Entity, Vec3, type AppBase } from 'playcanvas';

import { kitDeckMaterial, kitFacadeMaterial, kitMaterial } from './art-kit-materials';
import { hillOffsetM } from './bay-terrain';
import { VALLEJO_SAFEHOUSE } from './landmark-registry';
import { registerShopSignEmissive, registerWindowEmissive } from './night-emissive';
import { BAY_BRIDGE_ORANGE, BAY_WINDOW_LIGHTS, hash2 } from './night-palette';
import { streetDeckY } from './street-utils';

/** Couch hero shot anchor — estate driveway + harbor taco read (Tier 0 procedural). */
export const HERO_VALLEJO_ESTATE = { x: VALLEJO_SAFEHOUSE.x, z: VALLEJO_SAFEHOUSE.z } as const;

/**
 * Vallejo estate art slice: driveway physics, pump islands, palms — matches night-palette.
 * Procedural only so CI needs no Kenney city install.
 */
export function buildVallejoEstateKit(app: AppBase): void {
  const root = new Entity('vallejo-estate-kit');
  app.root.addChild(root);

  const sx = VALLEJO_SAFEHOUSE.x;
  const sz = VALLEJO_SAFEHOUSE.z;
  const sy = hillOffsetM(sx, sz);

  const drivewayY = streetDeckY(sx, sz + 18);
  const driveway = new Entity('vallejo-estate-driveway');
  driveway.setPosition(sx, drivewayY, sz + 22);
  driveway.setLocalScale(34, 0.22, 52);
  const asphalt = kitDeckMaterial(new Color(0.05, 0.06, 0.07), 0.08);
  driveway.addComponent('render', { type: 'box', material: asphalt });
  driveway.addComponent('collision', {
    type: 'box',
    halfExtents: new Vec3(17, 0.11, 26)
  });
  driveway.addComponent('rigidbody', { type: 'static' });
  root.addChild(driveway);

  const padLine = new Entity('vallejo-estate-pad-mark');
  padLine.setPosition(sx, drivewayY + 0.08, sz + 14);
  padLine.setLocalScale(12, 0.04, 1.2);
  const lineMat = kitMaterial(new Color(0.25, 0.75, 0.35), 0.75);
  padLine.addComponent('render', { type: 'box', material: lineMat });
  registerShopSignEmissive(lineMat, 0.55);
  root.addChild(padLine);

  const garage = new Entity('vallejo-estate-garage');
  garage.setPosition(sx, drivewayY + 5.5, sz - 6);
  garage.setLocalScale(22, 11, 14);
  garage.addComponent('render', {
    type: 'box',
    material: kitFacadeMaterial(new Color(0.1, 0.1, 0.11), 0.1)
  });
  root.addChild(garage);

  const garageDoor = new Entity('vallejo-estate-garage-door');
  garageDoor.setPosition(sx, drivewayY + 3.2, sz + 1);
  garageDoor.setLocalScale(14, 6.2, 0.35);
  const doorMat = kitMaterial(BAY_BRIDGE_ORANGE, 0.92);
  garageDoor.addComponent('render', { type: 'box', material: doorMat });
  registerShopSignEmissive(doorMat, 1.05);
  root.addChild(garageDoor);

  const heroSign = new Entity('vallejo-hero-sign');
  heroSign.setPosition(sx, drivewayY + 7.8, sz + 28);
  heroSign.setLocalScale(14, 2.4, 0.45);
  const signMat = kitMaterial(new Color(0.95, 0.42, 0.18), 1.1);
  heroSign.addComponent('render', { type: 'box', material: signMat });
  registerShopSignEmissive(signMat, 1.2);
  root.addChild(heroSign);

  for (const [ox, oz, label] of [
    [-11, 8, 'pump-l'],
    [11, 8, 'pump-r']
  ] as const) {
    const baseY = streetDeckY(sx + ox, sz + oz);
    const island = new Entity(`vallejo-${label}-island`);
    island.setPosition(sx + ox, baseY + 0.35, sz + oz);
    island.setLocalScale(5.5, 0.7, 4.2);
    island.addComponent('render', { type: 'box', material: kitMaterial(new Color(0.12, 0.12, 0.14), 0.12) });
    root.addChild(island);

    const canopy = new Entity(`vallejo-${label}-canopy`);
    canopy.setPosition(sx + ox, baseY + 3.2, sz + oz);
    canopy.setLocalScale(6.2, 0.25, 5);
    const canopyMat = kitMaterial(BAY_BRIDGE_ORANGE, 0.85);
    canopy.addComponent('render', { type: 'box', material: canopyMat });
    registerShopSignEmissive(canopyMat, 1.0);
    root.addChild(canopy);

    const pump = new Entity(`vallejo-${label}-pump`);
    pump.setPosition(sx + ox, baseY + 1.4, sz + oz);
    pump.setLocalScale(0.9, 2.4, 0.9);
    const win = BAY_WINDOW_LIGHTS[Math.floor(hash2(ox, oz) * BAY_WINDOW_LIGHTS.length)]!;
    const pumpMat = kitMaterial(win, 0.4);
    pump.addComponent('render', { type: 'box', material: pumpMat });
    registerWindowEmissive(pumpMat, 0.7, 0.85);
    root.addChild(pump);
  }

  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const px = sx - 14 + t * 28;
    const pz = sz + 12 + Math.sin(t * Math.PI * 2) * 2.5;
    const bulb = new Entity(`vallejo-estate-string-${i}`);
    bulb.setPosition(px, drivewayY + 4.2 + hash2(px, pz) * 0.35, pz);
    bulb.setLocalScale(0.32, 0.32, 0.32);
    const bulbMat = kitMaterial(new Color(1, 0.92, 0.72), 0.9);
    bulb.addComponent('render', { type: 'box', material: bulbMat });
    registerShopSignEmissive(bulbMat, 0.75);
    root.addChild(bulb);
  }

  for (let i = 0; i < 5; i++) {
    const angle = -0.35 + i * 0.22;
    const dist = 38 + i * 2.5;
    const px = sx + Math.sin(angle) * dist;
    const pz = sz + Math.cos(angle) * dist + 6;
    const py = streetDeckY(px, pz);
    const trunk = new Entity(`vallejo-palm-${i}`);
    trunk.setPosition(px, py + 2.5, pz);
    trunk.setLocalScale(0.45, 5, 0.45);
    trunk.addComponent('render', { type: 'box', material: kitMaterial(new Color(0.08, 0.14, 0.1), 0.15) });
    root.addChild(trunk);
    const frond = new Entity(`vallejo-palm-top-${i}`);
    frond.setPosition(px, py + 5.4, pz);
    frond.setLocalScale(2.8, 0.35, 2.8);
    frond.addComponent('render', { type: 'box', material: kitMaterial(new Color(0.05, 0.22, 0.12), 0.25) });
    root.addChild(frond);
  }

  const rim = new Entity('vallejo-estate-rim-light');
  rim.setPosition(sx, sy + 16, sz - 8);
  rim.addComponent('light', {
    type: 'point',
    color: new Color(1, 0.5, 0.28),
    intensity: 2.8,
    range: 88,
    castShadows: false
  });
  root.addChild(rim);

  const harborFill = new Entity('vallejo-harbor-hero-light');
  harborFill.setPosition(495, sy + 12, 985);
  harborFill.addComponent('light', {
    type: 'point',
    color: new Color(0.92, 0.62, 0.38),
    intensity: 2.1,
    range: 58,
    castShadows: false
  });
  root.addChild(harborFill);
}