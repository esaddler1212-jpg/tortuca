import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { generateDreamScene } from './generate-dream-scene.ts'
import { buildOpenPlanHandoff, openPlanFileName } from './to-openplan-handoff.ts'
import { DEFAULT_BRIEF } from './types.ts'

describe('buildOpenPlanHandoff', () => {
  test('produces handoff v1 envelope with walls and sections', () => {
    const graph = generateDreamScene(DEFAULT_BRIEF)
    const handoff = buildOpenPlanHandoff(DEFAULT_BRIEF, graph)
    assert.equal(handoff.openplanPrepared, true)
    assert.equal(handoff.openplanHandoffVersion, 1)
    assert.ok(handoff.walls.length >= 4)
    assert.ok(handoff.sections.length >= 1)
    for (const wall of handoff.walls) {
      assert.equal(Array.isArray(wall.dimensions), true)
      assert.equal((wall.dimensions as number[]).length, 3)
      assert.equal(Array.isArray(wall.transform), true)
      assert.equal((wall.transform as number[]).length, 16)
    }
  })

  test('openPlanFileName slugifies project title', () => {
    assert.equal(openPlanFileName('Casa Azul'), 'Casa-Azul-openplan3d.json')
    assert.equal(openPlanFileName(''), 'plan-openplan3d.json')
  })
})