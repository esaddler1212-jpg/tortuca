export class FlooraConfigError extends Error {
  readonly code = 'not_configured'
}

export class FlooraServiceError extends Error {
  readonly code: string
  readonly status: number
  constructor(message: string, code = 'floora_error', status = 502) {
    super(message)
    this.code = code
    this.status = status
  }
}

export function isFlooraConfigured(): boolean {
  return Boolean(process.env.FLOORA_INFERENCE_URL?.trim())
}

type GenerateBody = { prompt: string; max_new_tokens?: number }

type WorkerResponse = {
  full_text?: string
  dsl?: string
  completion?: string
  error?: string
}

export async function callFlooraWorker(prompt: string, maxNewTokens = 2048): Promise<WorkerResponse> {
  const base = process.env.FLOORA_INFERENCE_URL?.trim()
  if (!base) {
    throw new FlooraConfigError('FLOORA_INFERENCE_URL is not set on the server.')
  }
  const url = base.endsWith('/') ? `${base}v1/generate` : `${base}/v1/generate`
  const secret = process.env.FLOORA_INFERENCE_SECRET?.trim()

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
    },
    body: JSON.stringify({
      prompt,
      max_new_tokens: maxNewTokens,
    } satisfies GenerateBody),
  })

  const text = await res.text()
  let data: WorkerResponse = {}
  try {
    data = JSON.parse(text) as WorkerResponse
  } catch {
    data = { error: text.slice(0, 500) }
  }

  if (!res.ok) {
    throw new FlooraServiceError(
      data.error ?? `FLOORA worker returned ${res.status}`,
      res.status === 429 ? 'rate_limited' : 'floora_error',
      res.status,
    )
  }

  return data
}