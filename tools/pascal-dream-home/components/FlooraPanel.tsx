'use client'

import { Loader2, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import type { DreamBrief } from '@/lib/types'

type Availability = {
  configured: boolean
  hint: string
  modelHint: string
}

type Phase = 'idle' | 'loading' | 'done' | 'failed'

export function FlooraPanel({
  brief,
}: {
  brief: DreamBrief
  sceneGraph: DreamSceneGraph
}) {
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [dsl, setDsl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void fetch('/api/floora/availability')
      .then((r) => r.json())
      .then((data: Availability) => setAvailability(data))
      .catch(() =>
        setAvailability({
          configured: false,
          hint: 'Could not reach FLOORA availability endpoint.',
          modelHint: 'floora-0.6b',
        }),
      )
  }, [])

  async function generate() {
    setPhase('loading')
    setError(null)
    setDsl(null)
    try {
      const res = await fetch('/api/floora/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      })
      const data = (await res.json()) as Record<string, unknown>
      if (!res.ok) {
        setPhase('failed')
        setError(String(data.message ?? 'Generate failed'))
        return
      }
      const text = typeof data.dsl === 'string' ? data.dsl : String(data.full_text ?? '')
      setDsl(text)
      setPhase('done')
    } catch {
      setPhase('failed')
      setError('Network error while calling FLOORA.')
    }
  }

  return (
    <section className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-semibold text-slate-900 text-lg">FLOORA layout (free, self-host)</h3>
          <p className="max-w-2xl text-slate-600 text-sm leading-relaxed">
            Generate an architectural DSL floor plan with{' '}
            <span className="font-medium text-slate-800">{availability?.modelHint ?? 'FLOORA 0.6B'}</span>.
            Runs on your inference worker — no Pascal credits.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-medium text-sm text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={phase === 'loading' || availability?.configured === false}
          onClick={() => void generate()}
          type="button"
        >
          {phase === 'loading' ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          Generate layout
        </button>
      </div>

      {availability && !availability.configured && (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900 text-sm">
          {availability.hint}
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-800 text-sm">
          {error}
        </p>
      )}

      {dsl && phase === 'done' && (
        <div className="mt-4 space-y-2">
          <p className="font-medium text-slate-800 text-sm">FLOORA DSL output</p>
          <p className="text-slate-600 text-xs">
            Applying DSL back into the wizard massing is coming next; copy this into your FLOORA
            tooling or use it to guide edits in openPlan3D.
          </p>
          <textarea
            className="h-48 w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed"
            readOnly
            value={dsl}
          />
        </div>
      )}
    </section>
  )
}