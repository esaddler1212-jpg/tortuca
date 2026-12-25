'use client'

import { ExternalLink, FileJson } from 'lucide-react'
import { useMemo } from 'react'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import { buildOpenPlanHandoff, openPlanFileName } from '@/lib/to-openplan-handoff'
import type { DreamBrief } from '@/lib/types'

const DEFAULT_OPENPLAN_URL =
  process.env.NEXT_PUBLIC_OPENPLAN3D_APP_URL ?? 'https://app.openplan3d.com'

export function OpenPlanHandoffPanel({
  brief,
  sceneGraph,
}: {
  brief: DreamBrief
  sceneGraph: DreamSceneGraph
}) {
  const handoff = useMemo(() => buildOpenPlanHandoff(brief, sceneGraph), [brief, sceneGraph])
  const fileName = openPlanFileName(brief.projectName)

  function downloadHandoff() {
    const blob = new Blob([JSON.stringify(handoff, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="font-semibold text-slate-900 text-lg">openPlan3D handoff</h3>
      <p className="mt-1 max-w-2xl text-slate-600 text-sm leading-relaxed">
        Export interchange JSON (metres, handoff v1) for the MIT openPlan3D editor. Download the
        file, then import it in the live app while you stand up your fork.
      </p>
      <ul className="mt-2 text-slate-600 text-xs">
        <li>
          {handoff.walls.length} walls · {handoff.sections.length} room sections ·{' '}
          {handoff.doors.length} doors · {handoff.windows.length} windows
        </li>
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-slate-800 text-sm hover:bg-slate-100"
          onClick={downloadHandoff}
          type="button"
        >
          <FileJson className="size-4" />
          Download {fileName}
        </button>
        <a
          className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-indigo-900 text-sm hover:bg-indigo-100"
          href={DEFAULT_OPENPLAN_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          <ExternalLink className="size-4" />
          Open openPlan3D
        </a>
      </div>
      <p className="mt-3 text-slate-500 text-xs">
        In the editor: use <strong className="font-medium text-slate-700">Import JSON</strong> with
        the downloaded file. Embedded iframe mode needs a self-hosted build with{' '}
        <code className="rounded bg-slate-100 px-1">PUBLIC_EMBED_ALLOWED_ORIGINS</code>.
      </p>
    </section>
  )
}