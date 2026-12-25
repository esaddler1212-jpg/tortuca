/** Arc-length polylines + gap-safe car followers (one convoy per lane spline). */

export type XZ = { x: number; z: number };

export const TRAFFIC_CAR_LENGTH_M = 4.4;
export const TRAFFIC_SAFE_GAP_M = 7.5;

export function xzDist(a: XZ, b: XZ): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

/** Lane centerline parallel to a road center polyline (meters left + when lateral > 0). */
export function offsetPolylineCenterline(center: XZ[], lateralM: number): XZ[] {
  if (center.length === 0) return [];
  const out: XZ[] = [];
  for (let i = 0; i < center.length; i++) {
    const p0 = center[Math.max(0, i - 1)]!;
    const p1 = center[Math.min(center.length - 1, i + 1)]!;
    let tx = p1.x - p0.x;
    let tz = p1.z - p0.z;
    const len = Math.hypot(tx, tz) || 1;
    tx /= len;
    tz /= len;
    const nx = -tz;
    const nz = tx;
    const c = center[i]!;
    out.push({ x: c.x + nx * lateralM, z: c.z + nz * lateralM });
  }
  return out;
}

export type PathSample = { x: number; z: number; yawDeg: number };

export class ArcLengthPath {
  readonly points: XZ[];
  readonly cumulative: number[];
  readonly totalLength: number;

  constructor(waypoints: XZ[], minSegM = 0.4) {
    const pts: XZ[] = [];
    for (const p of waypoints) {
      const last = pts[pts.length - 1];
      if (!last || xzDist(last, p) >= minSegM) pts.push(p);
    }
    this.points = pts;
    this.cumulative = [0];
    let sum = 0;
    for (let i = 1; i < pts.length; i++) {
      sum += xzDist(pts[i - 1]!, pts[i]!);
      this.cumulative.push(sum);
    }
    this.totalLength = sum;
  }

  sample(s: number, loop: boolean): PathSample {
    if (this.points.length === 0) return { x: 0, z: 0, yawDeg: 0 };
    if (this.points.length === 1) {
      const p = this.points[0]!;
      return { x: p.x, z: p.z, yawDeg: 0 };
    }
    if (this.totalLength < 1e-4) {
      const p = this.points[0]!;
      return { x: p.x, z: p.z, yawDeg: 0 };
    }

    let u = s;
    if (loop) {
      u = ((s % this.totalLength) + this.totalLength) % this.totalLength;
    } else {
      u = Math.max(0, Math.min(this.totalLength - 1e-5, s));
    }

    let seg = 0;
    while (seg < this.cumulative.length - 2 && this.cumulative[seg + 1]! < u) seg++;
    const a = this.points[seg]!;
    const b = this.points[seg + 1]!;
    const segLen = this.cumulative[seg + 1]! - this.cumulative[seg]!;
    const t = segLen > 1e-6 ? (u - this.cumulative[seg]!) / segLen : 0;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const yawDeg = (Math.atan2(dx, dz) * 180) / Math.PI;
    return { x, z, yawDeg };
  }
}

export type LaneFollower = {
  s: number;
  speed: number;
  desiredSpeed: number;
  lengthM: number;
};

function minSeparationM(a: LaneFollower, b: LaneFollower, minGapM: number): number {
  return a.lengthM * 0.5 + b.lengthM * 0.5 + minGapM;
}

/** Advance followers; never reduces gap below safe separation on the same spline. */
export function advanceSplineLaneFollowers(
  followers: LaneFollower[],
  path: ArcLengthPath,
  dt: number,
  opts: {
    loop: boolean;
    minGapM?: number;
  }
): void {
  if (followers.length === 0 || path.totalLength < 1e-3) return;
  const minGapM = opts.minGapM ?? TRAFFIC_SAFE_GAP_M;

  for (const f of followers) {
    f.speed = Math.min(f.desiredSpeed, f.speed + 5 * dt);
    f.s += f.speed * dt;
    if (opts.loop) {
      while (f.s >= path.totalLength) f.s -= path.totalLength;
      while (f.s < 0) f.s += path.totalLength;
    }
  }

  if (!opts.loop) {
    for (const f of followers) {
      if (f.s > path.totalLength) {
        f.s = 0;
        f.speed = Math.min(f.speed, f.desiredSpeed * 0.65);
      }
    }
  }

  if (followers.length < 2) return;

  const sorted = [...followers].sort((a, b) => a.s - b.s);
  const n = sorted.length;

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < n; i++) {
      const car = sorted[i]!;
      const lead = i < n - 1 ? sorted[i + 1]! : opts.loop ? sorted[0]! : null;
      if (!lead) continue;

      let gap = lead.s - car.s;
      if (opts.loop && gap <= 0) gap += path.totalLength;

      const need = minSeparationM(car, lead, minGapM);
      if (gap < need) {
        car.speed = Math.min(car.speed, lead.speed);
        car.s = lead.s - need;
        if (opts.loop) {
          while (car.s < 0) car.s += path.totalLength;
          while (car.s >= path.totalLength) car.s -= path.totalLength;
        } else {
          car.s = Math.max(0, car.s);
        }
      }
    }
  }

  for (let i = 0; i < n; i++) {
    const car = sorted[i]!;
    const lead = i < n - 1 ? sorted[i + 1]! : opts.loop ? sorted[0]! : null;
    if (!lead) continue;
    let gap = lead.s - car.s;
    if (opts.loop && gap <= 0) gap += path.totalLength;
    const need = minSeparationM(car, lead, minGapM);
    if (gap < need + 0.01) {
      car.speed = Math.min(car.speed, lead.speed);
      car.s = lead.s - need;
      if (opts.loop) {
        while (car.s < 0) car.s += path.totalLength;
      }
    }
  }
}

export function initialLaneSpacing(
  pathLen: number,
  count: number,
  minGapM: number,
  carLengthM: number,
  loop: boolean
): number[] {
  if (count <= 0) return [];
  const pitch = carLengthM + minGapM;
  const usable = loop ? pathLen : pathLen * 0.92;
  const step = Math.max(pitch, usable / count);
  const out: number[] = [];
  for (let i = 0; i < count; i++) out.push(i * step);
  return out;
}