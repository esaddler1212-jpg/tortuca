import type { DreamBrief } from './types'
import { PROPERTY_COPY } from './types'

export function formatArchitectBrief(brief: DreamBrief, options?: { seedFromWizard?: boolean }): string {
  const meta = PROPERTY_COPY[brief.propertyType]
  const lines = [
    `Project: ${brief.projectName}`,
    `Property type: ${meta.title}`,
    `Approximate size: ${brief.squareFeet} sq ft`,
    `Style: ${brief.style}`,
  ]

  if (brief.propertyType !== 'warehouse') {
    lines.push(`Bedrooms: ${brief.bedrooms}`, `Bathrooms: ${brief.bathrooms}`, `Stories: ${brief.stories}`)
  } else {
    lines.push(
      `Bedrooms in living quarter: ${brief.bedrooms}`,
      `Bathrooms: ${brief.bathrooms}`,
      'Layout intent: work/live — open studio or shop floor with an enclosed residential quarter (not inventory or pallet storage).',
    )
  }

  if (brief.mustHaves.trim()) {
    lines.push(`Must-haves: ${brief.mustHaves.trim()}`)
  }

  if (options?.seedFromWizard) {
    lines.push(
      '',
      'The Pascal project already contains a starter massing from the Dream Home wizard (walls, zones, door, and windows).',
      'Refine and develop it into a coherent, editable building: improve room proportions, openings, circulation, and roof as appropriate.',
      'Keep the overall program and square footage unless the starter layout is clearly incompatible.',
    )
  } else {
    lines.push(
      '',
      'Generate an editable Pascal building from this brief: sensible wall layout, rooms, exterior openings, and roof for the property type.',
    )
  }

  return lines.join('\n')
}