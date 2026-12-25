/**
 * Procedural modular building facades — walls, windows, doors, balconies, shop fronts.
 * Parent tower keeps collision; child `facade-kit` uses inverse scale so parts stay unstretched.
 */
import { Color, Entity, StandardMaterial, type AppBase } from 'playcanvas';

import {
  neighborBounceAccent,
  wallBounceFill,
  type FacadeAccent,
  type GlobalBounceProfile,
  type WallBounceFill
} from './global-illumination-bounce';

export type ModularFacadeAccent = FacadeAccent;

export type ModularFacadeOptions = {
  seedX: number;
  seedZ: number;
  width: number;
  height: number;
  depth: number;
  accent: ModularFacadeAccent;
  /** Fewer parts for distant hub shells. */
  detail?: 'full' | 'shell';
  /** Street / neighbor color bleed on shady walls. */
  bounceProfile?: GlobalBounceProfile;
};

type BounceCtx = {
  profile: GlobalBounceProfile;
  seedX: number;
  seedZ: number;
  accent: ModularFacadeAccent;
  neighbor: ModularFacadeAccent;
};

function hash2(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function hash3(x: number, y: number, z: number): number {
  return hash2(x + y * 17.13, z + y * 31.7);
}

const matCache = new Map<string, StandardMaterial>();

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = l - c / 2;
  let rp = 0;
  let gp = 0;
  let bp = 0;
  const seg = Math.floor(h * 6) % 6;
  if (seg === 0) [rp, gp, bp] = [c, x, 0];
  else if (seg === 1) [rp, gp, bp] = [x, c, 0];
  else if (seg === 2) [rp, gp, bp] = [0, c, x];
  else if (seg === 3) [rp, gp, bp] = [0, x, c];
  else if (seg === 4) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  return [rp + m, gp + m, bp + m];
}

function wallMaterial(h: number, s: number, l: number, bounce: WallBounceFill): StandardMaterial {
  const key = `w:${h.toFixed(3)}:${s.toFixed(3)}:${l.toFixed(3)}:${bounce.intensity.toFixed(3)}:${bounce.rgb
    .map((v) => v.toFixed(2))
    .join(',')}`;
  let m = matCache.get(key);
  if (!m) {
    m = new StandardMaterial();
    const [r, g, b] = hslToRgb(h, s, l);
    m.diffuse = new Color(r, g, b);
    m.emissive = new Color(bounce.rgb[0], bounce.rgb[1], bounce.rgb[2]);
    m.emissiveIntensity = bounce.intensity;
    m.gloss = 0.12;
    m.update();
    matCache.set(key, m);
  }
  return m;
}

function windowMaterial(r: number, g: number, b: number, intensity: number): StandardMaterial {
  const key = `win:${r}:${g}:${b}:${intensity}`;
  let m = matCache.get(key);
  if (!m) {
    m = new StandardMaterial();
    m.diffuse = new Color(r * 0.15, g * 0.15, b * 0.15);
    m.emissive = new Color(r, g, b);
    m.emissiveIntensity = intensity;
    m.update();
    matCache.set(key, m);
  }
  return m;
}

function trimMaterial(h: number, l: number, bounce?: WallBounceFill): StandardMaterial {
  const bk = bounce
    ? `${bounce.intensity.toFixed(2)}:${bounce.rgb.map((v) => v.toFixed(2)).join()}`
    : 'n';
  const key = `t:${h.toFixed(2)}:${l.toFixed(2)}:${bk}`;
  let m = matCache.get(key);
  if (!m) {
    m = new StandardMaterial();
    const [r, g, b] = hslToRgb(h, 0.12, l);
    m.diffuse = new Color(r, g, b);
    if (bounce) {
      m.emissive = new Color(bounce.rgb[0], bounce.rgb[1], bounce.rgb[2]);
      m.emissiveIntensity = bounce.intensity * 0.55;
    }
    m.update();
    matCache.set(key, m);
  }
  return m;
}

function part(
  parent: Entity,
  name: string,
  px: number,
  py: number,
  pz: number,
  sx: number,
  sy: number,
  sz: number,
  mat: StandardMaterial
): void {
  const e = new Entity(name);
  e.setLocalPosition(px, py, pz);
  e.setLocalScale(sx, sy, sz);
  e.addComponent('render', { type: 'box', material: mat });
  parent.addChild(e);
}

function bounceAt(ctx: BounceCtx, storyNorm: number): WallBounceFill {
  return wallBounceFill(ctx.profile, storyNorm, ctx.seedX, ctx.seedZ, ctx.accent, ctx.neighbor);
}

function buildFaceShopfront(
  root: Entity,
  y0: number,
  storyH: number,
  face: 'pz' | 'px',
  seed: number,
  accent: ModularFacadeAccent,
  wallH: number,
  wallS: number,
  wallL: number,
  ctx: BounceCtx
): void {
  const fill = bounceAt(ctx, y0 + storyH * 0.5);
  const wMat = wallMaterial(wallH, wallS, wallL, fill);
  const trimH = (wallH + 0.17 + seed * 0.2) % 1;
  const tMat = trimMaterial(trimH, 0.22 + seed * 0.08, fill);
  const win = windowMaterial(accent[0], accent[1], accent[2], 0.65 + seed * 0.35);
  const awning = windowMaterial(accent[0] * 1.1, accent[1] * 0.6, accent[2] * 0.4, 0.9);

  const doorW = 0.12 + hash3(seed, 1, 2) * 0.06;
  const winL = 0.22 + hash3(seed, 3, 4) * 0.12;
  const winR = 0.22 + hash3(seed, 5, 6) * 0.12;
  const cy = y0 + storyH * 0.5;
  const n = 0.502;

  if (face === 'pz') {
    part(root, 'sf-wall', 0, cy, n, 0.98, storyH * 0.92, 0.02, wMat);
    part(root, 'sf-win-l', -0.28, cy + storyH * 0.08, n, winL, storyH * 0.42, 0.025, win);
    part(root, 'sf-win-r', 0.28, cy + storyH * 0.08, n, winR, storyH * 0.42, 0.025, win);
    part(
      root,
      'sf-door',
      0,
      cy - storyH * 0.22,
      n + 0.01,
      doorW,
      storyH * 0.48,
      0.03,
      trimMaterial(trimH, 0.14, fill)
    );
    part(root, 'sf-awning', 0, y0 + storyH * 0.92, n + 0.02, 0.88, storyH * 0.08, 0.06, awning);
    part(root, 'sf-trim-l', -0.42, cy, n, 0.08, storyH * 0.88, 0.02, tMat);
    part(root, 'sf-trim-r', 0.42, cy, n, 0.08, storyH * 0.88, 0.02, tMat);
  } else {
    part(root, 'sf-wall', n, cy, 0, 0.02, storyH * 0.92, 0.98, wMat);
    part(root, 'sf-win-l', n, cy + storyH * 0.08, -0.28, 0.025, storyH * 0.42, winL, win);
    part(root, 'sf-win-r', n, cy + storyH * 0.08, 0.28, 0.025, storyH * 0.42, winR, win);
    part(
      root,
      'sf-door',
      n + 0.01,
      cy - storyH * 0.22,
      0,
      0.03,
      storyH * 0.48,
      doorW,
      trimMaterial(trimH, 0.14, fill)
    );
    part(root, 'sf-awning', n + 0.02, y0 + storyH * 0.92, 0, 0.06, storyH * 0.08, 0.88, awning);
    part(root, 'sf-trim-l', n, cy, -0.42, 0.02, storyH * 0.88, 0.08, tMat);
    part(root, 'sf-trim-r', n, cy, 0.42, 0.02, storyH * 0.88, 0.08, tMat);
  }
}

function buildFaceStory(
  root: Entity,
  story: number,
  y0: number,
  storyH: number,
  face: 'pz' | 'px',
  seed: number,
  accent: ModularFacadeAccent,
  wallH: number,
  wallS: number,
  wallL: number,
  withBalcony: boolean,
  ctx: BounceCtx
): void {
  const fill = bounceAt(ctx, y0 + storyH * 0.5);
  const wMat = wallMaterial(wallH, wallS, wallL, fill);
  const trimH = (wallH + story * 0.09) % 1;
  const tMat = trimMaterial(trimH, 0.28, fill);
  const winR = accent[0] * (0.85 + hash3(seed, story, 1) * 0.2);
  const winG = accent[1] * (0.85 + hash3(seed, story, 2) * 0.2);
  const winB = accent[2] * (0.85 + hash3(seed, story, 3) * 0.2);
  const win = windowMaterial(winR, winG, winB, 0.45 + hash3(seed, story, 4) * 0.45);
  const normal = 0.502;
  const cy = y0 + storyH * 0.5;

  const place = (lx: number, ly: number, sx: number, sy: number, sz: number, mat: StandardMaterial) => {
    if (face === 'pz') part(root, `st-${story}`, lx, ly, normal, sx, sy, sz, mat);
    else part(root, `st-${story}`, normal, ly, lx, sz, sy, sx, mat);
  };

  const cols = 2 + (Math.floor(hash3(seed, story, 7) * 2) % 2);
  const gap = 0.9 / cols;
  for (let c = 0; c < cols; c++) {
    const ox = -0.45 + gap * (c + 0.5);
    const wh = 0.1 + hash3(seed, story, c) * 0.08;
    const ht = storyH * (0.35 + hash3(seed, story, c + 10) * 0.35);
    const lift = hash3(seed, story, c + 20) * storyH * 0.15;
    place(ox, cy + lift, wh, ht, 0.025, win);
  }

  place(0, cy, 0.96, storyH * 0.94, 0.015, wMat);
  place(-0.48, cy, 0.04, storyH * 0.96, 0.02, tMat);
  place(0.48, cy, 0.04, storyH * 0.96, 0.02, tMat);

  if (withBalcony) {
    const bMat = trimMaterial((trimH + 0.5) % 1, 0.35, fill);
    const slabY = y0 + storyH * 0.72;
    if (face === 'pz') {
      part(root, 'bal', 0, slabY, 0.54, 0.32, 0.04, 0.14, bMat);
      part(root, 'bal-r', 0, slabY + storyH * 0.12, 0.62, 0.34, storyH * 0.22, 0.02, bMat);
    } else {
      part(root, 'bal', 0.54, slabY, 0, 0.14, 0.04, 0.32, bMat);
      part(root, 'bal-r', 0.62, slabY + storyH * 0.12, 0, 0.02, storyH * 0.22, 0.34, bMat);
    }
  }
}

function buildCap(root: Entity, yTop: number, wallH: number, wallS: number, wallL: number, ctx: BounceCtx): void {
  const fill = bounceAt(ctx, 0.95);
  const m = wallMaterial(wallH, wallS * 0.7, wallL + 0.06, fill);
  part(root, 'cap', 0, yTop + 0.02, 0, 1.02, 0.05, 1.02, m);
}

export function attachModularFacadeKit(app: AppBase, tower: Entity, opts: ModularFacadeOptions): Entity {
  const { seedX, seedZ, width, height, depth, accent, detail = 'full', bounceProfile = 'city-nights' } =
    opts;
  const shell = detail === 'shell';
  const bounceCtx: BounceCtx = {
    profile: bounceProfile,
    seedX,
    seedZ,
    accent,
    neighbor: neighborBounceAccent(seedX, seedZ, accent)
  };

  const root = new Entity('facade-kit');
  root.setLocalScale(1 / width, 1 / height, 1 / depth);
  tower.addChild(root);

  const seedA = seedX * 1.37 + seedZ * 0.91;
  const seedB = seedZ * 1.53 + seedX * 0.67;
  const wallH = (0.52 + hash2(seedA, seedB) * 0.28) % 1;
  const wallS = 0.14 + hash2(seedB, seedA) * 0.22;
  const wallL = 0.12 + hash2(seedA + 40, seedB + 12) * 0.18;

  const storyCount = shell ? 4 : 5 + Math.floor(hash2(seedX + 9, seedZ + 3) * 9);
  const storyH = 1 / storyCount;
  const faceSeedZ = hash2(seedX + 200, seedZ);
  const faceSeedX = hash2(seedX, seedZ + 200);
  const primary: 'pz' | 'px' = faceSeedZ > 0.5 ? 'pz' : 'px';
  const secondary: 'pz' | 'px' = primary === 'pz' ? 'px' : 'pz';

  buildFaceShopfront(root, 0, storyH, primary, seedA, accent, wallH, wallS, wallL, bounceCtx);

  const balconSeed = hash2(seedX * 3.1, seedZ * 2.7);
  for (let s = 1; s < storyCount; s++) {
    const y0 = s * storyH;
    const withBalcony =
      !shell && s > 1 && s < storyCount - 1 && hash3(seedB, s, seedX) > 0.62 && s % 2 === Math.floor(balconSeed * 2);
    buildFaceStory(
      root,
      s,
      y0,
      storyH,
      primary,
      seedA + s * 1.7,
      accent,
      wallH + s * 0.02,
      wallS,
      wallL,
      withBalcony,
      bounceCtx
    );
    if (s % 2 === 0 || shell) {
      const sideAccent: ModularFacadeAccent = [
        accent[0] * (0.75 + hash3(faceSeedX, s, 1) * 0.35),
        accent[1] * (0.75 + hash3(faceSeedX, s, 2) * 0.35),
        accent[2] * (0.75 + hash3(faceSeedX, s, 3) * 0.35)
      ];
      const sideCtx: BounceCtx = {
        ...bounceCtx,
        accent: sideAccent,
        neighbor: neighborBounceAccent(seedX + s * 11, seedZ - s * 7, sideAccent)
      };
      buildFaceStory(
        root,
        s,
        y0,
        storyH,
        secondary,
        seedB + s * 2.3,
        sideAccent,
        (wallH + 0.11 + s * 0.03) % 1,
        wallS * 0.9,
        wallL + 0.04,
        false,
        sideCtx
      );
    }
  }

  buildCap(root, 1, wallH, wallS, wallL, bounceCtx);

  void app;
  return root;
}

export function accentFromColor(c: { r: number; g: number; b: number }): ModularFacadeAccent {
  return [c.r, c.g, c.b];
}