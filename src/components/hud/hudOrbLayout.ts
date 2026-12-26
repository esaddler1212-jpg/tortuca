import type { GaugeId } from "../../../shared/hudGauges";

export const ORB_CX = 200;
export const ORB_CY = 230;
export const ORB_R = 170;
export const ORB_SPAN = 34;

/** SVG angle (y-down) → button sits on the outer ring. */
export const ORB_NAV_MID: Record<GaugeId, number> = {
  today: 225,
  inbox: 315,
  vitals: 135,
  plan: 45,
};

export const ORB_MORE_MID = 90;

export const pt = (deg: number, r = ORB_R): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [ORB_CX + r * Math.cos(a), ORB_CY + r * Math.sin(a)];
};

export function orbArc(from: number, to: number, r = ORB_R): string {
  const [x1, y1] = pt(from, r);
  const [x2, y2] = pt(to, r);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}