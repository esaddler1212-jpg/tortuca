import { NextResponse } from 'next/server'
import { isArchitectConfigured } from '@/lib/pascal-mcp'

export const runtime = 'nodejs'

export async function GET() {
  const configured = isArchitectConfigured()
  return NextResponse.json({
    configured,
    mcpUrl: process.env.PASCAL_MCP_URL ?? 'https://editor.pascal.app/api/mcp',
    docsUrl: 'https://editor.pascal.app/docs/developers/mcp',
    settingsUrl: 'https://editor.pascal.app/settings/developer',
    hint: configured
      ? 'Server API key is set. You can run Architect from this wizard.'
      : 'Add PASCAL_API_KEY to the server environment (Dream Home .env.local). Cursor users can also connect the Pascal hosted MCP with OAuth.',
  })
}