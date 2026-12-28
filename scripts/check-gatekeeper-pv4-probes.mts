/**
 * Unit tests for PV-4 asset body validation (gate-s4-ci).
 */
import assert from 'node:assert/strict';
import { validatePv4AssetBody } from './gatekeeper-pv4-asset.mjs';

const html = new TextEncoder().encode('<!doctype html><html><body>City Nights</body></html>');
const glb = Buffer.alloc(32);
glb.write('glTF', 0);
glb.writeUInt32LE(32, 8);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const index = new TextEncoder().encode(JSON.stringify({ files: ['block.glb'] }));
const emptyIndex = new TextEncoder().encode(JSON.stringify({ files: [] }));

const rows = {
  glb: { kind: 'glb' as const },
  glbMin: { kind: 'glb' as const, minBytes: 6000 },
  jsonIndex: { kind: 'jsonIndex' as const },
  jpeg: { kind: 'jpeg' as const }
};

assert.equal(validatePv4AssetBody(html, rows.glb).ok, false);
assert.equal(validatePv4AssetBody(glb, rows.glb).ok, true);
assert.equal(validatePv4AssetBody(glb, rows.glbMin).ok, false);
assert.equal(validatePv4AssetBody(index, rows.jsonIndex).ok, true);
assert.equal(validatePv4AssetBody(emptyIndex, rows.jsonIndex).ok, false);
assert.equal(validatePv4AssetBody(jpeg, rows.jpeg).ok, true);
assert.equal(validatePv4AssetBody(html, rows.jpeg).ok, false);

console.log('check-gatekeeper-pv4-probes: ok');