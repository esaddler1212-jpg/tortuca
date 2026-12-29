import { useEffect, useState } from "react";
import { clockTime } from "../../../shared/timezone";
import type { LeaveByPlan } from "../../lib/leaveBy";
import { isRoomContextEnabled } from "../../lib/irisRoomContext";
import type { UserSettings } from "../../types";

interface Props {
  settings: UserSettings;
  leaveBy: LeaveByPlan | null;
  irisTaskMode?: string | null;
}

/** P3 — phone-only Status column lite (time, Iris mode, leave-by) above the orb. */
export function HudHomeStatusStrip({ settings, leaveBy, irisTaskMode }: Props) {
  const [roomCtx, setRoomCtx] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const sync = () => setRoomCtx(isRoomContextEnabled());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: settings.timezone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  }).format(now);

  const leaveLine = leaveBy
    ? `Leave ${clockTime(leaveBy.leaveBy, settings.timezone)} · ${leaveBy.destination}`
    : null;

  return (
    <section
      className="hud-glass relative lg:hidden flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2.5 min-h-[44px]"
      aria-label="Status"
    >
      <span className="hud-glass-corner left-0 top-0 border-l-2 border-t-2" aria-hidden />
      <p className="font-mono text-sm tabular-nums text-[rgb(var(--accent-50))]">{time}</p>
      <p className="font-mono text-[11px] uppercase tracking-wider text-[rgb(var(--accent-100)/0.85)]">
        {irisTaskMode ? (
          <span className="text-emerald-200/90">Iris · {irisTaskMode}</span>
        ) : (
          <span className="text-[rgb(var(--accent-100)/0.6)]">Iris · ready</span>
        )}
      </p>
      {roomCtx ? (
        <p className="w-full font-mono text-[10px] uppercase tracking-wider text-[rgb(var(--accent-300)/0.65)]">
          Room context · on
        </p>
      ) : null}
      {leaveLine ? (
        <p className="w-full font-mono text-[11px] text-[rgb(var(--accent-100)/0.88)]">{leaveLine}</p>
      ) : null}
    </section>
  );
}