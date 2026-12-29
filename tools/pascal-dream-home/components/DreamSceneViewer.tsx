'use client'

import { type AnyNode, type AnyNodeId, acquireSceneReadOnlyLease, useScene } from '@pascal-app/core'
import { useViewer, Viewer } from '@pascal-app/viewer'
import { CameraControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Box3, type Object3D, type Vector3 } from 'three'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import { FitSceneButton, LevelSelector, PreviewToolbar } from './PreviewToolbar'

type CameraControlsImpl = {
  fitToBox: (target: Object3D, enableTransition: boolean, options?: object) => Promise<unknown>
  getTarget: (out: Vector3) => Vector3
  moveTo: (x: number, y: number, z: number, enableTransition?: boolean) => Promise<unknown>
}

function AutoFit({ trigger }: { trigger: number }) {
  const sceneRoot = useThree((s) => s.scene)
  const controls = useThree((s) => s.controls) as CameraControlsImpl | null
  const lastFitRef = useRef(-1)

  useEffect(() => {
    if (!controls || trigger === lastFitRef.current) return
    let cancelled = false
    let id1 = 0
    const id0 = requestAnimationFrame(() => {
      if (cancelled) return
      id1 = requestAnimationFrame(() => {
        if (cancelled) return
        const box = new Box3().setFromObject(sceneRoot)
        if (!box.isEmpty()) {
          controls.fitToBox(sceneRoot, true, {
            paddingTop: 1,
            paddingBottom: 1,
            paddingLeft: 1,
            paddingRight: 1,
          })
          lastFitRef.current = trigger
        }
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(id0)
      cancelAnimationFrame(id1)
    }
  }, [trigger, sceneRoot, controls])

  return null
}

export default function DreamSceneViewer({ sceneGraph }: { sceneGraph: DreamSceneGraph }) {
  const setScene = useScene((s) => s.setScene)
  const setSelection = useViewer((s) => s.setSelection)
  const [fitTrigger, setFitTrigger] = useState(0)
  const releaseLeaseRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    releaseLeaseRef.current?.()
    releaseLeaseRef.current = acquireSceneReadOnlyLease()
    return () => {
      releaseLeaseRef.current?.()
      releaseLeaseRef.current = null
    }
  }, [])

  useEffect(() => {
    setScene(sceneGraph.nodes as Record<AnyNodeId, AnyNode>, sceneGraph.rootNodeIds)
    const allNodes = Object.values(sceneGraph.nodes) as AnyNode[]
    const firstBuilding = allNodes.find((n) => n.type === 'building')
    const firstLevel = allNodes.find((n) => n.type === 'level')
    setSelection({
      buildingId: (firstBuilding?.id ?? null) as never,
      levelId: (firstLevel?.id ?? null) as never,
      zoneId: null,
      selectedIds: [],
    })
    setFitTrigger((n) => n + 1)
  }, [sceneGraph, setScene, setSelection])

  const onFit = useCallback(() => {
    setFitTrigger((n) => n + 1)
  }, [])

  return (
    <div className="relative h-[min(70vh,640px)] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-inner">
      <div className="pointer-events-none absolute top-2 left-1/2 z-10 -translate-x-1/2">
        <div className="pointer-events-auto">
          <PreviewToolbar />
        </div>
      </div>
      <div className="pointer-events-none absolute top-2 right-2 z-10">
        <div className="pointer-events-auto">
          <FitSceneButton onFit={onFit} />
        </div>
      </div>
      <div className="pointer-events-none absolute top-1/2 left-2 z-10 -translate-y-1/2">
        <div className="pointer-events-auto">
          <LevelSelector />
        </div>
      </div>
      <Viewer>
        <CameraControls makeDefault />
        <AutoFit trigger={fitTrigger} />
      </Viewer>
    </div>
  )
}
