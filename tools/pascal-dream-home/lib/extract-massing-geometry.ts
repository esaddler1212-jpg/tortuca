import type { AnyNode } from '@pascal-app/core'
import type { DreamSceneGraph } from './generate-dream-scene'

export type MassingWall = {
  id: string
  start: [number, number]
  end: [number, number]
  thickness: number
  height: number
}

export type MassingZone = {
  id: string
  name: string
  polygon: [number, number][]
}

export function extractMassingGeometry(sceneGraph: DreamSceneGraph): {
  walls: MassingWall[]
  zones: MassingZone[]
  levelHeight: number
} {
  const nodes = Object.values(sceneGraph.nodes) as AnyNode[]
  const level = nodes.find((n) => n.type === 'level') as { height?: number } | undefined
  const levelHeight = typeof level?.height === 'number' ? level.height : 3

  const walls: MassingWall[] = []
  for (const node of nodes) {
    if (node.type !== 'wall') continue
    const w = node as {
      id: string
      start?: [number, number]
      end?: [number, number]
      thickness?: number
    }
    if (!w.start || !w.end) continue
    walls.push({
      id: w.id,
      start: w.start,
      end: w.end,
      thickness: w.thickness ?? 0.2,
      height: levelHeight,
    })
  }

  const zones: MassingZone[] = []
  for (const node of nodes) {
    if (node.type !== 'zone') continue
    const z = node as { id: string; name?: string; polygon?: [number, number][] }
    if (!z.polygon || z.polygon.length < 3) continue
    zones.push({
      id: z.id,
      name: typeof z.name === 'string' ? z.name : 'Room',
      polygon: z.polygon,
    })
  }

  return { walls, zones, levelHeight }
}