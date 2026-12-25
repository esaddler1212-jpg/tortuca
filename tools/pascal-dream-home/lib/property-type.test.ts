import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { applyPropertyType, isPropertyType, PROPERTY_TYPES } from './property-type.ts'
import { DEFAULT_BRIEF } from './types.ts'
import { generateDreamScene } from './generate-dream-scene.ts'

describe('property types', () => {
  test('PROPERTY_TYPES lists all four options', () => {
    assert.deepEqual(PROPERTY_TYPES, ['home', 'apartment', 'condo', 'warehouse'])
  })

  test('isPropertyType guards enum', () => {
    assert.equal(isPropertyType('condo'), true)
    assert.equal(isPropertyType('castle'), false)
  })

  test('each property type produces a scene with site and building', () => {
    for (const propertyType of PROPERTY_TYPES) {
      const brief = applyPropertyType(DEFAULT_BRIEF, propertyType)
      const graph = generateDreamScene(brief)
      const types = new Set(Object.values(graph.nodes).map((n) => n.type))
      assert.ok(types.has('site'), propertyType)
      assert.ok(types.has('building'), propertyType)
    }
  })
})