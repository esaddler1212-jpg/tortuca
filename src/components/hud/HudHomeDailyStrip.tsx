import { clockTime } from "../../../shared/timezone";
import { FOCUS_CHOICE_LABEL, type DayMode, type FocusChoice } from "../../../shared/dayMode";
import type { HudModuleId } from "../../../shared/hudModules";
import type { LeaveByPlan } from "../../lib/leaveBy";
import type { UserSettings } from "../../types";

const CHIP =
  "min-h-[44px] rounded-full border border-[rgb(var(--accent-400)/0.28)] px-3 font-mono text-[10px] uppercase tracking-wider text-[rgb(var(--accent-100)/0.92)] hover:bg-[rgb(var(--accent-950)/0.4)] transition-colors";

interface Props {
  settings: UserSettings;
  mode: DayMode;
  focusChoice: FocusChoice;
  leaveBy: LeaveByPlan | null;
  unread: number;
  urgent: number;
  dayPct: number;
  irisTaskMode?: string | null;
  revenueLine?: string | null;
  sparkTheme?: string;
  sparkDone?: boolean;
  claudeRemindersToday?: number;
  onOpenModule: (id: HudModuleId) => void;
  onBriefMe?: () => void;
}

/** Phone home — command-deck status without the three-column grid (P3). */
export function HudHomeDailyStrip({
  settings,
  mode,
  focusChoice,
  leaveBy,
  unread,
  urgent,
  dayPct,
  irisTaskMode,
  revenueLine,
  sparkTheme,
  sparkDone,
  claudeRemindersToday = 0,
  onOpenModule,
  onBriefMe,
}: Props) {
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: settings.timezone,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());

  const focusLabel =
    focusChoice === "auto"
      ? mode === "school"
        ? "Family"
        : mode === "network"
          ? "ECS"
          : "Vantage"
      : FOCUS_CHOICE_LABEL[focusChoice].split(" ")[0];

  return (
    <section className="hud-glass relative p-3 lg:hidden" aria-label="Today at a glance">
      <span className="hud-glass-corner left-0 top-0 border-l-2 border-t-2" aria-hidden />
      <span className="hud-glass-corner right-0 top-0 border-r-2 border-t-2" aria-hidden />
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-mono text-sm tabular-nums text-[rgb(var(--accent-50))]">{time}</p>
        <span className="rounded-full border border-[rgb(var(--accent-400)/0.25)] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[rgb(var(--accent-200)/0.85)]">
          {focusLabel}
        </span>
        {irisTaskMode ? (
          <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-200/90">Iris · {irisTaskMode}</span>
        ) : null}
        <div className="ml-auto min-w-[88px] flex-1">
          <p className="text-right font-mono text-[9px] uppercase tracking-[0.18em] text-[rgb(var(--accent-400)/0.6)]">
            Day {Math.round(dayPct * 100)}%
          </p>
          <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-[rgb(var(--accent-950)/0.8)]">
            <div
              className="h-full bg-[rgb(var(--accent-400)/0.85)] transition-all duration-700"
              style={{ width: `${Math.round(dayPct * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Quick open">
        {leaveBy ? (
          <button type="button" className={`${CHIP} !border-amber-400/45 text-amber-100`} onClick={() => onOpenModule("today")}>
            Leave {clockTime(leaveBy.leaveBy, settings.timezone)}
          </button>
        ) : null}
        {unread > 0 ? (
          <button type="button" className={CHIP} onClick={() => onOpenModule("inbox")}>
            Inbox {unread}
          </button>
        ) : null}
        {urgent > 0 ? (
          <button type="button" className={`${CHIP} !border-amber-400/40`} onClick={() => onOpenModule("today")}>
            Urgent {urgent}
          </button>
        ) : null}
        {sparkTheme ? (
          <button type="button" className={CHIP} onClick={() => onOpenModule("plan")}>
            Spark {sparkDone ? "✓" : "·"} {sparkTheme}
          </button>
        ) : null}
        {claudeRemindersToday > 0 ? (
          <button type="button" className={CHIP} onClick={() => onOpenModule("today")}>
            Claude · {claudeRemindersToday}
          </button>
        ) : null}
        <button type="button" className={CHIP} onClick={() => onOpenModule("today")}>
          Today
        </button>
        {onBriefMe ? (
          <button type="button" className={`${CHIP} border-[rgb(var(--accent-300)/0.45)]`} onClick={onBriefMe}>
            Brief me
          </button>
        ) : null}
      </div>

      {revenueLine ? (
        <button
          type="button"
          className="mt-2 w-full text-left font-mono text-[10px] leading-snug tracking-wide text-[rgb(var(--accent-200)/0.8)]"
          onClick={() => onOpenModule("hub")}
        >
          {revenueLine}
        </button>
      ) : null}
    </section>
  );
}