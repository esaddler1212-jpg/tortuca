import { NextRequest, NextResponse } from 'next/server'
import {
  callFlooraWorker,
  FlooraConfigError,
  FlooraServiceError,
  isFlooraConfigured,
} from '@/lib/floora-client'
import { checkFlooraRateLimit, flooraRateLimitKey } from '@/lib/floora-rate-limit'
import { formatFlooraPrompt } from '@/lib/floora-prompt'
import type { DreamBrief } from '@/lib/types'

export const runtime = 'nodejs'

const MAX_PROMPT_CHARS = 12_000

function isDreamBrief(value: unknown): value is DreamBrief {
  if (!value || typeof value !== 'object') return false
  const b = value as Record<string, unknown>
  return typeof b.projectName === 'string' && typeof b.squareFeet === 'number'
}

export async function POST(req: NextRequest) {
  if (!isFlooraConfigured()) {
    return NextResponse.json(
      {
        code: 'not_configured',
        message: 'FLOORA inference is not configured on this server.',
      },
      { status: 503 },
    )
  }

  const rlKey = flooraRateLimitKey(req.headers)
  const rl = checkFlooraRateLimit(rlKey)
  if (!rl.ok) {
    return NextResponse.json(
      {
        code: 'rate_limited',
        message: `Too many layout requests. Try again in ${rl.retryAfterSec}s.`,
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
    )
  }

  let body: Record<string, unknown>
  try {
    body = (await req.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ code: 'bad_request', message: 'Invalid JSON body.' }, { status: 400 })
  }

  const prompt =
    typeof body.prompt === 'string' && body.prompt.trim()
      ? body.prompt.trim()
      : isDreamBrief(body.brief)
        ? formatFlooraPrompt(body.brief)
        : null

  if (!prompt) {
    return NextResponse.json(
      { code: 'bad_request', message: 'Send { brief } or { prompt }.' },
      { status: 400 },
    )
  }

  if (prompt.length > MAX_PROMPT_CHARS) {
    return NextResponse.json(
      { code: 'bad_request', message: `Prompt exceeds ${MAX_PROMPT_CHARS} characters.` },
      { status: 400 },
    )
  }

  const maxNewTokens =
    typeof body.max_new_tokens === 'number' && body.max_new_tokens > 0
      ? Math.min(body.max_new_tokens, 4096)
      : 2048

  try {
    const result = await callFlooraWorker(prompt, maxNewTokens)
    const dsl =
      (typeof result.dsl === 'string' && result.dsl) ||
      (typeof result.completion === 'string' && result.completion) ||
      (typeof result.full_text === 'string' ? result.full_text : '')
    return NextResponse.json({
      dsl,
      full_text: result.full_text ?? dsl,
    })
  } catch (err) {
    if (err instanceof FlooraConfigError) {
      return NextResponse.json({ code: err.code, message: err.message }, { status: 503 })
    }
    if (err instanceof FlooraServiceError) {
      return NextResponse.json(
        { code: err.code, message: err.message },
        { status: err.status >= 400 && err.status < 600 ? err.status : 502 },
      )
    }
    return NextResponse.json(
      { code: 'floora_error', message: 'Unexpected error calling FLOORA worker.' },
      { status: 500 },
    )
  }
}