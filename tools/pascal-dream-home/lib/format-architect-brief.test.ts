import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { formatArchitectBrief } from './format-architect-brief.ts'
import { DEFAULT_BRIEF } from './types.ts'

describe('formatArchitectBrief', () => {
  test('includes work/live intent for warehouse type', () => {
    const text = formatArchitectBrief(
      { ...DEFAULT_BRIEF, propertyType: 'warehouse', mustHaves: 'roll-up to yard' },
      { seedFromWizard: true },
    )
    assert.match(text, /work\/live/i)
    assert.match(text, /roll-up to yard/)
    assert.match(text, /starter massing/)
  })
})