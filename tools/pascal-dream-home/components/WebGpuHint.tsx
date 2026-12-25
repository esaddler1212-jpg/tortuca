'use client'

import { useEffect, useState } from 'react'

export function WebGpuHint() {
  const [status, setStatus] = useState<'checking' | 'ok' | 'limited' | 'unsupported'>('checking')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!navigator.gpu) {
        if (!cancelled) setStatus('unsupported')
        return
      }
      try {
        const adapter = await navigator.gpu.requestAdapter()
        if (!adapter) {
          if (!cancelled) setStatus('unsupported')
          return
        }
        const info = adapter.info
        const software =
          info?.description?.toLowerCase().includes('swiftshader') ||
          info?.device?.toLowerCase().includes('swiftshader')
        if (!cancelled) setStatus(software ? 'limited' : 'ok')
      } catch {
        if (!cancelled) setStatus('unsupported')
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (status === 'checking' || status === 'ok') return null

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-950 text-sm leading-relaxed">
      {status === 'limited' ? (
        <>
          <strong className="font-medium">3D preview needs a GPU.</strong> This browser is using a
          software renderer; the Pascal viewer may show a blank canvas here. Your exported JSON is
          still valid — open it in Pascal on a machine with WebGPU support.
        </>
      ) : (
        <>
          <strong className="font-medium">WebGPU unavailable.</strong> Use Chrome, Edge, or Safari
          on a device with GPU acceleration, or export the JSON and open it in{' '}
          <code className="rounded bg-white px-1 text-xs">npx @pascal-app/cli editor</code>.
        </>
      )}
    </div>
  )
}
