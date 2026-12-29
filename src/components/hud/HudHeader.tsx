import { useEffect, useState } from "react";
import { Bell, ChevronDown, Settings } from "lucide-react";
import { FOCUS_CHOICE_LABEL, type FocusChoice } from "../../../shared/dayMode";
import { HudRing } from "../HudRing";
import { openSettings } from "../../lib/settingsEvents";

export type SystemStatus = "ok" | "degraded" | "offline";

const STATUS_TEXT: Record<SystemStatus, { label: string; dot: string; text: string }> = {
  ok: {
    label: "Optimal",
    dot: "bg-[rgb(var(--accent-400))]",
    text: "text-[rgb(var(--accent-300))]",
  },
  degraded: { label: "Degraded", dot: "bg-amber-400", text: "text-amber-300" },
  offline: { label: "Network", dot: "bg-red-400", text: "text-red-300" },
};

function useClock(timeZone: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(now);
  } catch {
    return now.toLocaleTimeString();
  }
}

interface Props {
  timeZone: string;
  status: SystemStatus;
  alerts: number;
  operator: string;
  focusChoice: FocusChoice;
  onFocusChoice: (c: FocusChoice) => void;
  /** Ultron-style HUD mode while Iris uses tools (SEARCH, TEAM, …). */
  irisTaskMode?: string | null;
  /** When a module is open, the header ring toggles the Iris voice deck. */
  moduleOpen?: boolean;
  irisVoiceDeckOpen?: boolean;
  onIrisVoiceToggle?: () => void;
  /** Home + expanded modules: talk / tap-to-start Iris (upper-left ring). */
  onIrisTap?: () => void;
  irisPendingStart?: boolean;
  irisActive?: boolean;
}

export function HudHeader({
  timeZone,
  status,
  alerts,
  operator,
  focusChoice,
  onFocusChoice,
  irisTaskMode = null,
  moduleOpen = false,
  irisVoiceDeckOpen = false,
  onIrisVoiceToggle,
  onIrisTap,
  irisPendingStart = false,
  irisActive = false,
}: Props) {
  const time = useClock(timeZone);
  const s = STATUS_TEXT[status];
  const ringStartsIris = Boolean(onIrisTap && (irisPendingStart || irisActive || !moduleOpen));
  const onRingClick = () => {
    if (ringStartsIris) onIrisTap?.();
    else if (moduleOpen && onIrisVoiceToggle) onIrisVoiceToggle();
  };
  const ringIsButton = ringStartsIris || Boolean(moduleOpen && onIrisVoiceToggle);
  return (
    <header className="hud-header safe-top sticky top-0 z-10 border-b border-[rgb(var(--accent-400)/0.15)] bg-black/80 backdrop-blur-xl">
      <div className="mx-auto max-w-[1400px] px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {ringIsButton ? (
            <button
              type="button"
              onClick={onRingClick}
              className={`relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--accent-300))] ${
                irisPendingStart
                  ? "ring-2 ring-amber-400/80 shadow-[0_0_18px_rgb(251_146_60/0.45)] animate-hud-pulse"
                  : irisVoiceDeckOpen
                    ? "ring-2 ring-[rgb(var(--accent-400)/0.7)] shadow-[0_0_16px_rgb(var(--accent-400)/0.35)]"
                    : irisActive
                      ? "ring-2 ring-[rgb(var(--accent-400)/0.5)]"
                      : ""
              }`}
              aria-label={
                irisPendingStart
                  ? "Tap to start: Iris has your brief ready"
                  : ringStartsIris
                    ? "Talk to Iris"
                    : irisVoiceDeckOpen
                      ? "Hide Iris voice panel"
                      : "Open Iris voice panel"
              }
              aria-expanded={moduleOpen ? irisVoiceDeckOpen : undefined}
            >
              <HudRing className="h-9 w-9" />
              {irisPendingStart ? (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[8px] uppercase tracking-wider text-amber-200/95">
                  Start
                </span>
              ) : null}
            </button>
          ) : (
            <HudRing className="h-9 w-9 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-[0.3em] text-[rgb(var(--accent-300))] hud-glow-text">
                IRIS
              </h1>
              {irisTaskMode ? (
                <span className="font-mono text-[9px] uppercase tracking-widest text-amber-200/90 border border-amber-400/35 rounded px-1.5 py-0.5 bg-amber-950/30">
                  {irisTaskMode}
                </span>
              ) : null}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[rgb(var(--accent-400)/0.55)] truncate">
              Chief of staff · ECS Network
            </p>
          </div>
        </div>

        <div className="hidden md:flex flex-1 justify-center gap-10 font-mono">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[rgb(var(--accent-400)/0.55)]">System status</p>
            <p className={`text-sm uppercase tracking-widest flex items-center justify-center gap-2 ${s.text}`}>
              <span className={`h-2 w-2 rounded-full ${s.dot} animate-hud-pulse`} />
              {s.label}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[rgb(var(--accent-400)/0.55)]">Local time</p>
            <p className="text-sm tracking-widest text-[rgb(var(--accent-100))] tabular-nums">{time}</p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="md:hidden font-mono text-xs text-[rgb(var(--accent-100))] tabular-nums">{time.slice(0, 5)}</span>
          <label className="relative flex min-h-[44px] items-center">
            <span className="sr-only">Focus</span>
            <span
              className="pointer-events-none flex items-center rounded-full border border-[rgb(var(--accent-400)/0.3)] bg-[rgb(var(--accent-950)/0.4)] py-1.5 pl-3 pr-7 font-mono text-[11px] uppercase tracking-wider text-[rgb(var(--accent-200))] whitespace-nowrap"
              aria-hidden
            >
              <span className="sm:hidden">{focusChoice === "auto" ? "Auto" : FOCUS_CHOICE_LABEL[focusChoice]}</span>
              <span className="hidden sm:inline">{focusChoice === "auto" ? "Focus: Auto" : FOCUS_CHOICE_LABEL[focusChoice]}</span>
            </span>
            <select
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              style={{ fontSize: 16 }}
              value={focusChoice}
              onChange={(e) => onFocusChoice(e.target.value as FocusChoice)}
              aria-label="Focus"
            >
              {(Object.keys(FOCUS_CHOICE_LABEL) as FocusChoice[]).map((c) => (
                <option key={c} value={c}>
                  {c === "auto" ? "Focus: Auto" : FOCUS_CHOICE_LABEL[c]}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[rgb(var(--accent-300)/0.7)]" aria-hidden />
          </label>
          <span
            className="relative flex h-11 w-11 items-center justify-center text-[rgb(var(--accent-300)/0.85)]"
            role="status"
            title={`${alerts} urgent`}
          >
            <Bell className="h-5 w-5" aria-hidden />
            {alerts > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[rgb(var(--accent-400))] text-[10px] font-mono text-black leading-4 text-center"
                aria-label={`${alerts} urgent alerts`}
              >
                {alerts}
              </span>
            )}
          </span>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-[rgb(var(--accent-300)/0.85)] hover:text-[rgb(var(--accent-200))]"
            onClick={openSettings}
            aria-label="Settings"
          >
            <Settings className="h-5 w-5" />
          </button>
          <span className="hidden sm:flex items-center gap-2 rounded-full border border-[rgb(var(--accent-400)/0.28)] pl-3 pr-1 py-1 font-mono text-xs uppercase tracking-widest text-[rgb(var(--accent-200))]">
            {operator}
            <span className="h-7 w-7 rounded-full border border-[rgb(var(--accent-400)/0.4)] bg-[rgb(var(--accent-950)/0.6)] shadow-hud" />
          </span>
        </div>
      </div>
    </header>
  );
}