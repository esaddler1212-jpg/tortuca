export type PropertyType = 'home' | 'apartment' | 'condo' | 'warehouse'

export type DreamStyle = 'modern' | 'craftsman' | 'industrial' | 'minimal' | 'coastal' | 'farmhouse'

export interface DreamBrief {
  propertyType: PropertyType
  projectName: string
  squareFeet: number
  bedrooms: number
  bathrooms: number
  stories: number
  style: DreamStyle
  mustHaves: string
}

export const PROPERTY_COPY: Record<
  PropertyType,
  { title: string; tagline: string; defaultSqFt: number; maxBedrooms: number }
> = {
  home: {
    title: 'Dream home',
    tagline: 'Detached house with yard-ready massing and room to grow.',
    defaultSqFt: 2200,
    maxBedrooms: 6,
  },
  apartment: {
    title: 'Apartment',
    tagline: 'Efficient urban layout with compact circulation.',
    defaultSqFt: 900,
    maxBedrooms: 3,
  },
  condo: {
    title: 'Condo',
    tagline: 'Comfortable multi-room unit with open living.',
    defaultSqFt: 1400,
    maxBedrooms: 4,
  },
  warehouse: {
    title: 'Work / live space',
    tagline:
      'Loft or shell with an open studio floor and a private living quarter — shop, office, or maker space, not a distribution warehouse.',
    defaultSqFt: 3800,
    maxBedrooms: 3,
  },
}

export const DEFAULT_BRIEF: DreamBrief = {
  propertyType: 'home',
  projectName: 'My dream place',
  squareFeet: 2200,
  bedrooms: 3,
  bathrooms: 2,
  stories: 2,
  style: 'modern',
  mustHaves: '',
}
