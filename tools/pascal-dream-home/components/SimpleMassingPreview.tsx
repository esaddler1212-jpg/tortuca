'use client'

import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { DreamSceneGraph } from '@/lib/generate-dream-scene'
import {
  extractMassingGeometry,
  type MassingWall,
  type MassingZone,
} from '@/lib/extract-massing-geometry'

function WallMesh({ wall }: { wall: MassingWall }) {
  const { position, rotation, length } = useMemo(() => {
    const [x0, z0] = wall.start
    const [x1, z1] = wall.end
    const dx = x1 - x0
    const dz = z1 - z0
    const len = Math.hypot(dx, dz) || 0.01
    return {
      length: len,
      position: [(x0 + x1) / 2, wall.height / 2, (z0 + z1) / 2] as [number, number, number],
      rotation: Math.atan2(dx, dz),
    }
  }, [wall])

  return (
    <mesh position={position} rotation={[0, rotation, 0]} castShadow receiveShadow>
      <boxGeometry args={[wall.thickness, wall.height, length]} />
      <meshStandardMaterial color="#cbd5e1" />
    </mesh>
  )
}

function ZoneFloor({ zone }: { zone: MassingZone }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    zone.polygon.forEach(([x, z], i) => {
      if (i === 0) shape.moveTo(x, z)
      else shape.lineTo(x, z)
    })
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [zone.polygon])

  return (
    <mesh geometry={geometry} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#a5b4fc" opacity={0.35} transparent side={THREE.DoubleSide} />
    </mesh>
  )
}

export function SimpleMassingPreview({ sceneGraph }: { sceneGraph: DreamSceneGraph }) {
  const { walls, zones } = useMemo(() => extractMassingGeometry(sceneGraph), [sceneGraph])

  return (
    <div className="relative h-[min(70vh,640px)] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-inner">
      <p className="absolute top-2 left-3 z-10 rounded-md bg-white/90 px-2 py-1 text-slate-600 text-xs shadow-sm">
        WebGL massing (free preview) — walls & room zones from your brief
      </p>
      <Canvas
        camera={{ position: [18, 14, 18], fov: 45, near: 0.1, far: 500 }}
        shadows
      >
        <color attach="background" args={['#f1f5f9']} />
        <ambientLight intensity={0.55} />
        <directionalLight castShadow intensity={0.9} position={[12, 20, 8]} />
        <gridHelper args={[80, 40, '#94a3b8', '#e2e8f0']} position={[0, 0, 0]} />
        {walls.map((wall) => (
          <WallMesh key={wall.id} wall={wall} />
        ))}
        {zones.map((zone) => (
          <ZoneFloor key={zone.id} zone={zone} />
        ))}
        <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} />
      </Canvas>
    </div>
  )
}