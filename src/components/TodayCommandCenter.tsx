import { clockTime } from "../../shared/timezone";
import { useMemo, useState, type ReactNode } from "react";
import { dayKey, localHour } from "../../shared/timezone";
import { useDailyChecks } from "../hooks/useDailyChecks";
import { PromptButton } from "./PromptButton";
import { promptForEvent, promptForTask, promptForTodo } from "../lib/promptGenerator";
import type { PlanTask, YearGoal } from "../../shared/planData";
import { isClaudeReminderEmail } from "../../shared/claudeReminderEmail";
import {
  claudeReminderEmailIdFromEventId,
  gmailDeepLinkForMessage,
} from "../lib/dismissedClaudeReminders";
import type { CalendarEvent } from "../types";
import type { EmailMessage } from "../types";
import type { UserSettings } from "../types";
import type { StocksSnapshot } from "../types/stocks";
import type { WoodhouseOrchestrationSnapshot } from "../types/woodhouse";
import type { WeatherSnapshot } from "../types";
import type { TodoItem } from "../types";
import type { LeaveByPlan } from "../lib/leaveBy";
import type { BedtimePlan } from "../lib/bedtime";
import type { TodayAction } from "../lib/todayQueue";
import type { EveningWrap } from "../lib/eveningWrap";
import { isPastLightsOut, isWindDownTime } from "../lib/bedtime";
import { getDailyQuote } from "../lib/dailyQuote";
import { weatherLabel } from "../lib/weather";
import type { FitnessLog } from "../types";
import type { WorkoutType } from "../lib/fitness";
import { FitnessPanel } from "./FitnessPanel";
import { IrisModuleHint } from "./hud/IrisModuleHint";
import {
  AlertCircle,
  Bot,
  Calendar,
  Check,
  Clock,
  CloudSun,
  ListPlus,
  Mail,
  Moon,
  Package,
  Plane,
  Quote,
  Square,
  Volume2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

interface Props {
  settings: UserSettings;
  weather: WeatherSnapshot | null;
  weatherLoading?: boolean;
  weatherError?: string | null;
  leaveBy: LeaveByPlan | null;
  tomorrowLeaveBy: LeaveByPlan | null;
  bedtime: BedtimePlan;
  eveningWrap: EveningWrap;
  eveningMode: boolean;
  displayName?: string;
  /** When set (Today module + voice open), Iris panel sits beside Do today on desktop. */
  irisTalk?: ReactNode;
  /** Rendered directly under the greeting (alerts, command bar, console). */
  afterGreeting?: ReactNode;
  /** Rendered after Do today and the timeline (spark, weekly review, install tip). */
  afterLists?: ReactNode;
  /** "Workday", "Weekend", "Off duty after 7 PM"… */
  /** When true, hide Woodhouse / markets / fitness — those live in other modules. */
  moduleOnly?: boolean;
  modeLabel?: string;
  /** Speak today's rundown (omitted when the device can't speak). */
  onBriefMe?: () => void;
  briefSpeaking?: boolean;
  onStopBrief?: () => void;
  unreadEmails: number;
  /** Tapping "N unread" opens the Inbox module. */
  onOpenInbox?: () => void;
  /** Tapping the Pulse heads-up opens Vitals. */
  onOpenVitals?: () => void;
  /** Bay Area Pulse line, only when something nearby needs attention. */
  pulseAlert?: string;
  actions: TodayAction[];
  todayTimeline: CalendarEvent[];
  allSchedule: CalendarEvent[];
  woodhouse: WoodhouseOrchestrationSnapshot | null;
  woodhouseLoading?: boolean;
  woodhouseError?: string | null;
  stocks: StocksSnapshot | null;
  stocksLoading?: boolean;
  messages: EmailMessage[];
  googleConnected: boolean;
  fitnessLogs: FitnessLog[];
  onConnectGoogle: () => void;
  onToggleTodo: (id: string) => void;
  onAddTodo: (title: string) => void;
  onLogWorkout: (type: WorkoutType) => void;
  pendingTodos: TodoItem[];
  /** Completed to-dos (today's show crossed off with undo). */
  doneTodos?: TodoItem[];
  /** Shared clock (refreshes the daily list at midnight). */
  now?: Date;
  /** Plan tasks (for prompts) and how to complete them. */
  planTasks?: Map<string, PlanTask>;
  planGoals?: Map<string, YearGoal>;
  onTogglePlanTask?: (id: string) => void;
  /** Plan tasks completed today (shown crossed off with undo). */
  planDoneToday?: PlanTask[];
  onDismissClaudeReminder?: (emailId: string) => void;
}

export function TodayCommandCenter({
  settings,
  weather,
  weatherLoading,
  weatherError,
  leaveBy,
  tomorrowLeaveBy,
  bedtime,
  eveningWrap,
  eveningMode,
  displayName,
  afterGreeting,
  afterLists,
  irisTalk,
  modeLabel,
  onBriefMe,
  briefSpeaking = false,
  onStopBrief,
  moduleOnly = false,
  unreadEmails,
  onOpenInbox,
  onOpenVitals,
  pulseAlert,
  actions,
  todayTimeline,
  allSchedule,
  woodhouse,
  woodhouseLoading,
  woodhouseError,
  stocks,
  stocksLoading,
  messages,
  googleConnected,
  fitnessLogs,
  onConnectGoogle,
  onToggleTodo,
  onAddTodo,
  onLogWorkout,
  pendingTodos,
  doneTodos = [],
  now = new Date(),
  planTasks,
  planGoals,
  onTogglePlanTask,
  planDoneToday = [],
  onDismissClaudeReminder,
}: Props) {
  const greeting = (() => {
    const h = localHour(settings.timezone);
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const movers = [...(stocks?.watchlist ?? [])]
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 3);

  const dailyQuote = useMemo(() => getDailyQuote(settings.timezone), [settings.timezone]);

  // Do today: every item can be crossed off; done items move to "Done today" with undo.
  const daily = useDailyChecks(settings.timezone, now);
  const today = dayKey(settings.timezone, now);
  const openActions = actions.filter((a) => a.todoId || a.planTaskId || !daily.checked.has(a.id));
  const doneApp = actions.filter((a) => !a.todoId && !a.planTaskId && daily.checked.has(a.id));
  const doneTodosToday = doneTodos.filter(
    (t) => t.completedAt && dayKey(settings.timezone, new Date(t.completedAt)) === today,
  );
  const doneCount = doneApp.length + doneTodosToday.length + planDoneToday.length;
  const completeAction = (a: (typeof actions)[number]) => {
    if (a.todoId) onToggleTodo(a.todoId);
    else if (a.planTaskId) onTogglePlanTask?.(a.planTaskId);
    else daily.toggle(a.id);
  };
  const promptFor = (a: (typeof actions)[number]) => () => {
    const task = a.planTaskId ? planTasks?.get(a.planTaskId) : undefined;
    return task ? promptForTask(task, planGoals?.get(task.goalId)) : promptForTodo(a.title, a.sourceLabel);
  };

  return (
    <div className="space-y-4">
      {/* Hero — leave by + status chips */}
      <section className="panel-hud p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3 mb-1">
              <p className="hud-label">Status · Today</p>
              {onBriefMe && (
                <button
                  type="button"
                  className="btn-ghost min-h-[40px] !py-1 !px-3.5 text-xs border border-alfred-gold/30 rounded-full"
                  onClick={() => (briefSpeaking ? onStopBrief?.() : onBriefMe())}
                  aria-label={briefSpeaking ? "Stop" : "Brief me out loud"}
                >
                  {briefSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {briefSpeaking ? "Stop" : "Brief me"}
                </button>
              )}
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-wide">
              {greeting}{displayName ? `, ${displayName}` : ""}
            </h2>
            {weatherLoading && (
              <p className="text-alfred-mist mt-2 flex items-center gap-2 text-sm">
                <CloudSun className="h-4 w-4 text-alfred-gold/50 shrink-0 animate-pulse" />
                Loading forecast…
              </p>
            )}
            {weatherError && !weather && (
              <p className="text-alfred-mist/80 mt-2 text-sm">{weatherError}</p>
            )}
            {weather && (
              <p className="text-alfred-mist mt-2 flex items-center gap-2 text-sm">
                <CloudSun className="h-4 w-4 text-alfred-gold shrink-0" />
                {Math.round(weather.temperature)}° · {weatherLabel(weather.weatherCode)} · Sunset{" "}
                {clockTime(weather.sunset, settings.timezone)} · {settings.city}
              </p>
            )}
            <blockquote className="mt-4 hidden border-l-2 border-cyan-400/50 pl-4 max-w-xl sm:block">
              <p className="text-sm text-alfred-cream/90 leading-relaxed flex gap-2 font-mono">
                <Quote className="h-4 w-4 text-alfred-gold/70 shrink-0 mt-0.5" aria-hidden />
                <span>&ldquo;{dailyQuote.text}&rdquo;</span>
              </p>
              <footer className="text-xs text-alfred-mist mt-1.5 pl-6">— {dailyQuote.author}</footer>
            </blockquote>
          </div>
          {leaveBy && (
            <div className="panel-hud px-5 py-4 shrink-0 animate-hud-pulse">
              <p className="hud-label flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Departure window
              </p>
              <p className="font-mono text-4xl font-semibold text-alfred-cream mt-1 hud-glow-text">
                {clockTime(leaveBy.leaveBy, settings.timezone)}
              </p>
              <p className="text-sm text-alfred-mist mt-1">
                → {leaveBy.destination}
              </p>
              {leaveBy.scheduleLabel && (
                <p className="text-xs text-alfred-gold/90 mt-1">{leaveBy.scheduleLabel}</p>
              )}
              <p className="text-xs text-alfred-mist/80">
                Arrive {clockTime(leaveBy.arriveBy, settings.timezone)} ({leaveBy.reason}) · {leaveBy.commuteMinutes}
                min drive + {leaveBy.bufferMinutes} min buffer
                {leaveBy.dismissal ? ` · ${leaveBy.dismissal}` : ""}
              </p>
              {leaveBy.reason.includes("leave now") && (
                <p className="text-xs text-amber-300/90 mt-2 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" /> Running late — adjust in Settings
                </p>
              )}
            </div>
          )}
          {!leaveBy && !eveningMode && isWindDownTime(bedtime) && (
            <BedtimeCard bedtime={bedtime} timeZone={settings.timezone} />
          )}
          {!leaveBy && eveningMode && (tomorrowLeaveBy || eveningWrap.bedtime) && (
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              {tomorrowLeaveBy && (
                <div className="panel border-alfred-border/60 px-5 py-4 rounded-xl">
                  <p className="text-xs uppercase tracking-wider text-alfred-mist flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Tomorrow
                  </p>
                  <p className="font-display text-2xl font-semibold text-alfred-cream mt-1">
                    Leave by {clockTime(tomorrowLeaveBy.leaveBy, settings.timezone)}
                  </p>
                  <p className="text-xs text-alfred-mist/80 mt-1">
                    {tomorrowLeaveBy.scheduleLabel ?? tomorrowLeaveBy.reason}
                    {tomorrowLeaveBy.dismissal ? ` · ${tomorrowLeaveBy.dismissal}` : ""}
                  </p>
                </div>
              )}
              {eveningWrap.bedtime && (
                <BedtimeCard bedtime={eveningWrap.bedtime} timeZone={settings.timezone} />
              )}
            </div>
          )}
          {!leaveBy && !eveningMode && !isWindDownTime(bedtime) && (
            <div className="panel border-alfred-border/40 px-5 py-4 rounded-xl shrink-0">
              <p className="text-xs uppercase tracking-wider text-alfred-mist flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Schedule
              </p>
              <p className="text-sm text-alfred-mist mt-1">No leave-by window right now — calendar looks clear.</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {modeLabel && <Chip label={modeLabel} />}
          <Chip label={`${pendingTodos.length} tasks`} alert={pendingTodos.length > 5} />
          <Chip label={`${unreadEmails} unread`} alert={unreadEmails > 0} onClick={onOpenInbox} />
          <Chip
            label={`${actions.filter((a) => a.urgent).length} urgent`}
            alert={actions.filter((a) => a.urgent).length > 0}
          />
          <Chip label={`${todayTimeline.length} on calendar`} />
          {!moduleOnly && (
            <Chip label={`${woodhouse?.nodes.filter((n) => n.ok).length ?? 0}/${woodhouse?.nodes.length ?? 0} apps online`} />
          )}
        </div>
      </section>

      {pulseAlert && (
        <button
          type="button"
          onClick={onOpenVitals}
          className="panel flex min-h-[44px] w-full items-center gap-2 border-amber-400/50 px-4 py-2.5 text-left text-sm text-amber-100"
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">Bay Area Pulse</span>
          <span className="min-w-0 flex-1 truncate">{pulseAlert}</span>
          <span className="shrink-0 text-xs text-amber-300">Vitals ›</span>
        </button>
      )}

      {afterGreeting}

      {eveningMode && (
        <section className="panel p-5 border-cyan-500/25 bg-gradient-to-br from-cyan-950/40 to-alfred-panel/30">
          <h3 className="font-display text-lg text-alfred-gold mb-3 flex items-center gap-2 tracking-wide">
            <Moon className="h-4 w-4" /> {eveningWrap.headline.toUpperCase()}
          </h3>
          <blockquote className="border-l-2 border-alfred-gold/40 pl-4 mb-4">
            <p className="text-sm text-alfred-cream/90 italic">&ldquo;{eveningWrap.quote.text}&rdquo;</p>
            <footer className="text-xs text-alfred-mist mt-1">— {eveningWrap.quote.author}</footer>
          </blockquote>
          <ul className="space-y-2 text-sm text-alfred-mist">
            {eveningWrap.lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 mt-4">
            <Chip label={`${eveningWrap.completedToday} done today`} />
            <Chip label={`${eveningWrap.remainingTasks} open`} alert={eveningWrap.remainingTasks > 0} />
            {eveningWrap.stillUrgent > 0 && (
              <Chip label={`${eveningWrap.stillUrgent} urgent`} alert />
            )}
            {eveningWrap.bedtime && (
              <Chip
                label={`Lights out ${clockTime(eveningWrap.bedtime.lightsOut, settings.timezone)}`}
                alert={isPastLightsOut(eveningWrap.bedtime)}
              />
            )}
          </div>
        </section>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Actions + timeline — main column */}
        <div className={`space-y-4 ${irisTalk ? "lg:col-span-12" : "lg:col-span-7"}`}>
          {irisTalk ? (
            <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
              <section className="panel p-5 lg:col-span-7">
            <h3 className="font-display text-lg text-alfred-gold mb-3 flex items-baseline justify-between gap-2">
              Do today
              {doneCount > 0 && (
                <span className="font-mono text-xs text-alfred-mist">
                  {doneCount}/{doneCount + openActions.length} done
                </span>
              )}
            </h3>
            <ul className="space-y-2 lg:max-h-80 lg:overflow-y-auto">
              {openActions.length === 0 && (
                <li className="text-sm text-alfred-mist">
                  {doneCount ? "All done for today. Nice work." : "All clear. Nothing queued."}
                </li>
              )}
              {openActions.map((a, i) => (
                <li
                  key={a.id}
                  className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                    i === 0
                      ? "border-alfred-gold/60 bg-alfred-gold/10 shadow-hud"
                      : a.urgent
                        ? "border-alfred-gold/40 bg-alfred-gold/5"
                        : "border-alfred-border/60"
                  }`}
                >
                  {/* 24 pt box you see, 44 pt area you tap */}
                  <button
                    type="button"
                    className="group -m-2.5 flex h-11 w-11 shrink-0 items-center justify-center"
                    onClick={() => completeAction(a)}
                    aria-label={`Cross off: ${a.title}`}
                  >
                    <span className="h-6 w-6 rounded border border-alfred-border group-hover:border-alfred-gold group-hover:bg-alfred-gold/10 group-active:bg-alfred-gold/25" />
                  </button>
                  <div className="flex-1 min-w-0">
                    {i === 0 && <p className="hud-label !text-[10px] mb-0.5">Up next</p>}
                    <p>{a.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-alfred-mist capitalize">{a.sourceLabel}</span>
                      <PromptButton build={promptFor(a)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {doneCount > 0 && (
              <div className="mt-3">
                <p className="hud-label mb-2">Done today</p>
                <ul className="space-y-1.5">
                  {[
                    ...doneTodosToday.map((t) => ({ id: `todo-${t.id}`, title: t.title, source: "To-do", undo: () => onToggleTodo(t.id) })),
                    ...doneApp.map((a) => ({ id: a.id, title: a.title, source: a.sourceLabel, undo: () => daily.toggle(a.id) })),
                    ...planDoneToday.map((t) => ({ id: `plan-${t.id}`, title: t.title, source: `Plan · ${t.area}`, undo: () => onTogglePlanTask?.(t.id) })),
                  ].map((d) => (
                    <li key={d.id} className="flex items-start gap-3 rounded-lg border border-alfred-border/30 px-3 py-1.5 text-sm opacity-70">
                      <button
                        type="button"
                        className="-m-2.5 flex h-11 w-11 shrink-0 items-center justify-center"
                        onClick={d.undo}
                        aria-label={`Undo: ${d.title}`}
                        title="Tap to undo"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded border border-alfred-gold/60 bg-alfred-gold/20 text-alfred-gold">
                          <Check className="h-4 w-4" />
                        </span>
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="line-through decoration-alfred-gold/70">{d.title}</p>
                        <p className="text-xs text-alfred-mist capitalize">{d.source}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <QuickAdd onAdd={onAddTodo} />
              </section>
              <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-2 self-start">{irisTalk}</div>
            </div>
          ) : (
            <section className="panel p-5">
            <h3 className="font-display text-lg text-alfred-gold mb-3 flex items-baseline justify-between gap-2">
              Do today
              {doneCount > 0 && (
                <span className="font-mono text-xs text-alfred-mist">
                  {doneCount}/{doneCount + openActions.length} done
                </span>
              )}
            </h3>
            <ul className="space-y-2 lg:max-h-80 lg:overflow-y-auto">
              {openActions.length === 0 && (
                <li className="text-sm text-alfred-mist">
                  {doneCount ? "All done for today. Nice work." : "All clear. Nothing queued."}
                </li>
              )}
              {openActions.map((a, i) => (
                <li
                  key={a.id}
                  className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                    i === 0
                      ? "border-alfred-gold/60 bg-alfred-gold/10 shadow-hud"
                      : a.urgent
                        ? "border-alfred-gold/40 bg-alfred-gold/5"
                        : "border-alfred-border/60"
                  }`}
                >
                  <button
                    type="button"
                    className="group -m-2.5 flex h-11 w-11 shrink-0 items-center justify-center"
                    onClick={() => completeAction(a)}
                    aria-label={`Cross off: ${a.title}`}
                  >
                    <span className="h-6 w-6 rounded border border-alfred-border group-hover:border-alfred-gold group-hover:bg-alfred-gold/10 group-active:bg-alfred-gold/25" />
                  </button>
                  <div className="flex-1 min-w-0">
                    {i === 0 && <p className="hud-label !text-[10px] mb-0.5">Up next</p>}
                    <p>{a.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-alfred-mist capitalize">{a.sourceLabel}</span>
                      <PromptButton build={promptFor(a)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {doneCount > 0 && (
              <div className="mt-3">
                <p className="hud-label mb-2">Done today</p>
                <ul className="space-y-1.5">
                  {[
                    ...doneTodosToday.map((t) => ({ id: `todo-${t.id}`, title: t.title, source: "To-do", undo: () => onToggleTodo(t.id) })),
                    ...doneApp.map((a) => ({ id: a.id, title: a.title, source: a.sourceLabel, undo: () => daily.toggle(a.id) })),
                    ...planDoneToday.map((t) => ({ id: `plan-${t.id}`, title: t.title, source: `Plan · ${t.area}`, undo: () => onTogglePlanTask?.(t.id) })),
                  ].map((d) => (
                    <li key={d.id} className="flex items-start gap-3 rounded-lg border border-alfred-border/30 px-3 py-1.5 text-sm opacity-70">
                      <button
                        type="button"
                        className="-m-2.5 flex h-11 w-11 shrink-0 items-center justify-center"
                        onClick={d.undo}
                        aria-label={`Undo: ${d.title}`}
                        title="Tap to undo"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded border border-alfred-gold/60 bg-alfred-gold/20 text-alfred-gold">
                          <Check className="h-4 w-4" />
                        </span>
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="line-through decoration-alfred-gold/70">{d.title}</p>
                        <p className="text-xs text-alfred-mist capitalize">{d.source}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <QuickAdd onAdd={onAddTodo} />
            </section>
          )}

          {!moduleOnly && (
            <FitnessPanel
              settings={settings}
              logs={fitnessLogs}
              events={allSchedule}
              onLog={onLogWorkout}
            />
          )}

          <section className="panel p-5">
            <h3 className="font-display text-lg text-alfred-gold mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" /> Today&apos;s timeline
            </h3>
            <ul className="space-y-2 lg:max-h-80 lg:overflow-y-auto">
              {todayTimeline.length === 0 && (
                <li className="text-sm text-alfred-mist">Nothing else on the calendar today.</li>
              )}
              {todayTimeline.map((ev) => (
                <li
                  key={`${ev.source}-${ev.id}`}
                  className={`flex gap-3 rounded-lg border px-3 py-2 ${
                    ev.source === "claude-reminder"
                      ? "border-[rgb(var(--accent-400)/0.35)] bg-[rgb(var(--accent-950)/0.25)]"
                      : "border-alfred-border/60 bg-alfred-ink/30"
                  }`}
                >
                  <span className="text-xs text-alfred-gold w-16 shrink-0 pt-0.5">
                    {clockTime(ev.start, settings.timezone)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{ev.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-alfred-mist capitalize">
                        {ev.source === "claude-reminder" ? "Claude reminder" : ev.source.replace("-", " ")}
                      </span>
                      {ev.source !== "claude-reminder" ? (
                        <PromptButton label="Prep" build={() => promptForEvent(ev, settings.timezone)} />
                      ) : (
                        <>
                          {claudeReminderEmailIdFromEventId(ev.id) ? (
                            <a
                              href={gmailDeepLinkForMessage(claudeReminderEmailIdFromEventId(ev.id)!)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[rgb(var(--accent-300))] underline"
                            >
                              Gmail
                            </a>
                          ) : null}
                          {onDismissClaudeReminder && claudeReminderEmailIdFromEventId(ev.id) ? (
                            <button
                              type="button"
                              className="text-xs text-alfred-mist hover:text-alfred-cream"
                              onClick={() => onDismissClaudeReminder(claudeReminderEmailIdFromEventId(ev.id)!)}
                            >
                              Done
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right rail — hidden in Today module (full-width Do today + inline Iris on desktop) */}
        {!moduleOnly && (
        <div className="lg:col-span-5 space-y-4">
          <section className="panel p-5">
            <h3 className="font-display text-lg text-alfred-gold mb-3">Your apps</h3>
            <div className="space-y-2">
              {woodhouseLoading && !woodhouse && (
                <p className="text-sm text-alfred-mist animate-pulse">Syncing Woodhouse apps…</p>
              )}
              {woodhouseError && !woodhouse && (
                <p className="text-sm text-amber-300/90">{woodhouseError}</p>
              )}
              {!woodhouseLoading && (!woodhouse || woodhouse.nodes.length === 0) && (
                <p className="text-sm text-alfred-mist">
                  No apps registered yet — open Settings → Woodhouse apps to connect Easy Supply, Family Purpose, and more.
                </p>
              )}
              {woodhouse?.nodes.map((node) => (
                <div
                  key={node.registryId}
                  className="rounded-lg border border-alfred-border/60 px-3 py-2 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium flex items-center gap-1.5">
                      {node.nodeType === "commerce" ? (
                        <Package className="h-3.5 w-3.5 text-alfred-gold" />
                      ) : node.nodeType === "education" ? (
                        <Bot className="h-3.5 w-3.5 text-alfred-gold" />
                      ) : (
                        <Plane className="h-3.5 w-3.5 text-alfred-gold" />
                      )}
                      {node.displayName}
                    </span>
                    <span className={`text-xs ${node.ok ? "text-emerald-400/80" : "text-red-300"}`}>
                      {node.ok ? "online" : "offline"}
                    </span>
                  </div>
                  {node.snapshot?.summary && (
                    <p className="text-xs text-alfred-mist mt-1">{node.snapshot.summary}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <h3 className="font-display text-lg text-alfred-gold mb-3">Markets</h3>
            {stocksLoading && !stocks && (
              <p className="text-sm text-alfred-mist animate-pulse">Loading markets…</p>
            )}
            {!stocksLoading && movers.length === 0 && <p className="text-sm text-alfred-mist">No market data.</p>}
            <ul className="space-y-2">
              {movers.map((q) => (
                <li key={q.symbol} className="flex justify-between text-sm">
                  <span>
                    {q.symbol}{" "}
                    <span className="text-xs text-alfred-mist">{q.theme}</span>
                  </span>
                  <span className={q.changePercent >= 0 ? "text-emerald-400/90" : "text-red-300/90"}>
                    {q.changePercent >= 0 ? <TrendingUp className="inline h-3 w-3" /> : <TrendingDown className="inline h-3 w-3" />}
                    {" "}
                    {q.changePercent.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
            {stocks && stocks.upcomingIpos[0] && (
              <p className="text-xs text-alfred-mist mt-3 border-t border-alfred-border pt-2">
                IPO watch: {stocks.upcomingIpos[0].name} ({stocks.upcomingIpos[0].date})
              </p>
            )}
          </section>

          <section className="panel p-5">
            <h3 className="font-display text-lg text-alfred-gold mb-3 flex items-center gap-2">
              <Mail className="h-4 w-4" /> Inbox
            </h3>
            {!googleConnected && (
              <button type="button" className="btn-gold w-full text-sm" onClick={onConnectGoogle}>
                Connect Gmail
              </button>
            )}
            {googleConnected && messages.length === 0 && (
              <p className="text-sm text-alfred-mist">Inbox clear.</p>
            )}
            <ul className="space-y-2">
              {messages.slice(0, 4).map((m) => (
                <li
                  key={m.id}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    isClaudeReminderEmail(m)
                      ? "border-[rgb(var(--accent-400)/0.4)] bg-[rgb(var(--accent-950)/0.2)]"
                      : m.unread
                        ? "border-alfred-gold/30 bg-alfred-gold/5"
                        : "border-alfred-border/50"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{m.subject}</p>
                      <p className="text-xs text-alfred-mist truncate">{m.from}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost p-1.5 shrink-0 border border-alfred-border/60 rounded"
                      title="Add as task"
                      onClick={() => onAddTodo(`Reply: ${m.subject}`)}
                    >
                      <ListPlus className="h-3.5 w-3.5 text-alfred-gold" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        )}
      </div>

      {!moduleOnly ? (
        <IrisModuleHint
          lines={[
            "Ask Ledger what's on my Today list",
            "Brief me on leave-by and the next calendar block",
            "Iris, what's urgent before I leave?",
          ]}
        />
      ) : null}

      {afterLists}
    </div>
  );
}

function BedtimeCard({ bedtime, timeZone }: { bedtime: BedtimePlan; timeZone: string }) {
  const now = new Date();
  const pastLights = isPastLightsOut(bedtime, now);
  const windingDown = isWindDownTime(bedtime, now) && !pastLights;

  return (
    <div
      className={`panel px-5 py-4 rounded-xl ${
        pastLights
          ? "border-amber-400/40 bg-amber-400/5"
          : windingDown
            ? "border-alfred-gold/50 bg-alfred-gold/10"
            : "border-alfred-border/60"
      }`}
    >
      <p className="hud-label flex items-center gap-1">
        <Moon className="h-3.5 w-3.5" /> Sleep protocol
      </p>
      <p className="font-mono text-2xl font-semibold text-alfred-cream mt-1 hud-glow-text">
        {clockTime(bedtime.lightsOut, timeZone)}
      </p>
      <p className="text-xs text-alfred-mist/80 mt-1">
        Wind down {clockTime(bedtime.windDownStart, timeZone)} · Wake {clockTime(bedtime.wakeUp, timeZone)}
      </p>
      <p className="text-xs text-alfred-mist/70 mt-1">{bedtime.reason}</p>
      {bedtime.earlyWake && (
        <p className="text-xs text-alfred-gold/90 mt-2">Early alarm tomorrow based on your schedule</p>
      )}
      {windingDown && (
        <p className="text-xs text-alfred-gold mt-2">Wind-down time — start your evening routine</p>
      )}
      {pastLights && (
        <p className="text-xs text-amber-300/90 mt-2">Past lights-out — rest when you can</p>
      )}
    </div>
  );
}

function Chip({ label, alert, onClick }: { label: string; alert?: boolean; onClick?: () => void }) {
  const cls = `rounded-full border px-3 py-1 text-xs ${
    alert ? "border-alfred-gold/50 bg-alfred-gold/10 text-alfred-gold" : "border-alfred-border text-alfred-mist"
  }`;
  if (!onClick) return <span className={cls}>{label}</span>;
  return (
    <button type="button" onClick={onClick} className={`${cls} min-h-[36px]`}>
      {label} ›
    </button>
  );
}

function QuickAdd({ onAdd }: { onAdd: (t: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      className="flex gap-2 mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text);
        setText("");
      }}
    >
      <input
        className="input-field flex-1 text-sm"
        placeholder="Add a task for today…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn-gold flex min-h-[44px] min-w-[44px] items-center justify-center px-3" aria-label="Add to-do">
        <Check className="h-4 w-4" />
      </button>
    </form>
  );
}