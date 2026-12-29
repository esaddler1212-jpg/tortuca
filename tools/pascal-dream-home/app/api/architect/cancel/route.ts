import { NextResponse } from 'next/server'
import {
  ArchitectConfigError,
  ArchitectToolError,
  cancelArchitectTurn,
} from '@/lib/pascal-mcp'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }
  const id =
    body && typeof body === 'object' && typeof (body as { id?: string }).id === 'string'
      ? (body as { id: string }).id
      : null
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  try {
    const result = await cancelArchitectTurn(id)
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof ArchitectConfigError) {
      return NextResponse.json({ code: err.code, message: err.message }, { status: 503 })
    }
    if (err instanceof ArchitectToolError) {
      return NextResponse.json({ code: err.code, message: err.message }, { status: 502 })
    }
    console.error(err)
    return NextResponse.json({ code: 'unknown', message: 'Cancel failed' }, { status: 500 })
  }
}