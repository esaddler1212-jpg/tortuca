import { NextResponse } from 'next/server'
import { isFlooraConfigured } from '@/lib/floora-client'

export const runtime = 'nodejs'

const DOCS_SELF_HOST = 'docker/floora/README.md'

export async function GET() {
  const configured = isFlooraConfigured()
  return NextResponse.json({
    configured,
    modelHint: 'floora-0.6b (Apache-2.0, self-host)',
    docsPath: DOCS_SELF_HOST,
    envVars: ['FLOORA_INFERENCE_URL', 'FLOORA_INFERENCE_SECRET (optional)'],
    hint: configured
      ? 'FLOORA worker URL is set. You can generate a layout from the preview step.'
      : 'Point FLOORA_INFERENCE_URL at your self-hosted inference worker (see docker/floora/README.md).',
  })
}