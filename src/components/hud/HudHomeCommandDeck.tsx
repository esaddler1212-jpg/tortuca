import { clockTime } from "../../../shared/timezone";
import { useEffect, useState, type ReactNode } from "react";
import type { HudModuleId } from "../../../shared/hudModules";
import type { LeaveByPlan } from "../../lib/leaveBy";
import { isRoomContextEnabled } from "../../lib/irisRoomContext";
import type { UserSettings } from "../../types";
import type { WoodhouseOrchestrationSnapshot } from "../../types/woodhouse";

interface Props {
  settings: UserSettings;
  leaveBy: LeaveByPlan | null;
  unread: number;
  urgent: number;
  dayPct: number;
  woodhouse: WoodhouseOrchestrationSnapshot | null;
  irisTaskMode?: string | null;
  onOpenModule?: (id: HudModuleId) => void;
  core: ReactNode;
  upNext: ReactNode;
}

const QUICK_MODULES: { id: HudModuleId; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "inbox", label: "Inbox" },
  { id: "plan", label: "Plan" },
  { id: "team", label: "Team" },
];

/** Option 3 — three-column command deck on iPad landscape (≥833px). */
export function HudHomeCommandDeck({
  settings,
  leaveBy,
  unread,
  urgent,
  dayPct,
  woodhouse,
  irisTaskMode,
  onOpenModule,
  core,
  upNext,
}: Props) {
  const [roomCtx, setRoomCtx] = useState(false);
  useEffect(() => {
    const sync = () => setRoomCtx(isRoomContextEnabled());
    sync();
    window.addEventListener("storage", sync);
    const id = window.setInterval(sync, 3000);
    return () => {
      window.removeEventListener("storage", sync);
      window.clearInterval(id);
    };
  }, []);

  const nodes = woodhouse?.nodes ?? [];
  const jarvis = nodes.find((n) => /jarvis/i.test(n.registryId) || /jarvis/i.test(n.displayName));
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: settings.timezone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).format(new Date());

  const chip =
    "min-h-[32px] rounded-full border border-[rgb(var(--accent-400)/0.28)] px-2.5 font-mono text-[10px] uppercase tracking-wider text-[rgb(var(--accent-100)/0.9)] hover:bg-[rgb(var(--accent-950)/0.4)] transition-colors";

  return (
    <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4 lg:items-start">
      <section className="hud-glass relative lg:col-span-3 p-4 space-y-3" aria-label="Status">
        <span className="hud-glass-corner left-0 top-0 border-l-2 border-t-2" aria-hidden />
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[rgb(var(--accent-400)/0.6)]">Status</p>
        <p className="font-mono text-sm text-[rgb(var(--accent-50))]">{time}</p>
        {irisTaskMode ? (
          <p className="text-xs text-emerald-200/90 font-mono">Iris · {irisTaskMode}</p>
        ) : (
          <p className="text-xs text-[rgb(var(--accent-100)/0.55)] font-mono">Iris · ready</p>
        )}
        {roomCtx ? <p className="text-[11px] text-[rgb(var(--accent-300)/0.7)] font-mono">Room context · on</p> : null}
        {leaveBy ? (
          <p className="text-xs text-[rgb(var(--accent-100)/0.85)]">
            ▲ Leave {clockTime(leaveBy.leaveBy, settings.timezone)} · {leaveBy.destination}
          </p>
        ) : null}
        {unread > 0 ? (
          <p className="text-xs text-amber-200/90">Inbox · {unread} unread</p>
        ) : null}
        {urgent > 0 ? <p className="text-xs text-amber-200/90">Today · {urgent} urgent</p> : null}
        {onOpenModule ? (
          <div className="pt-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[rgb(var(--accent-400)/0.55)] mb-1.5">Jump</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Open module">
              {QUICK_MODULES.map((m) => (
                <button key={m.id} type="button" className={chip} onClick={() => onOpenModule(m.id)}>
                  {m.label}
                  {m.id === "inbox" && unread > 0 ? ` ${unread}` : ""}
                  {m.id === "today" && urgent > 0 ? ` !${urgent}` : ""}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[rgb(var(--accent-400)/0.55)] mb-2">Crew</p>
          <ul className="space-y-1 text-xs text-[rgb(var(--accent-100)/0.9)] font-mono">
            <li>Iris · live</li>
            <li>Alfred · sidecar</li>
            <li>JARVIS-OS · {jarvis?.ok ? "online" : "off"}</li>
            <li>isair Jarvis · Mac (local)</li>
          </ul>
        </div>
      </section>

      <section className="relative lg:col-span-6 flex flex-col items-center gap-3" aria-label="Core">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[rgb(var(--accent-300)/0.7)] lg:hidden">Core</p>
        <div className="relative w-full max-w-[420px]">{core}</div>
        <div className="w-full max-w-xs space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[rgb(var(--accent-400)/0.6)] text-center">
            Day · {Math.round(dayPct * 100)}%
          </p>
          <div className="h-1 rounded-full bg-[rgb(var(--accent-950)/0.8)] overflow-hidden">
            <div
              className="h-full bg-[rgb(var(--accent-400)/0.85)] transition-all duration-700"
              style={{ width: `${Math.round(dayPct * 100)}%` }}
            />
          </div>
        </div>
      </section>

      <div className="lg:col-span-3 space-y-4">{upNext}</div>
    </div>
  );
}