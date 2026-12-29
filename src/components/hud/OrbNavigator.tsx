import type { CSSProperties, ReactNode } from "react";
import { Activity, CalendarDays, ClipboardList, Mail, type LucideIcon } from "lucide-react";
import { HUD_MODULES, HUD_MORE, HUD_TABS, moduleLabel, type HudModuleId } from "../../../shared/hudModules";
import type { Gauge, GaugeId } from "../../../shared/hudGauges";
import type { TabBadge } from "./HudNav";
import { ORB_CX, ORB_CY, ORB_MORE_MID, ORB_NAV_MID, ORB_R, ORB_SPAN, orbArc, pt } from "./hudOrbLayout";

const AMBER = "#ffb547";

const GAUGE_ICON: Record<GaugeId, LucideIcon> = {
  today: CalendarDays,
  inbox: Mail,
  vitals: Activity,
  plan: ClipboardList,
};
const VIEW_W = 400;
const VIEW_H = 460;

type Props = {
  orb: ReactNode;
  gauges: Gauge[];
  active: HudModuleId | null;
  moreOpen: boolean;
  badges: Partial<Record<HudModuleId, TabBadge>>;
  onSelect: (id: HudModuleId) => void;
  onMore: () => void;
  /** Home: full-size orb + ring nav. Compact: slim strip when a module is expanded. */
  variant?: "home" | "compact";
  /** Brief ready: upper-left Today chip starts Iris instead of opening Today. */
  onIrisTap?: () => void;
  irisPendingStart?: boolean;
  irisActive?: boolean;
};

/** Ring position, plus a pop-in delay that runs clockwise from the upper left. */
function navStyle(mid: number, name: string): CSSProperties {
  const [x, y] = pt(mid, ORB_R + 34);
  return {
    left: `${(x / VIEW_W) * 100}%`,
    top: `${(y / VIEW_H) * 100}%`,
    "--pop-delay": `${0.3 + (((mid - ORB_NAV_MID.today + 360) % 360) / 360) * 0.6}s`,
    "--vt-name": `orb-${name}`,
  } as CSSProperties;
}

/** Speech orb centered with module shortcuts on a ring; tap a satellite to expand that module. */
export function OrbNavigator({
  orb,
  gauges,
  active,
  moreOpen,
  badges,
  onSelect,
  onMore,
  variant = "home",
  onIrisTap,
  irisPendingStart = false,
  irisActive = false,
}: Props) {
  const compact = variant === "compact";
  const moreActive = moreOpen || (active !== null && !HUD_TABS.includes(active as (typeof HUD_TABS)[number]));
  const moreAlert = HUD_MORE.some((id) => badges[id]?.alert);

  const gaugeById = new Map(gauges.map((g) => [g.id, g]));

  const chipClass = (on: boolean, alert?: boolean) =>
    `orb-chip absolute flex min-h-[44px] min-w-[44px] max-w-[38%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border px-2 py-1 font-mono uppercase tracking-[0.1em] shadow-[0_0_18px_rgb(var(--accent-500)/0.12)] transition-all duration-200 ${
      compact ? "text-[10px] scale-90" : "text-[10px]"
    } ${
      on
        ? alert
          ? "border-amber-300 bg-amber-950/50 text-amber-100 scale-105 z-10"
          : "border-[rgb(var(--accent-300))] bg-[rgb(var(--accent-950)/0.55)] text-[rgb(var(--accent-50))] scale-105 z-10"
        : alert
          ? "border-amber-400/55 bg-black/60 text-amber-200 hover:border-amber-300/80"
          : "border-[rgb(var(--accent-400)/0.3)] bg-black/55 text-[rgb(var(--accent-100)/0.9)] hover:border-[rgb(var(--accent-300)/0.55)] hover:bg-[rgb(var(--accent-950)/0.35)]"
    }`;

  return (
    <div
      className={`relative mx-auto w-full select-none ${compact ? "max-w-[400px] aspect-[400/200]" : "max-w-[400px] aspect-[400/460]"}`}
      data-orb-nav={variant}
      aria-label="Iris orb and modules"
    >
      <svg
        viewBox={compact ? `0 ${ORB_CY - ORB_R - 14} ${VIEW_W} ${(ORB_R + 14) * 2}` : `0 0 ${VIEW_W} ${VIEW_H}`}
        className="orb-ring absolute inset-0 h-full w-full overflow-visible text-[rgb(var(--accent-300))]"
        fill="none"
        aria-hidden
      >
        <circle cx={ORB_CX} cy={ORB_CY} r={ORB_R + 14} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="2 7" />
        <circle cx={ORB_CX} cy={ORB_CY} r={ORB_R - 12} stroke="currentColor" strokeOpacity={0.15} />
        {gauges.map((g) => {
          const mid = ORB_NAV_MID[g.id];
          const color = g.alert ? AMBER : "currentColor";
          const start = mid - ORB_SPAN;
          const end = start + 2 * ORB_SPAN * Math.max(0.04, g.fill);
          const [ax, ay] = pt(mid, ORB_R + 10);
          return (
            <g key={g.id} className="hud-gauge" style={{ color: g.alert ? AMBER : undefined }}>
              <path d={orbArc(mid - ORB_SPAN, mid + ORB_SPAN)} stroke={color} strokeOpacity={0.18} strokeWidth={compact ? 6 : 8} strokeLinecap="butt" />
              <path d={orbArc(start, end)} stroke={color} strokeWidth={compact ? 6 : 8} strokeLinecap="butt" className="hud-gauge-fill" />
              {!compact ? (
                <>
                  <line x1={ax} y1={ay} x2={pt(mid, ORB_R + 26)[0]} y2={pt(mid, ORB_R + 26)[1]} stroke={color} strokeOpacity={0.35} strokeWidth={1} />
                  <circle cx={ax} cy={ay} r={2.5} fill={color} />
                </>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div
        className={`orb-slot absolute left-1/2 -translate-x-1/2 ${compact ? "top-[22%] w-[28%]" : "top-1/2 w-[79%] -translate-y-1/2"}`}
      >
        {orb}
      </div>

      {HUD_TABS.map((id) => {
        const tabId = id as GaugeId;
        const g = gaugeById.get(tabId);
        const mid = ORB_NAV_MID[tabId];
        const on = active === id && !moreOpen;
        const b = badges[id];
        const def = HUD_MODULES.find((m) => m.id === id);
        const short = def?.short ?? moduleLabel(id);
        const todayStart = id === "today" && irisPendingStart && !irisActive && onIrisTap;
        const Icon = GAUGE_ICON[tabId];
        return (
          <button
            key={id}
            type="button"
            className={`${chipClass(on, b?.alert)} ${todayStart ? "ring-2 ring-amber-400/70 !border-amber-300/60" : ""}`}
            style={navStyle(mid, id)}
            aria-current={on ? "page" : undefined}
            aria-label={
              todayStart
                ? "Tap to start: Iris has your brief ready"
                : `${moduleLabel(id)}${b?.count ? `, ${b.count}` : ""}${b?.alert ? ", needs attention" : ""}`
            }
            onClick={() => (todayStart ? onIrisTap() : onSelect(id))}
          >
            <span className="flex max-w-full items-center justify-center gap-0.5 leading-tight">
              <Icon className={`${compact ? "h-2.5 w-2.5" : "h-3 w-3"} shrink-0 opacity-85`} aria-hidden />
              <span className="truncate">{todayStart ? "Start" : short}</span>
            </span>
            {g ? (
              <span
                className={`mt-0.5 max-w-full truncate text-[9px] tracking-wider ${g.alert ? "text-amber-200/90" : "text-[rgb(var(--accent-300)/0.75)]"}`}
              >
                {g.satellite}
              </span>
            ) : null}
            {b?.count ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-amber-400/90 px-1 text-[9px] text-black">
                {b.count > 99 ? "99+" : b.count}
              </span>
            ) : null}
          </button>
        );
      })}

      <button
        type="button"
        className={chipClass(moreActive, moreAlert)}
        style={navStyle(ORB_MORE_MID, "more")}
        aria-expanded={moreOpen}
        aria-label="More modules"
        onClick={onMore}
      >
        <span>More</span>
      </button>
    </div>
  );
}