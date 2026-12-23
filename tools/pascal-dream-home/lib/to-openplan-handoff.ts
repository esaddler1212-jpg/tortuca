import type { AnyNode } from '@pascal-app/core'
import type { DreamSceneGraph } from './generate-dream-scene'
import { extractMassingGeometry } from './extract-massing-geometry'
import type { DreamBrief } from './types'
import { PROPERTY_COPY } from './types'
import { polygonCentroid, wallSegmentHandoff } from './wall-handoff-math'

const ROOM_COLORS = ['#a5b4fc', '#86efac', '#fde68a', '#fbcfe8', '#cbd5e1']

export type OpenPlanHandoff = {
  openplanPrepared: true
  openplanHandoffVersion: 1
  version: 2
  walls: Record<string, unknown>[]
  doors: Record<string, unknown>[]
  windows: Record<string, unknown>[]
  openings: Record<string, unknown>[]
  objects: Record<string, unknown>[]
  sections: Record<string, unknown>[]
  stories: { index: number; name: string }[]
  floors: unknown[]
  defaults: {
    ceilingHeight: number
    interiorWallThickness: number
    exteriorWallThickness: number
  }
  planNotes?: string
}

export function buildOpenPlanHandoff(
  brief: DreamBrief,
  sceneGraph: DreamSceneGraph,
): OpenPlanHandoff {
  const nodes = sceneGraph.nodes
  const { walls: wallSegments, zones, levelHeight } = extractMassingGeometry(sceneGraph)

  const walls: Record<string, unknown>[] = []
  for (const w of wallSegments) {
    const payload = wallSegmentHandoff({
      id: w.id,
      start: w.start,
      end: w.end,
      height: w.height,
      thickness: w.thickness,
    })
    if (payload) walls.push(payload)
  }

  const wallIds = new Set(walls.map((w) => String(w.identifier)))

  const doors: Record<string, unknown>[] = []
  const windows: Record<string, unknown>[] = []

  for (const node of Object.values(nodes) as AnyNode[]) {
    if (node.type === 'door') {
      const d = node as {
        id: string
        wallId?: string
        parentId?: string
        width?: number
        height?: number
      }
      const parentWallId = d.wallId ?? d.parentId
      const parent =
        parentWallId && wallIds.has(parentWallId)
          ? parentWallId
          : (walls[0]?.identifier as string | undefined)
      if (!parent) continue
      const parentWall = walls.find((w) => w.identifier === parent)
      const thickness =
        parentWall && Array.isArray(parentWall.dimensions)
          ? (parentWall.dimensions[2] as number)
          : 0.2
      const doorH = d.height ?? 2.03
      const doorW = d.width ?? 0.9
      const wallTransform = parentWall?.transform as number[] | undefined
      const tx = wallTransform?.[12] ?? 0
      const ty = doorH / 2
      const tz = wallTransform?.[14] ?? 0
      doors.push({
        identifier: d.id,
        parentIdentifier: parent,
        dimensions: [doorW, doorH, thickness],
        transform: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1],
        category: { door: {} },
        story: 0,
        style: 'single',
        hingeLeft: true,
        opensInward: false,
      })
    }
    if (node.type === 'window') {
      const win = node as { id: string; wallId?: string; width?: number; height?: number }
      const parentWallId = win.wallId ?? (win as { parentId?: string }).parentId
      const parent =
        parentWallId && wallIds.has(parentWallId)
          ? parentWallId
          : (walls[0]?.identifier as string | undefined)
      if (!parent) continue
      const parentWall = walls.find((w) => w.identifier === parent)
      const thickness =
        parentWall && Array.isArray(parentWall.dimensions)
          ? (parentWall.dimensions[2] as number)
          : 0.2
      const winH = win.height ?? 1.1
      const winW = win.width ?? 1.2
      const sill = 0.9
      const wallTransform = parentWall?.transform as number[] | undefined
      windows.push({
        identifier: win.id,
        parentIdentifier: parent,
        dimensions: [winW, winH, thickness],
        transform: [
          1,
          0,
          0,
          0,
          0,
          1,
          0,
          0,
          0,
          0,
          1,
          0,
          wallTransform?.[12] ?? 0,
          sill + winH / 2,
          wallTransform?.[14] ?? 0,
          1,
        ],
        category: { window: {} },
        story: 0,
        style: 'fixed',
        sillHeight: sill,
      })
    }
  }

  const sections = zones.map((zone, i) => {
    const center = polygonCentroid(zone.polygon)
    return {
      center,
      label: zone.name,
      displayName: zone.name,
      color: ROOM_COLORS[i % ROOM_COLORS.length],
      ceilingHeight: levelHeight,
      story: 0,
    }
  })

  const propertyTitle = PROPERTY_COPY[brief.propertyType].title
  const notes = [
    `Exported from Pascal Dream Home wizard.`,
    `Property: ${propertyTitle}`,
    `Target sq ft: ${brief.squareFeet}`,
    brief.mustHaves.trim() ? `Must-haves: ${brief.mustHaves.trim()}` : '',
  ]
    .filter(Boolean)
    .join(' ')

  return {
    openplanPrepared: true,
    openplanHandoffVersion: 1,
    version: 2,
    walls,
    doors,
    windows,
    openings: [],
    objects: [],
    sections,
    stories: [{ index: 0, name: brief.projectName.slice(0, 80) || 'Main level' }],
    floors: [],
    defaults: {
      ceilingHeight: levelHeight,
      interiorWallThickness: 0.12,
      exteriorWallThickness: 0.2,
    },
    planNotes: notes,
  }
}

export function openPlanFileName(projectName: string): string {
  const slug =
    projectName
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'plan'
  return `${slug}-openplan3d.json`
}