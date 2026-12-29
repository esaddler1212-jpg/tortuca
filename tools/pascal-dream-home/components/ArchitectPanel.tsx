'use client'

import { ExternalLink, Loader2, Sparkles, Wand2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import { formatArchitectBrief } from '@/lib/format-architect-brief'
import type { DreamBrief } from '@/lib/types'

type Availability = {
  configured: boolean
  docsUrl: string
  settingsUrl: string
  hint: string
}

type Phase = 'idle' | 'starting' | 'polling' | 'done' | 'failed' | 'cancelled'

const POLL_MS = 3500

export function ArchitectPanel({
  brief,
  sceneGraph,
}: {
  brief: DreamBrief
  sceneGraph: DreamSceneGraph
}) {
  const [availability, setAvailability] = useState<Availability | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [turnId, setTurnId] = useState<string | null>(null)
  const [editorUrl, setEditorUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const [effort, setEffort] = useState<'medium' | 'high'>('medium')
  const [seedFromWizard, setSeedFromWizard] = useState(true)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    void fetch('/api/architect/availability')
      .then((r) => r.json())
      .then((data: Availability) => setAvailability(data))
      .catch(() =>
        setAvailability({
          configured: false,
          docsUrl: 'https://editor.pascal.app/docs/developers/mcp',
          settingsUrl: 'https://editor.pascal.app/settings/developer',
          hint: 'Could not reach availability endpoint.',
        }),
      )
  }, [])

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  useEffect(() => () => stopPolling(), [stopPolling])

  const pollTurn = useCallback(
    (id: string) => {
      stopPolling()
      setPhase('polling')

      const tick = async () => {
        try {
          const res = await fetch(`/api/architect/turn?id=${encodeURIComponent(id)}`)
          const data = (await res.json()) as Record<string, unknown>
          if (!res.ok) {
            stopPolling()
            setPhase('failed')
            setError(String(data.message ?? 'Poll failed'))
            setErrorCode(typeof data.code === 'string' ? data.code : null)
            return
          }
          const status = String(data.status ?? '')
          const url =
            typeof data.editorUrl === 'string'
              ? data.editorUrl
              : typeof data.editor_url === 'string'
                ? data.editor_url
                : null
          if (url) setEditorUrl(url)
          if (status === 'done') {
            stopPolling()
            setPhase('done')
          } else if (status === 'failed') {
            stopPolling()
            setPhase('failed')
            setError(String(data.error ?? data.message ?? 'Architect turn failed'))
          } else if (status === 'cancelled') {
            stopPolling()
            setPhase('cancelled')
          }
        } catch {
          stopPolling()
          setPhase('failed')
          setError('Lost connection while waiting for Architect.')
        }
      }

      void tick()
      pollRef.current = setInterval(() => void tick(), POLL_MS)
    },
    [stopPolling],
  )

  async function runArchitect() {
    setError(null)
    setErrorCode(null)
    setEditorUrl(null)
    setPhase('starting')
    try {
      const res = await fetch('/api/architect/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brief,
          sceneGraph: { nodes: sceneGraph.nodes, rootNodeIds: sceneGraph.rootNodeIds },
          effort,
          seedFromWizard,
          maxCredits: 40,
        }),
      })
      const data = (await res.json()) as Record<string, unknown>
      if (!res.ok) {
        setPhase('failed')
        setError(String(data.message ?? 'Could not start Architect'))
        setErrorCode(typeof data.code === 'string' ? data.code : null)
        return
      }
      const id = String(data.turnId ?? '')
      const url = typeof data.editorUrl === 'string' ? data.editorUrl : null
      if (url) setEditorUrl(url)
      setTurnId(id)
      if (!id) {
        setPhase('failed')
        setError('No turn id returned')
        return
      }
      pollTurn(id)
    } catch {
      setPhase('failed')
      setError('Request failed')
    }
  }

  async function cancelTurn() {
    if (!turnId) return
    stopPolling()
    try {
      await fetch('/api/architect/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: turnId }),
      })
    } catch {
      // still mark cancelled locally
    }
    setPhase('cancelled')
  }

  const copyPrompt = formatArchitectBrief(brief, { seedFromWizard })

  const busy = phase === 'starting' || phase === 'polling'

  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50/80 to-white px-5 py-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-indigo-950 text-base">
            <Wand2 className="size-4 text-indigo-600" />
            Pascal Architect
          </h3>
          <p className="mt-1 max-w-xl text-indigo-900/80 text-sm leading-relaxed">
            Optional <strong>paid</strong> Pascal Architect handoff
            {seedFromWizard ? ' (wizard massing as seed)' : ''}. For a no-cost stack, use procedural
            layout + the WebGL preview tab — see <code className="rounded bg-white/80 px-1 text-xs">docs/OSS_FREE_STACK.md</code>{' '}
            (FLOORA / openPlan3D).
            Opens an editable project on{' '}
            <a className="underline hover:text-indigo-700" href="https://editor.pascal.app">
              editor.pascal.app
            </a>
            .
          </p>
        </div>
        {availability && (
          <span
            className={[
              'rounded-full px-2.5 py-0.5 font-medium text-xs',
              availability.configured
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-900',
            ].join(' ')}
          >
            {availability.configured ? 'API key on server' : 'Setup required'}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            checked={seedFromWizard}
            className="size-4 rounded border-slate-300"
            disabled={busy}
            onChange={(e) => setSeedFromWizard(e.target.checked)}
            type="checkbox"
          />
          Seed hosted project from wizard JSON
        </label>
        <label className="flex items-center gap-2">
          <span className="text-slate-600">Effort</span>
          <select
            className="rounded-lg border border-slate-200 bg-white px-2 py-1"
            disabled={busy}
            onChange={(e) => setEffort(e.target.value as 'medium' | 'high')}
            value={effort}
          >
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 font-medium text-sm text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          disabled={busy || availability?.configured === false}
          onClick={() => void runArchitect()}
          title={
            availability?.configured === false
              ? 'Add PASCAL_API_KEY to tools/pascal-dream-home/.env.local and restart the dev server'
              : undefined
          }
          type="button"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {busy ? 'Architect running…' : 'Run Architect'}
        </button>
        {busy && turnId && (
          <button
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 text-sm hover:bg-slate-50"
            onClick={() => void cancelTurn()}
            type="button"
          >
            <X className="size-4" />
            Cancel
          </button>
        )}
        {editorUrl && (
          <a
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 font-medium text-indigo-800 text-sm hover:bg-indigo-50"
            href={editorUrl}
            rel="noreferrer"
            target="_blank"
          >
            Open in Pascal
            <ExternalLink className="size-3.5" />
          </a>
        )}
      </div>

      {phase === 'done' && (
        <p className="mt-3 text-emerald-800 text-sm">
          Architect finished. Use the editor link to continue refining walls, materials, and furniture.
        </p>
      )}

      {phase === 'cancelled' && (
        <p className="mt-3 text-slate-600 text-sm">Turn cancelled. You can start again when ready.</p>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900 text-sm">
          {errorCode === 'billing' || errorCode === 'out_of_credits' ? (
            <>
              {error}{' '}
              <a className="font-medium underline" href="https://editor.pascal.app/settings/billing">
                Billing & credits
              </a>
            </>
          ) : (
            error
          )}
        </div>
      )}

      {availability && !availability.configured && (
        <div className="mt-4 space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-amber-950 text-sm">
          <p className="font-medium">Server key (one-click from this wizard)</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Create an API key in{' '}
              <a className="underline" href={availability.settingsUrl}>
                Pascal developer settings
              </a>{' '}
              (scope with Architect).
            </li>
            <li>
              Add <code className="rounded bg-white px-1 text-xs">PASCAL_API_KEY=sk_live_…</code> to{' '}
              <code className="rounded bg-white px-1 text-xs">tools/pascal-dream-home/.env.local</code>{' '}
              and restart the dev server.
            </li>
          </ol>
          <p className="pt-1 font-medium">Or use Cursor + hosted MCP</p>
          <p className="text-amber-900/90">
            Connect{' '}
            <a className="underline" href={availability.docsUrl}>
              Pascal hosted MCP
            </a>{' '}
            and paste this brief:
          </p>
          <textarea
            className="h-28 w-full rounded-lg border border-amber-200 bg-white px-2 py-1.5 font-mono text-xs"
            readOnly
            value={copyPrompt}
          />
        </div>
      )}
    </div>
  )
}