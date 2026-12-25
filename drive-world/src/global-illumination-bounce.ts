/**
 * Cheap fake global illumination — hemisphere ambient + facade color bleed.
 * No light probes or extra draw calls; wall materials pick up street + neighbor tint.
 */
import { Color, type AppBase } from 'playcanvas';

export type FacadeAccent = readonly [number, number, number];

export type GlobalBounceProfile = 'city-nights' | 'battleworld';

const NEIGHBOR_SWATCHES: readonly FacadeAccent[] = [
  [0.78, 0.24, 0.11],
  [0.22, 0.48, 0.58],
  [0.52, 0.62, 0.48],
  [0.92, 0.78, 0.48],
  [0.62, 0.72, 0.88],
  [0.48, 0.42, 0.68]
] as const;

const STREET_BOUNCE: Record<GlobalBounceProfile, FacadeAccent> = {
  'city-nights': [0.24, 0.15, 0.1],
  battleworld: [0.48, 0.42, 0.34]
};

const SKY_BOUNCE: Record<GlobalBounceProfile, FacadeAccent> = {
  'city-nights': [0.06, 0.08, 0.13],
  battleworld: [0.42, 0.5, 0.62]
};

function hash2(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function accentDist(a: FacadeAccent, b: FacadeAccent): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

/** Blend cool sky + warm ground into scene ambient (runs once per boot / sky refresh). */
export function applyGlobalBounceScene(app: AppBase, profile: GlobalBounceProfile): void {
  const cur = app.scene.ambientLight?.clone() ?? new Color(0.1, 0.11, 0.16);
  const sky = SKY_BOUNCE[profile];
  const ground = STREET_BOUNCE[profile];
  const w = profile === 'city-nights' ? 0.42 : 0.38;
  const hemR = sky[0] * 0.42 + ground[0] * 0.58;
  const hemG = sky[1] * 0.42 + ground[1] * 0.58;
  const hemB = sky[2] * 0.42 + ground[2] * 0.58;
  app.scene.ambientLight = new Color(
    cur.r * (1 - w) + hemR * w,
    cur.g * (1 - w) + hemG * w,
    cur.b * (1 - w) + hemB * w
  );
}

/** Simulated light from the lot next door — always differs from `self`. */
export function neighborBounceAccent(seedX: number, seedZ: number, self: FacadeAccent): FacadeAccent {
  let i = Math.floor(hash2(seedX + 41.3, seedZ - 19.7) * NEIGHBOR_SWATCHES.length);
  let pick = NEIGHBOR_SWATCHES[i]!;
  if (accentDist(pick, self) < 0.018) {
    i = (i + 2 + Math.floor(hash2(seedZ, seedX) * 3)) % NEIGHBOR_SWATCHES.length;
    pick = NEIGHBOR_SWATCHES[i]!;
  }
  return pick;
}

export type WallBounceFill = {
  rgb: FacadeAccent;
  intensity: number;
};

/**
 * Shady wall fill: stronger at the street (ground bounce), weaker up high, neighbor bleed on mid floors.
 */
export function wallBounceFill(
  profile: GlobalBounceProfile,
  storyNorm: number,
  seedX: number,
  seedZ: number,
  selfAccent: FacadeAccent,
  neighbor: FacadeAccent
): WallBounceFill {
  const street = STREET_BOUNCE[profile];
  const sky = SKY_BOUNCE[profile];
  const groundW = (1 - storyNorm) ** 1.35;
  const neighborW = 0.22 + hash2(seedX * 2.1, seedZ * 1.7) * 0.18;
  const skyW = storyNorm * 0.35;
  const r =
    street[0] * groundW * 0.65 +
    neighbor[0] * neighborW * 0.55 +
    selfAccent[0] * 0.08 +
    sky[0] * skyW;
  const g =
    street[1] * groundW * 0.65 +
    neighbor[1] * neighborW * 0.55 +
    selfAccent[1] * 0.08 +
    sky[1] * skyW;
  const b =
    street[2] * groundW * 0.65 +
    neighbor[2] * neighborW * 0.55 +
    selfAccent[2] * 0.08 +
    sky[2] * skyW;
  const baseInt = profile === 'city-nights' ? 0.07 : 0.09;
  const intensity = baseInt + groundW * 0.1 + neighborW * 0.04;
  return { rgb: [r, g, b], intensity: Math.min(0.28, intensity) };
}