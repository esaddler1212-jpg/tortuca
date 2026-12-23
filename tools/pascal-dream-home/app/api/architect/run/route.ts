import { NextResponse } from 'next/server'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import {
  ArchitectConfigError,
  ArchitectToolError,
  runArchitectPipeline,
  type ArchitectEffort,
} from '@/lib/pascal-mcp'
import { isPropertyType } from '@/lib/property-type'
import type { DreamBrief } from '@/lib/types'

export const runtime = 'nodejs'

function isDreamBrief(value: unknown): value is DreamBrief {
  if (!value || typeof value !== 'object') return false
  const b = value as DreamBrief
  return (
    isPropertyType(b.propertyType) &&
    typeof b.projectName === 'string' &&
    typeof b.squareFeet === 'number' &&
    typeof b.mustHaves === 'string' &&
    typeof b.bedrooms === 'number' &&
    typeof b.bathrooms === 'number' &&
    typeof b.stories === 'number' &&
    typeof b.style === 'string'
  )
}

function isSceneGraph(value: unknown): value is DreamSceneGraph {
  if (!value || typeof value !== 'object') return false
  const g = value as DreamSceneGraph
  return g.nodes && typeof g.nodes === 'object' && Array.isArray(g.rootNodeIds)
}

const EFFORTS: ArchitectEffort[] = ['low', 'medium', 'high', 'pro']

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const record = body as Record<string, unknown>
  if (!isDreamBrief(record.brief)) {
    return NextResponse.json({ error: 'Missing or invalid brief' }, { status: 400 })
  }
  if (!isSceneGraph(record.sceneGraph)) {
    return NextResponse.json({ error: 'Missing or invalid sceneGraph' }, { status: 400 })
  }

  const effort = record.effort as ArchitectEffort | undefined
  if (effort && !EFFORTS.includes(effort)) {
    return NextResponse.json({ error: 'Invalid effort' }, { status: 400 })
  }

  const maxCredits =
    typeof record.maxCredits === 'number' && Number.isFinite(record.maxCredits)
      ? Math.min(200, Math.max(1, Math.floor(record.maxCredits)))
      : 40

  const seedFromWizard = record.seedFromWizard !== false
  const projectId = typeof record.projectId === 'string' ? record.projectId : undefined

  try {
    const result = await runArchitectPipeline({
      brief: record.brief,
      sceneGraph: record.sceneGraph,
      effort,
      maxCredits,
      seedFromWizard,
      projectId,
    })
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof ArchitectConfigError) {
      return NextResponse.json(
        { code: err.code, message: err.message },
        { status: 503 },
      )
    }
    if (err instanceof ArchitectToolError) {
      const status =
        err.code === 'billing' || err.code === 'out_of_credits' ? 402 : 502
      return NextResponse.json({ code: err.code, message: err.message }, { status })
    }
    console.error(err)
    return NextResponse.json({ code: 'unknown', message: 'Architect run failed' }, { status: 500 })
  }
}