import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNow } from "./hooks/useNow";
import { nextWakeDay } from "../shared/bedtime";
import { dayKey, localHour, weekdayOfDay, zonedDateTime } from "../shared/timezone";
import { applyDayMode, dayMode, DAY_MODE_LABEL, isVantageMode, resolveMode } from "../shared/dayMode";
import { useFocusChoice } from "./hooks/useFocusChoice";
import { useVoiceOutput } from "./hooks/useVoiceOutput";
import { buildDailyBrief, buildVantageBrief } from "./lib/spokenBrief";
import { usePlan } from "./hooks/usePlan";
import { SparkCard } from "./components/SparkCard";
import type { PlanTab } from "./components/PlanPanel";
import { usePulse } from "./hooks/usePulse";
import { ConversationCaptions } from "./components/ConversationPanel";
import { useConversation } from "./hooks/useConversation";
import { buildAskContext } from "./lib/askContext";
import { weatherLabel } from "./lib/weather";
import { pulseSummary } from "../shared/pulse";
import { issContext } from "../shared/skyText";
import { gymContext, inboxContext, memosContext, moneyContext, shoppingContext, stocksContext } from "../shared/irisContext";
import { vantageDebriefContext, vantageDebriefForDay, spokenVantageDebrief } from "../shared/vantageDebrief";
import { revenueContextForIris, revenueOsBriefLine } from "../shared/revenueOs";
import { useHub } from "./hooks/useHub";
import { DEFAULT_ROUTINE, gymDayFor, moneyMonth } from "../shared/hub";
import { useBusinessResearch } from "./hooks/useBusinessResearch";
import { useChannels } from "./hooks/useChannels";
import { channelsSummary } from "../shared/channels";
import { fetchUserData } from "./lib/userData";
import { EMPTY_HUB, type HubState } from "../shared/hub";
import type { ResearchArea, ResearchTemplate } from "../shared/businessResearch";
import type { PlanTask, YearGoal } from "../shared/planData";
import { allGoals, allTasks, goalProgress, handoffQueue, isDone, monthTasks, planTasksDoneOn, sparkDone, todaySpark, weekFocus } from "../shared/plan";
import { VantageBriefingPanel } from "./components/hud/VantageBriefingPanel";
import { OvernightDeltaBanner } from "./components/OvernightDeltaBanner";
import { OvercommitmentBanner } from "./components/OvercommitmentBanner";
import { MorningRitualModal } from "./components/MorningRitualModal";
import { WindDownBanner } from "./components/WindDownBanner";
import { WeeklyReview } from "./components/WeeklyReview";
import { SettingsDrawer } from "./components/SettingsDrawer";
import { useSettings } from "./hooks/useSettings";
import { useWeather } from "./hooks/useWeather";
import { useTodos } from "./hooks/useTodos";
import { useGoogleIntegration, useSchedule } from "./hooks/useGoogle";
import { useEmails } from "./hooks/useEmails";
import { useWoodhouse } from "./hooks/useWoodhouse";
import { useStocks } from "./hooks/useStocks";
import { useSureSummary } from "./hooks/useSureSummary";
import { sureContextForIris } from "../shared/sureIrisBridge";
import { medusaCommerceHintForIris } from "../shared/medusaIrisBridge";
import { mayaCherryPickGuardForIris } from "../shared/mayaSentinelIrisBridge";
import { useCommute } from "./hooks/useCommute";
import { useUserDataSync } from "./hooks/useUserDataSync";
import { usePushNotifications } from "./hooks/usePushNotifications";
import { useOvernightDelta } from "./hooks/useOvernightDelta";
import { useFitness } from "./hooks/useFitness";
import { useShoppingList } from "./hooks/useShoppingList";
import { orchestrationToCalendarEvents } from "./lib/familyCalendar";
import { computeLeaveBy, filterTodayTimeline } from "./lib/leaveBy";
import { computeSuggestedBedtime, isWindDownTime } from "./lib/bedtime";
import { buildEveningWrap, isEveningMode } from "./lib/eveningWrap";
import { buildTodayQueue } from "./lib/todayQueue";
import {
  claudeRemindersToCalendarEvents,
  parseClaudeRemindersFromInbox,
} from "../shared/claudeReminderEmail";
import { dismissClaudeReminderEmail, loadDismissedClaudeReminderEmailIds } from "./lib/dismissedClaudeReminders";
import { buildWeeklyReview, isWeeklyReviewTime } from "./lib/weeklyReview";
import { buildFitnessStatus } from "./lib/fitness";
import { assessOvercommitment } from "./lib/overcommitment";
import { HudHeader, type SystemStatus } from "./components/hud/HudHeader";
import { CoreRing } from "./components/hud/CoreRing";
import { OrbNavigator } from "./components/hud/OrbNavigator";
import { applyDeviceSkinDom } from "./lib/deviceSkin";
import { UpNextPanel, UrgentLine } from "./components/hud/HudHome";
import { HudHomeDailyStrip } from "./components/hud/HudHomeDailyStrip";
import { IrisDock } from "./components/hud/IrisDock";
import { IrisTalkBox } from "./components/IrisTalkBox";
import { GlassModule, MoreSheet, type TabBadge } from "./components/hud/HudNav";
import { hudGauges } from "../shared/hudGauges";
import {
  applyHudPolishGaugeInput,
  hudPolishFixtureActive,
  hudPolishFixtureEnabledFromQuery,
  persistHudPolishFixture,
  readHudPolishFixtureFlag,
} from "../shared/hudPolishFixture";
import { loadDustOrbScripts } from "./lib/dustOrbLoader";
import { HUD_MORE, HUD_TABS, moduleContextForIris, type HudModuleId } from "../shared/hudModules";
import { teamOpsContextForAsk } from "../shared/irisTeamActivity";
import { gameFinishForAskExtra } from "./lib/gameFinishContext";
import { shopifyContextForIris } from "../shared/shopify";
import { specialistById } from "../shared/irisTeam";
import { useShopifyStore } from "./hooks/useShopifyStore";
import { useTierA } from "./hooks/useTierA";
import { tierAContextForIris } from "../shared/tierAOps";
import {
  LazyBusinessResearcherPanel,
  LazyChannelsPanel,
  LazyHubPanel,
  LazyInboxPanel,
  LazyMealPrepPanel,
  LazyPlanPanel,
  LazyPulsePanel,
  LazyTierAPanel,
  LazyTodayCommandCenter,
  ModuleLoading,
  prefetchHudModules,
} from "./lazyModules";
import { FamilyPurposeDebriefBanner } from "./components/FamilyPurposeDebriefBanner";
import { WeekWeatherPanel } from "./components/hud/WeekWeatherPanel";
import {
  LogPanel,
  NetworkPanel,
  RoadmapPanel,
  VitalsPanel,
} from "./components/hud/HudPanels";
import { TeamPanel } from "./components/hud/TeamPanel";
import { EasySupplyStorePanel } from "./components/hud/EasySupplyStorePanel";
import { InstallAppBanner } from "./components/InstallAppBanner";
import { useHudPrefs } from "./hooks/useHudPrefs";
import { usePowerUp } from "./hooks/usePowerUp";
import { PowerUpScreen } from "./components/hud/PowerUpScreen";
import { HudHomeCommandDeck } from "./components/hud/HudHomeCommandDeck";
import { HudHomeStatusStrip } from "./components/hud/HudHomeStatusStrip";
import { resolveVoicePersona } from "./lib/voicePersona";
import { withTransition } from "./lib/transition";

export default function App() {
  const { settings, persist, updateCity, saving, error, setError } = useSettings();
  const { prefs: hudPrefs, update: updateHudPrefs } = useHudPrefs();
  const [hudPolishFixture, setHudPolishFixture] = useState(false);
  // Re-evaluates all time-of-day logic every minute and when the app is reopened.
  const now = useNow();
  const { weather, loading: weatherLoading, error: weatherError } = useWeather(settings);
  const { todos, pending, done, add, toggle, setTodos } = useTodos();
  const { connected, accountEmail, connect, disconnect, connectionError } = useGoogleIntegration();
  const channelAgent = useChannels(accountEmail);
  const { tierA, patchTierA } = useTierA();
  const { allEvents } = useSchedule(connected);
  const { messages, unread, loading: emailsLoading, error: emailsError, refresh: refreshEmails } = useEmails(connected);
  const { snapshot: rawWoodhouse, loading: woodhouseLoading, error: woodhouseError } = useWoodhouse();
  const { snapshot: shopifyStore, loading: shopifyLoading, error: shopifyError, reload: reloadShopify } = useShopifyStore(connected);
  // Workday vs off duty: Family Purpose tasks hide on weekends, holidays and after 7 PM.
  // Clock picks the mode; the header's Focus menu can override it until the next switch.
  const autoMode = dayMode(settings.timezone, now);
  const focus = useFocusChoice(autoMode);
  const mode = resolveMode(autoMode, focus.choice);
  const woodhouse = useMemo(() => applyDayMode(rawWoodhouse, mode), [rawWoodhouse, mode]);

  // Theme follows the focus: blue school hours, green ECS Network, purple weekends.
  useEffect(() => {
    document.documentElement.dataset.focus = mode;
    const themeColor = { school: "#22d3ee", network: "#4ade80", weekend: "#c084fc", holiday: "#c084fc", vantage: "#c084fc" }[mode];
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [mode]);
  const { snapshot: stocks, loading: stocksLoading, error: stocksError, refresh: refreshStocks } = useStocks();
  const { snapshot: sureSummary } = useSureSummary();
  const commute = useCommute(settings, connected);
  const effectiveMinutes = commute.effectiveMinutes;
  const { logs: fitnessLogs, logWorkout, loadRemote: loadFitness } = useFitness(settings);
  const { hub, update: updateHub } = useHub();
  const bizResearch = useBusinessResearch(settings.timezone);

  const runBusinessResearch = useCallback(
    async (query: string, area: ResearchArea, context?: string, template?: ResearchTemplate) => {
      const result = await bizResearch.research({ query, area, context, template });
      if (result) {
        try {
          const remote = (await fetchUserData())?.hub as HubState | undefined;
          if (remote?.updatedAt) {
            updateHub(() => ({ ...EMPTY_HUB, ...remote, links: { ...(remote.links ?? {}) } }));
          }
        } catch {
          /* offline — server still saved for next sync */
        }
      }
      return result;
    },
    [bizResearch, updateHub],
  );
  const { pulse, error: pulseError, loading: pulseLoading, reload: reloadPulse } = usePulse(settings.latitude, settings.longitude);
  const { items: shoppingItems, add: addShopping, togglePantry, remove: removeShopping, loadRemote: loadShopping } = useShoppingList();
  const { plan, toggleTask: togglePlanTask, addTask: addPlanTask, removeTask: removePlanTask, setGoals: setPlanGoals, setHandoff, setBudget, toggleSpark, shuffleSpark, noteSpark } = usePlan();

  const onDraftEmail = useCallback(
    (task: PlanTask, goal?: YearGoal) => {
      const subject = task.title;
      const body = [
        task.deliverable ? `Deliverable: ${task.deliverable}` : "",
        goal ? `Goal: ${goal.title}` : "",
        "",
        "(Edit recipient and body in Channel agents, then approve send.)",
      ]
        .filter(Boolean)
        .join("\n");
      channelAgent.addDraftForArea(task.area, "", subject, body);
    },
    [channelAgent],
  );

  useUserDataSync(settings, persist, todos, setTodos, loadFitness, loadShopping);
  const push = usePushNotifications(settings.pushNotificationsEnabled);

  const familyScheduleEvents = useMemo(
    () => (woodhouse ? orchestrationToCalendarEvents(woodhouse) : []),
    [woodhouse],
  );

  const [dismissedClaudeEmails, setDismissedClaudeEmails] = useState(() => loadDismissedClaudeReminderEmailIds());
  const dismissClaudeReminder = useCallback((emailId: string) => {
    dismissClaudeReminderEmail(emailId);
    setDismissedClaudeEmails(loadDismissedClaudeReminderEmailIds());
  }, []);

  const claudeReminders = useMemo(() => {
    if (!connected) return [];
    return parseClaudeRemindersFromInbox(messages, settings.timezone, now).filter(
      (r) => !dismissedClaudeEmails.has(r.emailId),
    );
  }, [connected, messages, settings.timezone, now, dismissedClaudeEmails]);

  const allSchedule = useMemo(() => {
    const claudeEvents = claudeRemindersToCalendarEvents(claudeReminders);
    return [...familyScheduleEvents, ...allEvents, ...claudeEvents].sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
  }, [allEvents, familyScheduleEvents, claudeReminders]);

  // Calendar day of the next wake-up (today if it's after midnight but before the alarm).
  const wakeDay = nextWakeDay(settings, now);

  const todayTimeline = useMemo(
    () => filterTodayTimeline(allSchedule, settings.timezone),
    // `now` keeps "today" correct after midnight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allSchedule, settings.timezone, wakeDay],
  );

  const leaveBy = useMemo(
    () => computeLeaveBy(settings, rawWoodhouse, allSchedule, now, now, effectiveMinutes),
    [settings, rawWoodhouse, allSchedule, effectiveMinutes, now],
  );

  // Leave-by for the next wake-up morning (drives bedtime and the "tomorrow" preview).
  const tomorrowLeaveBy = useMemo(() => {
    const wakeMorning = zonedDateTime(wakeDay, "12:00", settings.timezone);
    return computeLeaveBy(settings, rawWoodhouse, allSchedule, now, wakeMorning, effectiveMinutes);
  }, [settings, rawWoodhouse, allSchedule, effectiveMinutes, now, wakeDay]);

  const bedtime = useMemo(
    () => computeSuggestedBedtime(settings, tomorrowLeaveBy, now),
    [settings, tomorrowLeaveBy, now],
  );

  const today = dayKey(settings.timezone, now);
  const planTaskMap = useMemo(() => new Map(allTasks(plan).map((t) => [t.id, t])), [plan]);
  const planGoalMap = useMemo(() => new Map(allGoals(plan).map((g) => [g.id, g])), [plan]);
  // Do today = urgent app items, then up to 2 plan tasks for the current focus, then the rest.
  // Hand-offs waiting on your OK come first; tasks already with Claude stay off the list.
  const desk = useMemo(() => handoffQueue(plan), [plan]);
  const todayPlanTasks = useMemo(
    () =>
      mode === "school"
        ? []
        : [...desk.review, ...weekFocus(plan, today, mode, 12).filter((t) => !plan.handoffs[t.id]).slice(0, 2)],
    [plan, today, mode, desk],
  );
  const todayActions = useMemo(() => {
    const queue = buildTodayQueue(pending, woodhouse, claudeReminders, settings.timezone, now);
    const planItems = todayPlanTasks.map((t) => ({
      id: `plan-${t.id}`,
      title: plan.handoffs[t.id]?.status === "review" ? `Review Claude's work: ${t.title}` : t.title,
      source: "plan" as const,
      sourceLabel: plan.handoffs[t.id] ? `Agent desk · ${t.area}` : `Plan · ${t.area}`,
      urgent: false,
      sort: 0.5,
      planTaskId: t.id,
    }));
    return [...queue.filter((a) => a.urgent), ...planItems, ...queue.filter((a) => !a.urgent)];
  }, [pending, woodhouse, todayPlanTasks, plan.handoffs, claudeReminders, settings.timezone, now]);
  // "$BAY Season 1: 4/34" lines for the current year's goals (Vantage briefing, weekly review).
  const goalLines = useMemo(() => {
    const year = Number(today.slice(0, 4));
    return allGoals(plan)
      .filter((g) => g.year === year)
      .map((g) => {
        const p = goalProgress(plan, g.id);
        return p.total ? `${g.title}: ${p.done} of ${p.total} done` : g.title;
      });
  }, [plan, today]);

  const planDoneToday = useMemo(() => planTasksDoneOn(plan, today, settings.timezone), [plan, today, settings.timezone]);

  const urgentCount = todayActions.filter((a) => a.urgent).length;

  const fitnessStatus = useMemo(
    () => buildFitnessStatus(settings, fitnessLogs, allSchedule, now),
    [settings, fitnessLogs, allSchedule, now],
  );

  const overcommitment = useMemo(
    () => assessOvercommitment(pending, urgentCount, todayTimeline),
    [pending, urgentCount, todayTimeline],
  );

  const overnightDelta = useOvernightDelta(
    unread,
    pending,
    done,
    urgentCount,
    stocks,
    woodhouse,
    todayTimeline.length,
    messages,
  );

  const eveningWrap = useMemo(
    () =>
      buildEveningWrap(
        settings,
        weather,
        pending,
        done,
        todayActions,
        allSchedule,
        woodhouse,
        tomorrowLeaveBy,
        now,
      ),
    [settings, weather, pending, done, todayActions, allSchedule, woodhouse, tomorrowLeaveBy, now],
  );

  const eveningMode = isEveningMode(settings, now);
  const showWindDown = bedtime && isWindDownTime(bedtime, now) && !eveningMode;
  const weeklyReview = useMemo(
    () => buildWeeklyReview(settings, pending, done, allSchedule, woodhouse, shoppingItems, goalLines),
    [settings, pending, done, allSchedule, woodhouse, shoppingItems, goalLines],
  );
  const showWeeklyReview = isWeeklyReviewTime(settings, now);

  const displayName = settings.preferredName?.trim() || accountEmail?.split("@")[0];

  const systemStatus: SystemStatus = useMemo(() => {
    if (woodhouseError && !woodhouse) return "offline";
    const nodes = woodhouse?.nodes ?? [];
    if (!nodes.length) return woodhouseLoading ? "ok" : "offline";
    return nodes.every((n) => n.ok) ? "ok" : "degraded";
  }, [woodhouse, woodhouseError, woodhouseLoading]);



  const voiceOut = useVoiceOutput();
  const vantage = useMemo(
    () =>
      buildVantageBrief({
        name: displayName,
        tz: settings.timezone,
        now,
        woodhouse,
        goals: goalLines,
        weather,
        events: allSchedule,
        spark: todaySpark(plan, today),
        desk: { review: desk.review.length, working: desk.working.length },
        pulse: pulse
          ? [
              pulseSummary(pulse),
              issContext(pulse.iss, settings.timezone),
              pulse.ships ? `${pulse.ships.length} ships in the Bay (${pulse.ships.filter((x) => (x.speedKt ?? 0) >= 0.5).length} moving)` : "",
            ]
              .filter(Boolean)
              .join(". ")
          : undefined,
      }),
    [displayName, settings.timezone, now, woodhouse, goalLines, weather, allSchedule, plan, today, desk, pulse],
  );
  // "Brief me": Iris reads today's rundown (or the Vantage briefing in that mode).
  const briefText = () => {
    if (isVantageMode(mode)) {
      const imported = vantageDebriefForDay(hub.vantageDebrief, today);
      if (imported) return spokenVantageDebrief(imported.text, displayName);
      return vantage.spoken;
    }
    return buildDailyBrief({
          name: displayName,
          tz: settings.timezone,
          now,
          mode,
          city: settings.city,
          weather,
          leaveBy,
          actions: todayActions,
          events: allSchedule,
          spark: todaySpark(plan, today),
          pulse:
            pulse && (pulse.alerts.length || (pulse.air && pulse.air.aqi > 100) || pulse.fires.some((f) => f.miles <= 30))
              ? pulseSummary(pulse)
              : undefined,
          gym: (() => {
            const g = gymDayFor(hub.routine ?? DEFAULT_ROUTINE, today);
            return g?.isToday ? g.plan.title : undefined;
          })(),
          revenue: revenueOsBriefLine(hub.money, today.slice(0, 7), hub.revenueOs, shopifyStore),
        });
  };
  const briefMe = () => voiceOut.speak(briefText(), { force: true });

  // Sunday: plan the week (week-ahead weather under the greeting).
  const isSunday = weekdayOfDay(dayKey(settings.timezone, now)) === "Sun";

  const channelPendingCount = channelAgent.pending.length;
  // Pulse lives in Vitals now; Today shows a one-line heads-up only when it matters.
  const pulseUrgent = Boolean(pulse && (pulse.alerts.length || (pulse.air && pulse.air.aqi > 100) || pulse.fires.some((f) => f.miles <= 30)));

  // Badges for the bottom tab bar and the More sheet.
  const badges = useMemo<Partial<Record<HudModuleId, TabBadge>>>(
    () => ({
      today: { alert: urgentCount > 0, count: urgentCount || undefined },
      inbox: { alert: unread > 0, count: unread || undefined },
      vitals: { alert: pulseUrgent },
      channels: { alert: channelPendingCount > 0, count: channelPendingCount || undefined },
    }),
    [urgentCount, unread, pulseUrgent, channelPendingCount],
  );

  // The four gauges around Iris's core.
  const gauges = useMemo(() => {
    const month = today.slice(0, 7);
    const mTasks = monthTasks(plan, month);
    const input = {
      todosPending: pending.length,
      todosDone: done.filter((t) => t.completedAt?.startsWith(today)).length,
      urgent: urgentCount,
      unread,
      temp: weather?.temperature,
      aqi: pulse?.air?.aqi,
      pulseUrgent,
      workouts: Object.values(fitnessStatus.weekCounts).reduce((a, b) => a + b, 0),
      workoutTarget: 3,
      monthDone: mTasks.filter((t) => isDone(plan, t)).length,
      monthTotal: mTasks.length,
      monthLabel: new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase(),
    };
    return hudGauges(hudPolishFixture ? applyHudPolishGaugeInput(input) : input);
  }, [today, plan, pending, done, urgentCount, unread, weather, pulse, pulseUrgent, fitnessStatus, hudPolishFixture]);

  const dayDoneToday = done.filter((t) => t.completedAt?.startsWith(today)).length;
  const dayPct = useMemo(() => {
    const total = pending.length + dayDoneToday;
    return total ? dayDoneToday / total : gauges.find((g) => g.id === "today")?.fill ?? 0;
  }, [pending.length, dayDoneToday, gauges]);

  // One amber line under the core: what matters right now.
  const urgentItems = useMemo(() => {
    const fmt = (d: Date) => new Intl.DateTimeFormat("en-US", { timeZone: settings.timezone, hour: "numeric", minute: "2-digit" }).format(d);
    const items: string[] = [];
    if (leaveBy) items.push(`Leave by ${fmt(leaveBy.leaveBy)}`);
    const soon = todayTimeline.find((e) => {
      const t = Date.parse(e.start);
      return t > now.getTime() && t - now.getTime() < 3 * 3_600_000;
    });
    if (soon) items.push(`${soon.title.slice(0, 28)} ${fmt(new Date(soon.start))}`);
    if (pulseUrgent && pulse) items.push(pulse.alerts[0]?.event ?? (pulse.air && pulse.air.aqi > 100 ? `AQI ${pulse.air.aqi}` : "Fire nearby"));
    const nextClaude = claudeReminders.find((r) => new Date(r.dueAt).getTime() > now.getTime() - 15 * 60_000);
    if (nextClaude) {
      items.push(`Claude · ${nextClaude.title.slice(0, 32)} ${fmt(new Date(nextClaude.dueAt))}`);
    }
    return items.slice(0, 4);
  }, [leaveBy, todayTimeline, now, pulseUrgent, pulse, settings.timezone, claudeReminders]);

  const [activeModule, setActiveModule] = useState<HudModuleId | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [planInitialTab, setPlanInitialTab] = useState<PlanTab | undefined>(undefined);
  /** Iris voice deck in modules: hidden until you tap the header ring (or voice goes live). */
  const [irisVoiceDeckOpen, setIrisVoiceDeckOpen] = useState(false);

  /** Open a module (tab, corner readout, More, or Iris open_module). */
  const focusModule = useCallback((id: HudModuleId) => {
    withTransition(() => {
      setMoreOpen(false);
      setActiveModule(id);
      window.scrollTo({ top: 0 });
    });
  }, []);

  const openCreativeWorkshops = useCallback(() => {
    setPlanInitialTab("workshops");
    focusModule("plan");
  }, [focusModule]);

  const onResearchTask = useCallback(
    (task: PlanTask, goal?: YearGoal) => {
      focusModule("research");
      const query = task.deliverable ? `${task.title} — ${task.deliverable}` : task.title;
      const context = goal ? `Year goal: ${goal.title}` : undefined;
      void runBusinessResearch(query, task.area, context).then((r) => {
        if (r) setHandoff(task.id, "review");
      });
    },
    [runBusinessResearch, setHandoff, focusModule],
  );

  const closeModule = useCallback(() => {
    withTransition(() => {
      setActiveModule(null);
      setIrisVoiceDeckOpen(false);
      window.scrollTo({ top: 0 });
    });
  }, []);

  const moduleFromHome = useRef(true);
  const animateModuleEntry = activeModule !== null && moduleFromHome.current;
  useEffect(() => {
    moduleFromHome.current = activeModule === null;
  }, [activeModule]);

  useEffect(() => {
    if (!moreOpen) return;
    prefetchHudModules([...HUD_MORE]);
  }, [moreOpen]);

  useEffect(() => {
    const warm = () => prefetchHudModules([...HUD_TABS, ...HUD_MORE]);
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warm);
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(warm, 1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (hudPolishFixtureEnabledFromQuery(window.location.search)) persistHudPolishFixture(true);
    const on = hudPolishFixtureActive(readHudPolishFixtureFlag(), window.location.search);
    setHudPolishFixture(on);
    if (on) document.documentElement.dataset.hudPolish = "1";
    else delete document.documentElement.dataset.hudPolish;
  }, []);

  useEffect(() => {
    if (activeModule === "vitals") void reloadPulse();
  }, [activeModule, reloadPulse]);

  /** Tapping the open tab again closes it. */
  const onTab = useCallback((id: HudModuleId) => (activeModule === id && !moreOpen ? closeModule() : focusModule(id)), [activeModule, moreOpen, closeModule, focusModule]);

  const coreLines: [string, string] =
    systemStatus === "ok" ? ["IRIS", "ONLINE"] : systemStatus === "degraded" ? ["IRIS", "DEGRADED"] : ["IRIS", "OFFLINE"];

  const powerUp = usePowerUp(hudPrefs.powerUp);

  useEffect(() => {
    if (powerUp.booting) return;
    const warmDust = () => void loadDustOrbScripts().catch(() => {});
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warmDust);
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(warmDust, 2500);
    return () => window.clearTimeout(t);
  }, [powerUp.booting]);

  // Talk to Iris: tap the core ring. Context is rebuilt fresh at each turn.
  const convo = useConversation({
    holdGreeting: powerUp.booting,
    // On open: "Good morning, boss. Want to go over the brief, or …?"
    buildGreeting: () => {
      const h = localHour(settings.timezone, new Date());
      const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
      return isVantageMode(mode)
        ? `${hello}, boss. Want to go over your Vantage Point briefing, or did you have something else in mind?`
        : `${hello}, boss. Want to go over the brief, or did you have something else in mind?`;
    },
    // Her greeting already said hello, so the brief starts with the content.
    buildBrief: () => briefText().replace(/^Good (morning|afternoon|evening), boss\.\s*/, ""),
    timeZone: settings.timezone,
    today,
    onAddTodo: (title, dueDate) => add(title, dueDate),
    location: { lat: settings.latitude, lon: settings.longitude },
    // "Save this conversation?" → yes: the transcript becomes a memo.
    onSaveTranscript: (text) =>
      updateHub((h) => ({
        ...h,
        memos: [{ id: `memo-${Date.now().toString(36)}`, at: new Date().toISOString(), text: `Conversation with Iris\n${text}` }, ...h.memos].slice(0, 200),
      })),
    buildContext: () =>
                      buildAskContext({
                        name: displayName,
                        now: new Date(),
                        timeZone: settings.timezone,
                        modeLabel: DAY_MODE_LABEL[mode],
                        city: settings.city,
                        weather: weather
                          ? `${Math.round(weather.temperature)}°F, ${weatherLabel(weather.weatherCode).toLowerCase()}, high ${Math.round(weather.high)}°F`
                          : null,
                        leaveBy: leaveBy
                          ? `${new Intl.DateTimeFormat("en-US", { timeZone: settings.timezone, hour: "numeric", minute: "2-digit" }).format(leaveBy.leaveBy)} for ${leaveBy.destination}`
                          : null,
                        actions: todayActions,
                        events: allSchedule,
                        spark: todaySpark(plan, today),
                        pulse: pulse
                          ? [
                              pulseSummary(pulse),
                              issContext(pulse.iss, settings.timezone),
                              pulse.ships ? `${pulse.ships.length} ships in the Bay (${pulse.ships.filter((x) => (x.speedKt ?? 0) >= 0.5).length} moving)` : "",
                            ]
                              .filter(Boolean)
                              .join(". ")
                          : undefined,
                        goals: goalLines,
                        desk: { review: desk.review.length, working: desk.working.length },
                        channels: channelsSummary(channelAgent.channels),
                        modules: moduleContextForIris(),
                        extras: (() => {
                          const tz = settings.timezone;
                          const schoolNames = [settings.schoolName].filter(Boolean) as string[];
                          const month = today.slice(0, 7);
                          const gym = gymDayFor(hub.routine ?? DEFAULT_ROUTINE, today);
                          return [
                            connected ? inboxContext(messages, tz, { schoolNames }) : "",
                            vantageDebriefContext(hub.vantageDebrief, today),
                            memosContext(hub.memos, tz, { schoolNames }),
                            moneyContext(
                              moneyMonth(hub.money, month),
                              new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }),
                              hub.revenueGoal,
                            ),
                            stocksContext(stocks),
                            gymContext({
                              workoutsThisWeek: Object.values(fitnessStatus.weekCounts).reduce((a, b) => a + b, 0),
                              target: 3,
                              loggedToday: Boolean(fitnessStatus.loggedToday),
                              next: gym ? { title: gym.plan.title, day: gym.plan.weekday, isToday: gym.isToday } : null,
                            }),
                            shoppingContext(shoppingItems),
                            teamOpsContextForAsk(),
                            gameFinishForAskExtra(),
                            shopifyContextForIris(shopifyStore),
                            tierAContextForIris(tierA),
                            revenueContextForIris(hub.money, today.slice(0, 7), hub.revenueOs, shopifyStore, sureSummary),
                            sureContextForIris(sureSummary),
                            medusaCommerceHintForIris(Boolean(shopifyStore?.configured)),
                            mayaCherryPickGuardForIris(),
                          ].filter(Boolean);
                        })(),
                      }),
    onOpenModule: focusModule,
  });

  useEffect(() => {
    if (activeModule === null) setIrisVoiceDeckOpen(false);
  }, [activeModule]);

  useEffect(() => {
    if (activeModule && (convo.active || convo.pendingGreeting)) setIrisVoiceDeckOpen(true);
  }, [activeModule, convo.active, convo.pendingGreeting]);

  const toggleIrisVoiceDeck = useCallback(() => {
    if (convo.active || convo.pendingGreeting) return;
    setIrisVoiceDeckOpen((o) => !o);
  }, [convo.active, convo.pendingGreeting]);

  const irisCinemaVisible =
    !moreOpen &&
    (convo.active ||
      convo.pendingGreeting ||
      (activeModule !== null && irisVoiceDeckOpen));

  const voicePersona = resolveVoicePersona(hudPrefs.voicePersona, {
    voiceDeckOpen: irisCinemaVisible,
    phaseActive: convo.phase !== "idle",
    focus: mode,
  });

  useEffect(() => {
    document.documentElement.dataset.voicePersona = voicePersona;
  }, [voicePersona]);

  useEffect(() => {
    document.documentElement.dataset.systemTier = systemStatus === "ok" ? "ok" : systemStatus;
  }, [systemStatus]);

  const orbitalHomeNav = activeModule === null;
  useEffect(() => {
    document.documentElement.dataset.orbNav = "true";
    document.documentElement.dataset.orbNavHome = orbitalHomeNav ? "true" : "false";
    return () => {
      delete document.documentElement.dataset.orbNav;
      delete document.documentElement.dataset.orbNavHome;
    };
  }, [orbitalHomeNav]);

  useEffect(() => {
    const sync = () => applyDeviceSkinDom(hudPrefs.deviceSkin, settings.timezone);
    sync();
    const id = window.setInterval(sync, 60_000);
    return () => {
      window.clearInterval(id);
      delete document.documentElement.dataset.deviceSkin;
      delete document.documentElement.dataset.deviceSkinActive;
    };
  }, [hudPrefs.deviceSkin, settings.timezone]);

  const todayIrisInline = activeModule === "today" && irisCinemaVisible;
  const mainScrollPad = !irisCinemaVisible
    ? "hud-with-orb-home"
    : todayIrisInline
      ? "hud-with-orb-home hud-with-iris-dock--today-inline"
      : "hud-with-orb-home hud-with-iris-dock";

  // Iris's ring: the centre of the HUD (tap to talk). Same ring in the full and compact core.
  const coreRing = (
    <CoreRing
      lines={coreLines}
      status={systemStatus}
      phase={convo.phase}
      replyTick={convo.replyTick}
      active={convo.active}
      waiting={convo.pendingGreeting}
      onActivate={convo.tap}
      askError={Boolean(convo.error)}
      kara={hudPrefs.combo135 && hudPrefs.karaOrb}
      particleViz={hudPrefs.combo135 ? hudPrefs.particleViz : "off"}
      orbRenderer={hudPrefs.combo135 ? hudPrefs.orbRenderer : "auto"}
      reactorSkin={hudPrefs.combo135 && hudPrefs.reactorSkin}
    />
  );

  const familyPurposeAppUrl =
    settings.familyPurposeNodeUrl?.trim() ||
    woodhouse?.nodes.find((n) => n.registryId === "family-purpose")?.baseUrl ||
    "";

  const ecsPanels = (
    <>
      <RoadmapPanel woodhouse={woodhouse} />
      <LogPanel timeline={todayTimeline} woodhouse={woodhouse} messages={messages} timeZone={settings.timezone} />
    </>
  );

  const renderModule = (id: HudModuleId) => {
    switch (id) {
      case "vitals":
        return (
          <>
            <VitalsPanel
              weather={weather}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              city={settings.city}
              fitness={fitnessStatus}
            />
            <Suspense fallback={<ModuleLoading />}>
              <LazyPulsePanel
                pulse={pulse}
                loading={pulseLoading}
                error={pulseError}
                onRetry={() => void reloadPulse()}
                city={settings.city}
                lat={settings.latitude}
                lon={settings.longitude}
                timeZone={settings.timezone}
                defaultOpen
              />
            </Suspense>
            {isSunday && weather?.week && <WeekWeatherPanel week={weather.week} city={settings.city} />}
          </>
        );
      case "inbox":
        return (
          <LazyInboxPanel
            messages={messages}
            unread={unread}
            loading={emailsLoading}
            error={emailsError}
            googleConnected={connected}
            timeZone={settings.timezone}
            onRefresh={() => void refreshEmails()}
            onConnectGoogle={() => void connect()}
            onOpenDrafts={() => focusModule("channels")}
            onAddTodo={(title) => add(title)}
          />
        );
      case "apps":
        return (
          <>
            <NetworkPanel
              woodhouse={woodhouse}
              loading={woodhouseLoading}
              error={woodhouseError}
              googleConnected={connected}
              onConnectGoogle={() => void connect()}
              onOpenTeam={() => focusModule("team")}
            />
            <EasySupplyStorePanel
              snapshot={shopifyStore}
              loading={shopifyLoading}
              error={shopifyError}
              onRetry={() => void reloadShopify()}
            />
          </>
        );
      case "team":
        return (
          <TeamPanel
            timeZone={settings.timezone}
            onOpenModule={focusModule}
            hub={hub}
            updateHub={updateHub}
            today={today}
            shopify={shopifyStore}
            onAskSpecialist={(id) => {
              const s = specialistById(id);
              if (!s) return;
              setIrisVoiceDeckOpen(true);
              convo.send(`Have ${s.name} ${s.delegateWhen.split(".")[0]}.`);
            }}
          />
        );
      case "today":
        return (
          <>
            <FamilyPurposeDebriefBanner
              mode={mode}
              timeZone={settings.timezone}
              woodhouse={woodhouse}
              familyPurposeAppUrl={familyPurposeAppUrl}
            />
            <LazyTodayCommandCenter
              moduleOnly
              settings={settings}
              weather={weather}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              leaveBy={leaveBy}
              tomorrowLeaveBy={tomorrowLeaveBy}
              bedtime={bedtime}
              eveningWrap={eveningWrap}
              eveningMode={eveningMode}
              displayName={displayName}
              modeLabel={DAY_MODE_LABEL[mode]}
              onBriefMe={voiceOut.supported ? briefMe : undefined}
              briefSpeaking={voiceOut.speaking}
              onStopBrief={voiceOut.stop}
              // Things that need you sit above the list; everything else goes below it.
              afterGreeting={
                <>
                  <Suspense fallback={null}>
                    <LazyTierAPanel
                      tierA={tierA}
                      patchTierA={patchTierA}
                      timeZone={settings.timezone}
                      onOpenChannels={() => focusModule("channels")}
                    />
                  </Suspense>
                  {isVantageMode(mode) && (
                    <VantageBriefingPanel
                      lines={vantage.lines}
                      spoken={vantage.spoken}
                      hub={hub}
                      updateHub={updateHub}
                      today={today}
                      timeZone={settings.timezone}
                      onAddTodo={(title) => add(title)}
                    />
                  )}
                  {overcommitment && <OvercommitmentBanner warning={overcommitment} />}
                  {showWindDown && <WindDownBanner bedtime={bedtime} timeZone={settings.timezone} />}
                </>
              }
              afterLists={
                <>
                  <SparkCard
                    plan={plan}
                    today={today}
                    onToggle={toggleSpark}
                    onShuffle={shuffleSpark}
                    onNote={noteSpark}
                    onOpenWorkshops={openCreativeWorkshops}
                  />
                  {showWeeklyReview && <WeeklyReview review={weeklyReview} />}
                  <OvernightDeltaBanner delta={overnightDelta} />
                  <InstallAppBanner />
                </>
              }
              unreadEmails={unread}
              onOpenInbox={() => focusModule("inbox")}
              onOpenVitals={() => focusModule("vitals")}
              pulseAlert={pulseUrgent ? pulseSummary(pulse!) : undefined}
              actions={todayActions}
              todayTimeline={todayTimeline}
              allSchedule={allSchedule}
              woodhouse={woodhouse}
              woodhouseLoading={woodhouseLoading}
              woodhouseError={woodhouseError}
              stocks={stocks}
              stocksLoading={stocksLoading}
              messages={messages}
              googleConnected={connected}
              fitnessLogs={fitnessLogs}
              onConnectGoogle={() => void connect()}
              onToggleTodo={toggle}
              onAddTodo={add}
              onLogWorkout={logWorkout}
              pendingTodos={pending}
              doneTodos={done}
              now={now}
              planTasks={planTaskMap}
              planGoals={planGoalMap}
              onTogglePlanTask={togglePlanTask}
              planDoneToday={planDoneToday}
              onDismissClaudeReminder={dismissClaudeReminder}
              irisTalk={
                todayIrisInline ? (
                  <IrisTalkBox
                    convo={convo}
                    googleConnected={connected}
                    onDismiss={() => setIrisVoiceDeckOpen(false)}
                  />
                ) : undefined
              }
            />
          </>
        );
      case "plan":
        return (
          <LazyPlanPanel
            key={planInitialTab ? `plan-${planInitialTab}` : isVantageMode(mode) ? "plan-year" : "plan-week"}
            initialTab={planInitialTab ?? (isVantageMode(mode) ? "year" : "week")}
            plan={plan}
            today={today}
            mode={mode}
            timeZone={settings.timezone}
            now={now}
            events={allSchedule}
            onTodayIds={new Set(todayPlanTasks.map((t) => t.id))}
            onToggleTask={togglePlanTask}
            onAddTask={addPlanTask}
            onRemoveTask={removePlanTask}
            onSetGoals={setPlanGoals}
            onSetHandoff={setHandoff}
            onSetBudget={setBudget}
            onResearchTask={onResearchTask}
            onDraftEmail={onDraftEmail}
          />
        );
      case "research":
        return (
          <LazyBusinessResearcherPanel
            googleConnected={connected}
            loading={bizResearch.loading}
            error={bizResearch.error}
            last={bizResearch.last}
            onConnectGoogle={() => void connect()}
            onResearch={(q, a, t) => runBusinessResearch(q, a, undefined, t)}
          />
        );
      case "hub":
        return (
          <LazyHubPanel
            key={`hub-${mode}`}
            hub={hub}
            update={updateHub}
            today={today}
            mode={mode}
            timeZone={settings.timezone}
            googleConnected={connected}
            onConnectGoogle={() => void connect()}
            onAddTodo={(title) => add(title)}
            onLogWorkout={logWorkout}
            workoutLoggedToday={fitnessLogs.some((l) => l.date === today)}
            stocks={stocks}
            stocksLoading={stocksLoading}
            stocksError={stocksError}
            onRefreshStocks={() => void refreshStocks()}
            shopify={shopifyStore}
            onOpenModule={focusModule}
          />
        );
      case "meal":
        return (
          <LazyMealPrepPanel
            settings={settings}
            items={shoppingItems}
            onAdd={addShopping}
            onToggle={togglePantry}
            onRemove={removeShopping}
          />
        );
      case "ecs":
        return ecsPanels;
      case "channels":
        return (
          <LazyChannelsPanel
            state={channelAgent.channels}
            pending={channelAgent.pending}
            googleConnected={connected}
            accountEmail={accountEmail}
            onSaveChannel={channelAgent.saveChannel}
            onAddDraft={channelAgent.addDraft}
            onDiscardDraft={channelAgent.discardDraft}
            onSendDraft={channelAgent.sendDraft}
            onConnectGoogle={() => void connect()}
          />
        );
      default:
        return null;
    }
  };

  const homeMaxWidth =
    !activeModule && hudPrefs.combo135 ? "max-w-[1100px]" : activeModule ? "max-w-[1100px]" : "max-w-[560px] md:max-w-[720px]";

  const spark = todaySpark(plan, today);
  const sparkComplete = sparkDone(plan, today);
  const upcomingEvent = todayTimeline.find((ev) => Date.parse(ev.start) > now.getTime());
  const nextCalendar = upcomingEvent
    ? {
        title: upcomingEvent.title.slice(0, 40),
        timeLabel: new Intl.DateTimeFormat("en-US", {
          timeZone: settings.timezone,
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date(upcomingEvent.start)),
      }
    : null;
  const homeRevenueLine =
    mode === "school"
      ? null
      : (() => {
          const line = revenueOsBriefLine(hub.money, today.slice(0, 7), hub.revenueOs, shopifyStore);
          return line.length > 96 ? `${line.slice(0, 93)}…` : line;
        })();

  const upNext = (
    <UpNextPanel
      todos={pending}
      onToggle={toggle}
      spark={spark}
      sparkDone={sparkComplete}
      nextCalendar={nextCalendar}
      onOpenToday={() => focusModule("today")}
    />
  );

  const homeStatusStrip =
    !activeModule ? (
      <HudHomeStatusStrip settings={settings} leaveBy={leaveBy} irisTaskMode={convo.taskMode} />
    ) : null;

  const dailyStrip =
    !activeModule ? (
      <HudHomeDailyStrip
        settings={settings}
        mode={mode}
        focusChoice={focus.choice}
        leaveBy={leaveBy}
        unread={unread}
        urgent={urgentCount}
        dayPct={dayPct}
        irisTaskMode={convo.taskMode}
        revenueLine={homeRevenueLine}
        sparkTheme={spark?.theme}
        sparkDone={sparkComplete}
        claudeRemindersToday={todayTimeline.filter((e) => e.source === "claude-reminder").length}
        onOpenModule={focusModule}
        onBriefMe={voiceOut.supported ? briefMe : undefined}
      />
    ) : null;

  const homeCore = (
    <div className="relative w-full">
      <OrbNavigator
        orb={coreRing}
        gauges={gauges}
        active={activeModule}
        moreOpen={moreOpen}
        badges={badges}
        onSelect={onTab}
        onMore={() => setMoreOpen((o) => !o)}
        onIrisTap={convo.tap}
        irisPendingStart={convo.pendingGreeting}
        irisActive={convo.active}
      />
    </div>
  );

  return (
    <div
      className={`min-h-screen min-h-[100dvh] relative ${powerUp.activating ? "hud-activate" : ""}`}
      data-hud-skin={hudPrefs.combo135 && hudPrefs.reactorSkin ? "reactor" : undefined}
    >
      {powerUp.booting ? (
        <PowerUpScreen
          onExit={powerUp.activate}
          onDone={powerUp.finish}
          checks={[
            { label: "Weather", ready: Boolean(weather) },
            { label: "Google link", ready: connected },
            { label: "Systems", ready: Boolean(woodhouse) && systemStatus !== "offline" },
            { label: "Voice", ready: voiceOut.supported },
          ]}
        />
      ) : null}
      <div className="hud-vignette" aria-hidden />
      <div className="hud-scanline" aria-hidden />
      <HudHeader
        timeZone={settings.timezone}
        status={systemStatus}
        alerts={urgentCount}
        operator={displayName ? displayName.slice(0, 1).toUpperCase() + "." : "E."}
        focusChoice={focus.choice}
        onFocusChoice={focus.choose}
        irisTaskMode={convo.taskMode}
        moduleOpen={activeModule !== null}
        irisVoiceDeckOpen={irisCinemaVisible}
        onIrisVoiceToggle={activeModule ? toggleIrisVoiceDeck : undefined}
        onIrisTap={convo.tap}
        irisPendingStart={convo.pendingGreeting}
        irisActive={convo.active}
      />

      <main className={`mx-auto px-4 py-4 space-y-4 ${mainScrollPad} ${homeMaxWidth}`}>
        {activeModule ? (
          <>
            <div className="sticky top-0 z-20 -mx-1 mb-2 pt-1 pb-2 bg-gradient-to-b from-black via-black/90 to-transparent">
              <OrbNavigator
                variant="compact"
                orb={coreRing}
                gauges={gauges}
                active={activeModule}
                moreOpen={moreOpen}
                badges={badges}
                onSelect={onTab}
                onMore={() => setMoreOpen((o) => !o)}
                onIrisTap={convo.tap}
                irisPendingStart={convo.pendingGreeting}
                irisActive={convo.active}
              />
            </div>
            <GlassModule
              id={activeModule}
              systemStatus={systemStatus}
              onClose={closeModule}
              animateEntry={animateModuleEntry}
            >
              <Suspense fallback={<ModuleLoading />} key={activeModule}>
                {renderModule(activeModule)}
              </Suspense>
            </GlassModule>
          </>
        ) : hudPrefs.combo135 ? (
          <>
            <HudHomeCommandDeck
              settings={settings}
              leaveBy={leaveBy}
              unread={unread}
              urgent={urgentCount}
              dayPct={dayPct}
              woodhouse={woodhouse}
              irisTaskMode={convo.taskMode}
              onOpenModule={focusModule}
              core={homeCore}
              upNext={upNext}
            />
            <div className="space-y-4 lg:hidden">
              {dailyStrip}
              {homeStatusStrip}
              {homeCore}
              {!irisCinemaVisible ? <ConversationCaptions convo={convo} googleConnected={connected} /> : null}
              <UrgentLine items={urgentItems} />
              {upNext}
            </div>
            <div className="hidden lg:block space-y-4">
              {!irisCinemaVisible ? <ConversationCaptions convo={convo} googleConnected={connected} /> : null}
              <UrgentLine items={urgentItems} />
            </div>
            <FamilyPurposeDebriefBanner
              mode={mode}
              timeZone={settings.timezone}
              woodhouse={woodhouse}
              familyPurposeAppUrl={familyPurposeAppUrl}
            />
          </>
        ) : (
          <>
            {dailyStrip}
            {homeStatusStrip}
            {homeCore}
            {!irisCinemaVisible ? <ConversationCaptions convo={convo} googleConnected={connected} /> : null}
            <UrgentLine items={urgentItems} />
            {upNext}
            <FamilyPurposeDebriefBanner
              mode={mode}
              timeZone={settings.timezone}
              woodhouse={woodhouse}
              familyPurposeAppUrl={familyPurposeAppUrl}
            />
          </>
        )}
      </main>

      <IrisDock
        show={irisCinemaVisible}
        inlineOnDesktopToday={todayIrisInline}
        convo={convo}
        googleConnected={connected}
        onDismiss={activeModule ? () => setIrisVoiceDeckOpen(false) : undefined}
      />

      <MoreSheet
        open={moreOpen}
        badges={badges}
        onPick={focusModule}
        onClose={() => withTransition(() => setMoreOpen(false))}
        irisDockVisible={irisCinemaVisible}
      />
      {/* Module shortcuts live on the orb ring (OrbNavigator), not a bottom tab bar. */}

      <MorningRitualModal
        settings={settings}
        fitness={fitnessStatus}
        leaveBy={leaveBy}
        onLogWorkout={logWorkout}
      />

      <SettingsDrawer
        settings={settings}
        googleConnected={connected}
        accountEmail={accountEmail}
        googleConnectionError={connectionError}
        push={push}
        onSaveCity={async (city) => {
          setError(null);
          return updateCity(city);
        }}
        onSaveWoodhouseNodes={(nodes) => {
          persist({ ...settings, woodhouseNodes: nodes });
        }}
        commuteStatus={
          !settings.useLiveCommute
            ? "Live traffic is off. Leave-by uses your usual minutes."
            : commute.configured === false
              ? "Live traffic needs GOOGLE_MAPS_API_KEY in Netlify. Until then, leave-by uses your usual minutes."
              : commute.hasAddresses === false
                ? "Add both addresses and save, and the server will check traffic on school mornings."
                : commute.live
                  ? `Last live check: ${commute.live.minutes} min at ${new Date(commute.live.fetchedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: settings.timezone })}${commute.usingLive ? " (in use now)" : ""}. Checked every 15 min on school mornings.`
                  : "The server checks traffic every 15 minutes on school mornings."
        }
        onRefreshCommute={() => void commute.refresh()}
        onSaveCommute={(patch) => {
          persist({ ...settings, ...patch });
        }}
        onSaveNotifications={async (patch) => {
          persist({ ...settings, ...patch });
          if (patch.pushNotificationsEnabled) {
            await push.enable();
          }
        }}
        onConnectGoogle={() => void connect()}
        onDisconnectGoogle={() => void disconnect()}
        saving={saving}
        error={error}
        hudPrefs={hudPrefs}
        onHudPrefs={updateHudPrefs}
      />
    </div>
  );
}
