import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { generateDreamScene } from './generate-dream-scene.ts'
import { DEFAULT_BRIEF } from './types.ts'

describe('generateDreamScene', () => {
  test('builds a home with walls, zones, and roof', () => {
    const graph = generateDreamScene(DEFAULT_BRIEF)
    const types = new Set(Object.values(graph.nodes).map((n) => n.type))
    assert.equal(graph.rootNodeIds.length, 1)
    assert.ok(types.has('site'))
    assert.ok(types.has('roof'))
  })

  test('warehouse skips pitched roof', () => {
    const graph = generateDreamScene({
      ...DEFAULT_BRIEF,
      propertyType: 'warehouse',
      squareFeet: 10000,
      bedrooms: 0,
    })
    const types = new Set(Object.values(graph.nodes).map((n) => n.type))
    assert.equal(types.has('roof'), false)
  })
})