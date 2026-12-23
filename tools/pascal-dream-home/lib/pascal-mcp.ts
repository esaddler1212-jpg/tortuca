import { Client } from '@modelcontextprotocol/client'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import type { DreamSceneGraph } from './generate-dream-scene'
import { formatArchitectBrief } from './format-architect-brief'
import {
  absoluteEditorUrl,
  mcpToolErrorMessage,
  parseMcpToolPayload,
} from './parse-mcp-tool'
import type { DreamBrief } from './types'

export type ArchitectEffort = 'low' | 'medium' | 'high' | 'pro'

export function isArchitectConfigured(): boolean {
  return Boolean(process.env.PASCAL_API_KEY?.trim())
}

function mcpUrl(): URL {
  const raw = process.env.PASCAL_MCP_URL ?? 'https://editor.pascal.app/api/mcp'
  return new URL(raw)
}

export async function withPascalMcp<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const apiKey = process.env.PASCAL_API_KEY?.trim()
  if (!apiKey) {
    throw new ArchitectConfigError('PASCAL_API_KEY is not set on the server.')
  }
  const transport = new StreamableHTTPClientTransport(mcpUrl(), {
    requestInit: { headers: { Authorization: `Bearer ${apiKey}` } },
  })
  const client = new Client({ name: 'tortuca-dream-home', version: '0.1.0' })
  await client.connect(transport)
  try {
    return await fn(client)
  } finally {
    await client.close()
  }
}

export class ArchitectConfigError extends Error {
  readonly code = 'not_configured'
}

export class ArchitectToolError extends Error {
  readonly code: string
  constructor(message: string, code = 'architect_tool_error') {
    super(message)
    this.code = code
  }
}

async function callTool(
  client: Client,
  name: string,
  args: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const result = await client.callTool({ name, arguments: args })
  if (result.isError) {
    const message = mcpToolErrorMessage(result.content)
    const code =
      message.includes('upgrade_required') || message.includes('insufficient_quota')
        ? 'billing'
        : message.includes('api_key_required')
          ? 'not_configured'
          : message.includes('out_of_credits')
            ? 'out_of_credits'
            : 'architect_tool_error'
    throw new ArchitectToolError(message, code)
  }
  return parseMcpToolPayload(result.content)
}

export async function runArchitectPipeline(input: {
  brief: DreamBrief
  sceneGraph: DreamSceneGraph
  effort?: ArchitectEffort
  maxCredits?: number
  seedFromWizard?: boolean
  projectId?: string
}): Promise<{
  turnId: string
  projectId: string
  editorUrl: string | null
  status: string
}> {
  const effort = input.effort ?? 'medium'
  const maxCredits = input.maxCredits ?? 40
  const seedFromWizard = input.seedFromWizard !== false
  const architectBrief = formatArchitectBrief(input.brief, { seedFromWizard })

  return withPascalMcp(async (client) => {
    let projectId = input.projectId?.trim()
    let editorUrl: string | null = null

    if (!projectId) {
      const created = await callTool(client, 'create_project', {
        name: input.brief.projectName.slice(0, 200),
      })
      projectId = String(created.projectId ?? created.id ?? '')
      editorUrl = absoluteEditorUrl(created.editorUrl)
      if (!projectId) throw new ArchitectToolError('create_project returned no project id')
    }

    if (seedFromWizard) {
      const saved = await callTool(client, 'save_scene', {
        projectId,
        name: `${input.brief.projectName} — wizard seed`,
        includeCurrentScene: false,
        replace: true,
        saveMode: 'draft',
        graph: {
          nodes: input.sceneGraph.nodes,
          rootNodeIds: input.sceneGraph.rootNodeIds,
        },
      })
      editorUrl = absoluteEditorUrl(saved.editorUrl) ?? editorUrl
    }

    const idempotencyKey = crypto.randomUUID()
    const turn = await callTool(client, 'ask_architect', {
      brief: architectBrief,
      effort,
      project_id: projectId,
      max_credits: maxCredits,
      idempotency_key: idempotencyKey,
    })

    const turnId = String(turn.turn_id ?? turn.turnId ?? turn.id ?? '')
    if (!turnId) throw new ArchitectToolError('ask_architect returned no turn id')

    return {
      turnId,
      projectId,
      editorUrl,
      status: String(turn.status ?? 'queued'),
    }
  })
}

export async function getArchitectTurn(turnId: string): Promise<Record<string, unknown>> {
  return withPascalMcp((client) => callTool(client, 'get_architect_turn', { id: turnId }))
}

export async function cancelArchitectTurn(turnId: string): Promise<Record<string, unknown>> {
  return withPascalMcp((client) => callTool(client, 'cancel_architect_turn', { id: turnId }))
}