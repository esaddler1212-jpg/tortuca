import {
  PROPERTY_COPY,
  type DreamBrief,
  type PropertyType,
} from './types'

export const PROPERTY_TYPES: PropertyType[] = ['home', 'apartment', 'condo', 'warehouse']

const DEFAULT_BEDROOMS: Record<PropertyType, number> = {
  home: 3,
  apartment: 2,
  condo: 2,
  warehouse: 1,
}

export function isPropertyType(value: unknown): value is PropertyType {
  return typeof value === 'string' && (PROPERTY_TYPES as string[]).includes(value)
}

/**
 * When leaving the dedicated type step, apply type defaults (sq ft, beds, stories).
 * On brief/preview, use preserveFieldTuning so square feet and must-haves stay put.
 */
export function applyPropertyType(
  prev: DreamBrief,
  propertyType: PropertyType,
  options?: { preserveFieldTuning?: boolean },
): DreamBrief {
  const copy = PROPERTY_COPY[propertyType]
  const preserve = options?.preserveFieldTuning === true
  return {
    ...prev,
    propertyType,
    squareFeet: preserve
      ? Math.max(
          propertyType === 'warehouse' ? 1200 : 400,
          Math.min(prev.squareFeet, propertyType === 'apartment' ? 2500 : 20000),
        )
      : copy.defaultSqFt,
    bedrooms: preserve
      ? Math.min(Math.max(0, prev.bedrooms), copy.maxBedrooms)
      : Math.min(DEFAULT_BEDROOMS[propertyType], copy.maxBedrooms),
    bathrooms:
      propertyType === 'warehouse' ? Math.max(1, prev.bathrooms) : Math.max(1, prev.bathrooms),
    stories: propertyType === 'home' ? Math.min(3, Math.max(1, prev.stories || 2)) : 1,
  }
}