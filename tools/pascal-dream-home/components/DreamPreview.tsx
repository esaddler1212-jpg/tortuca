'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import { SimpleMassingPreview } from './SimpleMassingPreview'
import { WebGpuHint } from './WebGpuHint'

const DreamSceneViewer = dynamic(() => import('./DreamSceneViewer'), { ssr: false })

type PreviewMode = 'webgl' | 'pascal'

export function DreamPreview({ sceneGraph }: { sceneGraph: DreamSceneGraph }) {
  const [mode, setMode] = useState<PreviewMode>('webgl')

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-slate-600 text-sm">3D preview:</span>
        <button
          className={tabClass(mode === 'webgl')}
          onClick={() => setMode('webgl')}
          type="button"
        >
          WebGL massing (free)
        </button>
        <button
          className={tabClass(mode === 'pascal')}
          onClick={() => setMode('pascal')}
          type="button"
        >
          Pascal BIM (WebGPU)
        </button>
      </div>
      {mode === 'pascal' && <WebGpuHint />}
      {mode === 'webgl' ? (
        <SimpleMassingPreview sceneGraph={sceneGraph} />
      ) : (
        <DreamSceneViewer sceneGraph={sceneGraph} />
      )}
    </div>
  )
}

function tabClass(active: boolean): string {
  return [
    'rounded-full border px-3 py-1.5 text-sm transition',
    active
      ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-800'
      : 'border-slate-200 text-slate-600 hover:border-slate-300',
  ].join(' ')
}