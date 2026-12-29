import type { ReactNode } from "react";
import type { Gauge, GaugeId } from "../../../shared/hudGauges";
import { ORB_NAV_MID, ORB_R, ORB_SPAN, orbArc, pt } from "./hudOrbLayout";

const AMBER = "#ffb547";
const CX = 200;
const CY = 230;

/** @deprecated Home uses OrbNavigator; kept for tests and compact readout layout. */
export function HudCore({ gauges, core, onOpen }: { gauges: Gauge[]; core: ReactNode; onOpen: (id: GaugeId) => void }) {
  return (
    <div className="relative mx-auto aspect-[400/460] w-full max-w-[400px] select-none">
      <svg viewBox="0 0 400 460" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden>
        <circle cx={CX} cy={CY} r={ORB_R + 14} stroke="currentColor" className="text-cyan-400/25" strokeDasharray="2 7" />
        <circle cx={CX} cy={CY} r={ORB_R - 12} stroke="currentColor" className="text-cyan-400/15" />
        {gauges.map((g) => {
          const mid = ORB_NAV_MID[g.id];
          const color = g.alert ? AMBER : "currentColor";
          const start = mid - ORB_SPAN;
          const end = start + 2 * ORB_SPAN * Math.max(0.04, g.fill);
          return (
            <g key={g.id} className="text-cyan-300 hud-gauge" style={{ color: g.alert ? AMBER : undefined }}>
              <path d={orbArc(mid - ORB_SPAN, mid + ORB_SPAN)} stroke={color} strokeOpacity={0.18} strokeWidth={8} strokeLinecap="butt" />
              <path d={orbArc(start, end)} stroke={color} strokeWidth={8} strokeLinecap="butt" className="hud-gauge-fill" />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 w-[79%] -translate-x-1/2 -translate-y-1/2">{core}</div>
      {gauges.map((g) => {
        const mid = ORB_NAV_MID[g.id];
        const [x, y] = pt(mid, ORB_R + 34);
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => onOpen(g.id)}
            className="absolute min-h-[48px] min-w-[48px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/30 font-mono text-[10px] uppercase text-cyan-50"
            style={{ left: `${(x / 400) * 100}%`, top: `${(y / 460) * 100}%` }}
            aria-label={g.label}
          >
            {g.caption}
          </button>
        );
      })}
    </div>
  );
}

/** Module-open state: the core shrinks to the top with one callout to the module's readout. */
export function HudCoreCompact({ core, readout, alert }: { core: ReactNode; readout: string; alert?: boolean }) {
  const color = alert ? AMBER : "currentColor";
  return (
    <div className="relative mx-auto h-[136px] w-full max-w-[400px]">
      <div className="absolute left-1/2 top-0 w-[132px] -translate-x-1/2">{core}</div>
      <svg viewBox="0 0 400 136" className="absolute inset-0 h-full w-full text-cyan-300" fill="none" aria-hidden>
        <polyline points="248,92 282,124 396,124" stroke={color} strokeWidth={1.25} strokeOpacity={0.85} />
        <circle cx={248} cy={92} r={2.5} fill={color} />
      </svg>
      <p className={`absolute bottom-[18px] right-0 font-mono text-[11px] tracking-[0.18em] ${alert ? "text-amber-300" : "text-cyan-200"}`}>{readout}</p>
    </div>
  );
}