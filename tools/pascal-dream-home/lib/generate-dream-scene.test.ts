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

  test('work / live space uses studio + living zones and a person-scale entry', () => {
    const graph = generateDreamScene({
      ...DEFAULT_BRIEF,
      propertyType: 'warehouse',
      squareFeet: 3600,
      bedrooms: 1,
      bathrooms: 1,
    })
    const zones = Object.values(graph.nodes).filter((n) => n.type === 'zone')
    const names = zones.map((z) => ('name' in z ? String(z.name) : ''))
    assert.ok(names.some((n) => n.includes('Studio')))
    assert.ok(names.some((n) => n.includes('Living')))
    const door = Object.values(graph.nodes).find((n) => n.type === 'door')
    assert.ok(door)
    assert.equal((door as { doorType?: string }).doorType, 'hinged')
    const types = new Set(Object.values(graph.nodes).map((n) => n.type))
    assert.equal(types.has('roof'), false)
  })
})