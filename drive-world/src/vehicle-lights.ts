import { Color, Entity, StandardMaterial, type LightComponent } from 'playcanvas';

import { registerTailLightEmissive, setVehicleTailBrake } from './night-emissive';

export type VehicleLights = {
  tailLeft: Entity;
  tailRight: Entity;
  headL: Entity;
  headR: Entity;
  setBrake(on: boolean): void;
};

function tailLensMaterial(color: Color): StandardMaterial {
  const m = new StandardMaterial();
  m.diffuse = color.clone();
  m.emissive = color.clone();
  m.emissiveIntensity = 0;
  m.update();
  return m;
}

function addTailAssembly(
  vehicle: Entity,
  side: 'l' | 'r',
  tailOff: Color
): { entity: Entity; light: LightComponent; lensMat: StandardMaterial } {
  const x = side === 'l' ? 0.5 : -0.5;
  const lensMat = tailLensMaterial(tailOff);
  const tail = new Entity(`tail-${side}`);
  tail.setLocalPosition(x, 0.45, -1.75);
  tail.addComponent('light', {
    type: 'point',
    color: tailOff.clone(),
    intensity: 0,
    range: 8,
    castShadows: false
  });
  const lens = new Entity(`tail-lens-${side}`);
  lens.setLocalScale(0.22, 0.14, 0.06);
  lens.setLocalPosition(0, 0, -0.04);
  lens.addComponent('render', { type: 'box', material: lensMat });
  tail.addChild(lens);
  vehicle.addChild(tail);
  const light = tail.light as LightComponent;
  registerTailLightEmissive(light, lensMat, 0.6, 2.2, 0.55, 1.85);
  return { entity: tail, light, lensMat };
}

export function attachVehicleLights(vehicle: Entity): VehicleLights {
  const headColor = new Color(0.95, 0.92, 0.75);
  const tailOff = new Color(0.4, 0.08, 0.06);
  const tailBrake = new Color(1, 0.15, 0.08);

  const headL = new Entity('head-l');
  headL.setLocalPosition(0.55, 0.55, 1.7);
  headL.addComponent('light', {
    type: 'spot',
    color: headColor,
    intensity: 1.8,
    range: 55,
    innerConeAngle: 35,
    outerConeAngle: 50,
    castShadows: false
  });
  vehicle.addChild(headL);

  const headR = new Entity('head-r');
  headR.setLocalPosition(-0.55, 0.55, 1.7);
  headR.addComponent('light', {
    type: 'spot',
    color: headColor,
    intensity: 1.8,
    range: 55,
    innerConeAngle: 35,
    outerConeAngle: 50,
    castShadows: false
  });
  vehicle.addChild(headR);

  const tailLeft = addTailAssembly(vehicle, 'l', tailOff);
  const tailRight = addTailAssembly(vehicle, 'r', tailOff);

  return {
    tailLeft: tailLeft.entity,
    tailRight: tailRight.entity,
    headL,
    headR,
    setBrake(on: boolean) {
      setVehicleTailBrake(tailLeft, tailRight, on);
      const c = on ? tailBrake : tailOff;
      for (const asm of [tailLeft, tailRight]) {
        if (asm.light) asm.light.color = c;
        asm.lensMat.emissive = c.clone();
        asm.lensMat.diffuse = c.clone();
        asm.lensMat.update();
      }
    }
  };
}