/** Helpers for openPlan3D handoff v1 wall transforms (metres, column-major 4×4). */

export function roundMetres(value: number): number {
  return Math.round(value * 1e8) / 1e8
}

export function wallSegmentHandoff(input: {
  id: string
  start: [number, number]
  end: [number, number]
  height: number
  thickness: number
  story?: number
}): Record<string, unknown> | null {
  const dx = input.end[0] - input.start[0]
  const dz = input.end[1] - input.start[1]
  const len = Math.hypot(dx, dz)
  if (len < 0.01) return null

  const ux = dx / len
  const uz = dz / len
  const mx = (input.start[0] + input.end[0]) / 2
  const mz = (input.start[1] + input.end[1]) / 2
  const y = input.height / 2

  const transform = [
    ux,
    0,
    -uz,
    0,
    0,
    1,
    0,
    0,
    uz,
    0,
    ux,
    0,
    roundMetres(mx),
    roundMetres(y),
    roundMetres(mz),
    1,
  ]

  return {
    identifier: input.id,
    dimensions: [roundMetres(len), roundMetres(input.height), roundMetres(input.thickness)],
    transform,
    category: { wall: {} },
    story: input.story ?? 0,
  }
}

export function polygonCentroid(points: [number, number][]): [number, number, number] {
  let x = 0
  let z = 0
  for (const [px, pz] of points) {
    x += px
    z += pz
  }
  const n = points.length || 1
  return [roundMetres(x / n), 0, roundMetres(z / n)]
}