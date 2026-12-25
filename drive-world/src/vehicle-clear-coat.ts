import type { StandardMaterial } from 'playcanvas';

/**
 * Automotive clear coat: glossy shell over base paint — sky reflections + sharp specular from the key light.
 */
export function applyAutomotiveClearCoat(m: StandardMaterial): void {
  m.useMetalness = true;
  const baseMetal = typeof m.metalness === 'number' ? m.metalness : 0.35;
  m.metalness = Math.min(0.68, baseMetal * 0.45 + 0.28);
  const baseGloss = typeof m.gloss === 'number' ? m.gloss : 0.5;
  m.gloss = Math.max(baseGloss, 0.72);
  m.clearCoat = 1;
  m.clearCoatGloss = 0.96;
  m.clearCoatGlossInvert = false;
  m.useSkybox = true;
  m.update();
}