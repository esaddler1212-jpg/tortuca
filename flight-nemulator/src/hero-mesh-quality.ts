import { glbPathForHero } from './hero-gltf-paths';

/** Tortuca procedural GLBs are tiny; Kenney mini characters are 50k+ bytes. */
const REAL_MESH_BYTE_MIN = 6000;

export async function isLikelyRealHeroGlb(heroId: string): Promise<boolean> {
  try {
    const res = await fetch(glbPathForHero(heroId), { method: 'HEAD', cache: 'no-cache' });
    if (!res.ok) return false;
    const len = Number(res.headers.get('content-length') ?? 0);
    return len >= REAL_MESH_BYTE_MIN;
  } catch {
    return false;
  }
}