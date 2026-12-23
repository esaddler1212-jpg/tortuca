import {
  type AnyNode,
  type AnyNodeId,
  BuildingNode,
  DoorNode,
  LevelNode,
  RoofNode,
  RoofSegmentNode,
  SiteNode,
  SlabNode,
  WallNode,
  WindowNode,
  ZoneNode,
} from '@pascal-app/core'
import {
  healSceneNodes,
  migrateFloorPlates,
  migrateRoomZones,
  normalizeLegacyStructure,
} from '@pascal-app/core/scene-migrations'
import type { DreamBrief, PropertyType } from './types'

export interface DreamSceneGraph {
  nodes: Record<string, AnyNode>
  rootNodeIds: AnyNodeId[]
}

type Vec2 = [number, number]

function ring(x0: number, z0: number, x1: number, z1: number): Vec2[] {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]
}

function footprintMeters(brief: DreamBrief): { width: number; depth: number; height: number } {
  const areaM2 = Math.max(35, brief.squareFeet * 0.092903)
  const aspect: Record<PropertyType, number> = {
    home: 1.35,
    apartment: 1.55,
    condo: 1.45,
    warehouse: 1.85,
  }
  const ratio = aspect[brief.propertyType]
  const width = Math.sqrt(areaM2 * ratio)
  const depth = areaM2 / width
  const heightByType: Record<PropertyType, number> = {
    home: brief.stories > 1 ? 5.5 : 3,
    apartment: 2.75,
    condo: 3,
    warehouse: 5.5,
  }
  return { width, depth, height: heightByType[brief.propertyType] }
}

function interiorWalls(
  brief: DreamBrief,
  width: number,
  depth: number,
): { start: Vec2; end: Vec2; label?: string }[] {
  if (brief.propertyType === 'warehouse') {
    return workLiveDividers(brief, width, depth)
  }

  const dividers: { start: Vec2; end: Vec2; label?: string }[] = []
  const x0 = -width / 2
  const x1 = width / 2
  const z0 = -depth / 2
  const z1 = depth / 2

  const hallwayZ = z0 + depth * 0.38
  dividers.push({ start: [x0 + 0.15, hallwayZ], end: [x1 - 0.15, hallwayZ], label: 'hall' })

  const beds = Math.max(1, Math.min(brief.bedrooms, 5))
  const bedDepth = (z1 - hallwayZ - 0.3) / Math.max(1, Math.ceil(beds / 2))
  const cols = beds <= 2 ? beds : 2
  const colWidth = (width - 0.4) / cols

  for (let i = 0; i < beds; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    if (col > 0 && row === 0) {
      const x = x0 + col * colWidth
      dividers.push({
        start: [x, hallwayZ],
        end: [x, z1 - 0.15],
        label: 'bedroom divider',
      })
    }
    if (row > 0) {
      const z = hallwayZ + row * bedDepth
      dividers.push({
        start: [x0 + col * colWidth + 0.1, z],
        end: [x0 + (col + 1) * colWidth - 0.1, z],
        label: 'bedroom divider',
      })
    }
  }

  if (brief.bathrooms > 0) {
    const bathX = x1 - Math.min(width * 0.22, 3.2)
    dividers.push({
      start: [bathX, z0 + 0.15],
      end: [bathX, hallwayZ],
      label: 'bath wall',
    })
  }

  return dividers
}

/** Enclosed living quarter in a front corner; studio stays open behind it. */
function workLiveCorner(width: number, depth: number) {
  const x0 = -width / 2 + 0.35
  const z0 = -depth / 2 + 0.35
  const liveW = Math.min(Math.max(10, width * 0.36), width * 0.45)
  const liveD = Math.min(Math.max(9, depth * 0.34), depth * 0.42)
  return { x0, z0, x1: x0 + liveW, z1: z0 + liveD, liveW, liveD }
}

function workLiveDividers(
  brief: DreamBrief,
  width: number,
  depth: number,
): { start: Vec2; end: Vec2; label?: string }[] {
  const corner = workLiveCorner(width, depth)
  const dividers: { start: Vec2; end: Vec2; label?: string }[] = [
    { start: [corner.x1, corner.z0], end: [corner.x1, corner.z1], label: 'living shell' },
    { start: [corner.x0, corner.z1], end: [corner.x1, corner.z1], label: 'living shell' },
  ]

  const beds = Math.max(0, Math.min(brief.bedrooms, 2))
  if (beds >= 1) {
    const bedSplitX = corner.x0 + corner.liveW * 0.55
    dividers.push({
      start: [bedSplitX, corner.z0],
      end: [bedSplitX, corner.z1 - corner.liveD * 0.38],
      label: 'bedroom',
    })
  }
  if (brief.bathrooms > 0) {
    const bathZ = corner.z0 + corner.liveD * 0.58
    dividers.push({ start: [corner.x0, bathZ], end: [corner.x1, bathZ], label: 'bath' })
  }
  return dividers
}

function roomZones(brief: DreamBrief, width: number, depth: number, levelId: string): ZoneNode[] {
  const zones: ZoneNode[] = []
  const x0 = -width / 2
  const x1 = width / 2
  const z0 = -depth / 2
  const z1 = depth / 2
  const hallwayZ = z0 + depth * 0.38

  if (brief.propertyType === 'warehouse') {
    const corner = workLiveCorner(width, depth)
    zones.push(
      ZoneNode.parse({
        id: 'zone_dream_studio',
        parentId: levelId,
        name: 'Studio / shop',
        spaceRole: 'room',
        enclosureStatus: 'enclosed',
        polygon: ring(corner.x1 + 0.15, z0 + 0.2, x1 - 0.2, z1 - 0.2),
        floor: { elevation: 0 },
      }),
    )
    zones.push(
      ZoneNode.parse({
        id: 'zone_dream_living',
        parentId: levelId,
        name: 'Living',
        spaceRole: 'room',
        enclosureStatus: 'enclosed',
        polygon: ring(corner.x0 + 0.1, corner.z0 + 0.1, corner.x1 - 0.1, corner.z1 - 0.1),
        floor: { elevation: 0 },
      }),
    )
    if (brief.bedrooms > 0) {
      const bedSplitX = corner.x0 + corner.liveW * 0.55
      zones.push(
        ZoneNode.parse({
          id: 'zone_dream_bed',
          parentId: levelId,
          name: brief.bedrooms > 1 ? 'Bedrooms' : 'Bedroom',
          spaceRole: 'room',
          enclosureStatus: 'enclosed',
          polygon: ring(bedSplitX + 0.08, corner.z0 + 0.15, corner.x1 - 0.12, corner.z1 - 0.12),
          floor: { elevation: 0 },
        }),
      )
      zones.push(
        ZoneNode.parse({
          id: 'zone_dream_kitchen',
          parentId: levelId,
          name: 'Kitchen / lounge',
          spaceRole: 'room',
          enclosureStatus: 'enclosed',
          polygon: ring(corner.x0 + 0.12, corner.z0 + 0.15, bedSplitX - 0.05, corner.z1 - 0.12),
          floor: { elevation: 0 },
        }),
      )
    } else {
      zones.push(
        ZoneNode.parse({
          id: 'zone_dream_kitchen',
          parentId: levelId,
          name: 'Kitchen / lounge',
          spaceRole: 'room',
          enclosureStatus: 'enclosed',
          polygon: ring(corner.x0 + 0.12, corner.z0 + 0.15, corner.x1 - 0.12, corner.z1 - 0.12),
          floor: { elevation: 0 },
        }),
      )
    }
    if (brief.bathrooms > 0) {
      const bathZ = corner.z0 + corner.liveD * 0.58
      zones.push(
        ZoneNode.parse({
          id: 'zone_dream_bath',
          parentId: levelId,
          name: 'Bath',
          spaceRole: 'room',
          enclosureStatus: 'enclosed',
          polygon: ring(corner.x0 + 0.12, corner.z0 + 0.15, corner.x1 - 0.12, bathZ - 0.05),
          floor: { elevation: 0 },
        }),
      )
    }
    return zones
  }

  zones.push(
    ZoneNode.parse({
      id: 'zone_dream_living',
      parentId: levelId,
      name: 'Living',
      spaceRole: 'room',
      enclosureStatus: 'enclosed',
      polygon: ring(x0 + 0.2, z0 + 0.2, x1 - 0.2, hallwayZ),
      floor: { elevation: 0 },
    }),
  )

  const beds = Math.max(1, brief.bedrooms)
  const cols = beds <= 2 ? beds : 2
  const colWidth = (width - 0.4) / cols
  for (let i = 0; i < beds; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    const rows = Math.ceil(beds / cols)
    const rowDepth = (z1 - hallwayZ - 0.2) / rows
    const zx0 = x0 + col * colWidth + 0.25
    const zx1 = x0 + (col + 1) * colWidth - 0.25
    const zz0 = hallwayZ + row * rowDepth + 0.15
    const zz1 = hallwayZ + (row + 1) * rowDepth - 0.05
    zones.push(
      ZoneNode.parse({
        id: `zone_dream_bed_${i}`,
        parentId: levelId,
        name: `Bedroom ${i + 1}`,
        spaceRole: 'room',
        enclosureStatus: 'enclosed',
        polygon: ring(zx0, zz0, zx1, zz1),
        floor: { elevation: 0 },
      }),
    )
  }

  if (brief.bathrooms > 0) {
    const bathW = Math.min(width * 0.22, 3.2)
    zones.push(
      ZoneNode.parse({
        id: 'zone_dream_bath',
        parentId: levelId,
        name: 'Bath',
        spaceRole: 'room',
        enclosureStatus: 'enclosed',
        polygon: ring(x1 - bathW, z0 + 0.2, x1 - 0.2, hallwayZ - 0.05),
        floor: { elevation: 0 },
      }),
    )
  }

  return zones
}

export function generateDreamScene(brief: DreamBrief): DreamSceneGraph {
  const { width, depth, height } = footprintMeters(brief)
  const x0 = -width / 2
  const x1 = width / 2
  const z0 = -depth / 2
  const z1 = depth / 2
  const outline = ring(x0, z0, x1, z1)

  const site = SiteNode.parse({
    id: 'site_dream',
    name: brief.projectName,
    metadata: {
      dreamBrief: {
        propertyType: brief.propertyType,
        style: brief.style,
        squareFeet: brief.squareFeet,
        mustHaves: brief.mustHaves,
      },
    },
    polygon: { type: 'polygon', points: ring(x0 - 4, z0 - 4, x1 + 4, z1 + 4) },
    children: ['building_dream'],
  })

  const building = BuildingNode.parse({
    id: 'building_dream',
    parentId: site.id,
    name: brief.projectName,
    children: ['level_dream_0'],
  })

  const exteriorWalls = outline.map((start, i) =>
    WallNode.parse({
      id: `wall_dream_ext_${i}`,
      parentId: 'level_dream_0',
      start,
      end: outline[(i + 1) % outline.length]!,
      thickness: brief.propertyType === 'warehouse' ? 0.25 : 0.2,
    }),
  )

  const interior = interiorWalls(brief, width, depth).map((segment, i) =>
    WallNode.parse({
      id: `wall_dream_int_${i}`,
      parentId: 'level_dream_0',
      start: segment.start,
      end: segment.end,
      thickness: 0.12,
      frontSide: 'interior',
      backSide: 'interior',
    }),
  )

  const southWall = exteriorWalls[0]!
  const isWorkLive = brief.propertyType === 'warehouse'
  const entryDoor = DoorNode.parse({
    id: 'door_dream_entry',
    parentId: southWall.id,
    wallId: southWall.id,
    width: isWorkLive ? 1.2 : 1.05,
    height: 2.1,
    position: [isWorkLive ? -width * 0.22 : 0, 1.05, 0],
    doorCategory: isWorkLive ? 'interior' : 'interior',
    doorType: 'hinged',
    swingDirection: 'inward',
  })
  southWall.children = [...(southWall.children ?? []), entryDoor.id]

  const eastWall = exteriorWalls[1]!
  const window = WindowNode.parse({
    id: 'window_dream_living',
    parentId: eastWall.id,
    wallId: eastWall.id,
    width: 1.8,
    height: 1.4,
    position: [1.1, 1.1, 0],
    windowType: 'fixed',
  })
  eastWall.children = [...(eastWall.children ?? []), window.id]

  const zones = roomZones(brief, width, depth, 'level_dream_0')
  const slabs = zones.map((zone) =>
    SlabNode.parse({
      id: `slab_${zone.id}`,
      parentId: 'level_dream_0',
      boundary: 'auto',
      zoneIds: [zone.id],
      elevation: zone.floor?.elevation ?? 0,
      thickness: brief.propertyType === 'warehouse' ? 0.2 : 0.12,
      polygon: zone.polygon!.map(([x, z]) => [x, z] as Vec2),
    }),
  )

  let roofNodes: AnyNode[] = []
  if (brief.propertyType !== 'warehouse') {
    const roof = RoofNode.parse({
      id: 'roof_dream',
      parentId: 'level_dream_0',
      position: [0, height, 0],
      support: { kind: 'level' },
      children: ['rseg_dream'],
    })
    const segment = RoofSegmentNode.parse({
      id: 'rseg_dream',
      parentId: roof.id,
      roofType: brief.style === 'modern' ? 'shed' : 'gable',
      width,
      depth,
      pitch: brief.style === 'coastal' ? 28 : 36,
      overhang: 0.35,
    })
    roofNodes = [roof, segment]
  }

  const levelChildren = [
    ...exteriorWalls.map((w) => w.id),
    ...interior.map((w) => w.id),
    ...zones.map((z) => z.id),
    ...slabs.map((s) => s.id),
    ...roofNodes.map((n) => n.id),
    entryDoor.id,
    window.id,
  ]

  const level = LevelNode.parse({
    id: 'level_dream_0',
    parentId: building.id,
    name: brief.stories > 1 ? 'Ground floor' : 'Main level',
    height,
    baseElevation: 0,
    level: 0,
    children: levelChildren,
  })

  const raw: Record<string, AnyNode> = Object.fromEntries(
    [
      site,
      building,
      level,
      ...exteriorWalls,
      ...interior,
      entryDoor,
      window,
      ...zones,
      ...slabs,
      ...roofNodes,
    ].map((node) => [node.id, node]),
  )

  let nodes = healSceneNodes(normalizeLegacyStructure(raw)).nodes as Record<string, AnyNode>
  nodes = migrateRoomZones(nodes).nodes as Record<string, AnyNode>
  nodes = migrateFloorPlates(nodes).nodes as Record<string, AnyNode>

  return {
    nodes,
    rootNodeIds: [site.id as AnyNodeId],
  }
}
