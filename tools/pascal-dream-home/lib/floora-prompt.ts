import type { DreamBrief } from './types'
import { formatArchitectBrief } from './format-architect-brief'

/** Text prompt for a self-hosted FLOORA worker (Apache-2.0). */
export function formatFlooraPrompt(brief: DreamBrief): string {
  const base = formatArchitectBrief(brief, { seedFromWizard: false })
  return [
    base,
    '',
    'Respond with a FLOORA architectural DSL floor plan that satisfies the program.',
    'Prefer rectangular rooms, clear circulation, and door placements on interior walls.',
  ].join('\n')
}