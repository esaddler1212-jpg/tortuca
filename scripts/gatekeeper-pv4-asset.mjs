/**
 * PV-4 visual asset probe paths and body validation (shared by gatekeeper + CI).
 */

/** Matches `drive-world/src/vehicle-gltf-paths.ts` starter sedan. */
export const pv4Assets = [
  { name: 'CN Kenney car GLB', path: '/console/city-nights/models/kenney/sedan.glb', kind: 'glb' },
  { name: 'CN Kenney city pack index', path: '/console/city-nights/models/kenney-city/index.json', kind: 'jsonIndex' },
  { name: 'CN Kenney roads index', path: '/console/city-nights/models/kenney-roads/index.json', kind: 'jsonIndex' },
  { name: 'BW hero GLB', path: '/console/flight-nemulator/models/heroes/emerald-pilot.glb', kind: 'glb' },
  {
    name: 'BW default hero (Solar Apex) mesh',
    path: '/console/flight-nemulator/models/heroes/solar-apex.glb',
    kind: 'glb',
    minBytes: 6000
  },
  {
    name: 'BW Kenney modular skyline',
    path: '/console/flight-nemulator/models/kenney-modular/index.json',
    kind: 'jsonIndex'
  },
  { name: 'CN deck asphalt PBR', path: '/console/city-nights/textures/ambientcg/deck-asphalt.jpg', kind: 'jpeg' },
  { name: 'CN building facade PBR', path: '/console/city-nights/textures/ambientcg/building-facade.jpg', kind: 'jpeg' }
];

function isGlb(buf) {
  if (buf.length < 12) return false;
  const magic = buf.subarray(0, 4).toString('ascii');
  if (magic !== 'glTF') return false;
  const total = buf.readUInt32LE(8);
  return total >= 12 && total <= buf.length;
}

function isJpeg(buf) {
  return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

function isHtmlShell(buf) {
  const head = buf.subarray(0, Math.min(buf.length, 512)).toString('utf8').toLowerCase();
  return head.includes('<!doctype html') || head.includes('<html');
}

/**
 * @param {Uint8Array | Buffer} body
 * @param {{ kind: string, minBytes?: number }} row
 */
export function validatePv4AssetBody(body, row) {
  if (!body?.length) return { ok: false, reason: 'empty body' };
  if (isHtmlShell(body)) return { ok: false, reason: 'HTML shell (SPA fallback)' };
  const min = row.minBytes ?? 0;
  if (min && body.length < min) return { ok: false, reason: `only ${body.length} bytes (min ${min})` };

  switch (row.kind) {
    case 'glb':
      return isGlb(body) ? { ok: true } : { ok: false, reason: 'not a glTF binary' };
    case 'jpeg':
      return isJpeg(body) ? { ok: true } : { ok: false, reason: 'not a JPEG' };
    case 'jsonIndex': {
      try {
        const parsed = JSON.parse(Buffer.from(body).toString('utf8'));
        const files = parsed?.files;
        if (!Array.isArray(files) || files.length < 1) return { ok: false, reason: 'index missing files[]' };
        return { ok: true };
      } catch {
        return { ok: false, reason: 'invalid JSON' };
      }
    }
    default:
      return { ok: false, reason: `unknown kind ${row.kind}` };
  }
}