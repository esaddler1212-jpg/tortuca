import { NextResponse } from 'next/server'
import {
  ArchitectConfigError,
  ArchitectToolError,
  getArchitectTurn,
} from '@/lib/pascal-mcp'
import { absoluteEditorUrl } from '@/lib/parse-mcp-tool'

export const runtime = 'nodejs'

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id')?.trim()
  if (!id) {
    return NextResponse.json({ error: 'Missing id query parameter' }, { status: 400 })
  }

  try {
    const raw = await getArchitectTurn(id)
    const editorUrl = absoluteEditorUrl(raw.editorUrl)
    return NextResponse.json({ ...raw, editorUrl: editorUrl ?? raw.editorUrl })
  } catch (err) {
    if (err instanceof ArchitectConfigError) {
      return NextResponse.json({ code: err.code, message: err.message }, { status: 503 })
    }
    if (err instanceof ArchitectToolError) {
      return NextResponse.json({ code: err.code, message: err.message }, { status: 502 })
    }
    console.error(err)
    return NextResponse.json({ code: 'unknown', message: 'Failed to load architect turn' }, { status: 500 })
  }
}