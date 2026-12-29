import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { generateDreamScene } from './generate-dream-scene.ts'
import { extractMassingGeometry } from './extract-massing-geometry.ts'
import { DEFAULT_BRIEF } from './types.ts'

describe('extractMassingGeometry', () => {
  test('extracts walls and zones from procedural scene', () => {
    const graph = generateDreamScene(DEFAULT_BRIEF)
    const { walls, zones, levelHeight } = extractMassingGeometry(graph)
    assert.ok(walls.length >= 4)
    assert.ok(zones.length >= 2)
    assert.ok(levelHeight > 0)
  })
})