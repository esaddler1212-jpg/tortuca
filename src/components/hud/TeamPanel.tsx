import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import type { HudModuleId } from "../../../shared/hudModules";
import { moduleLabel } from "../../../shared/hudModules";
import {
  IRIS_CAPTAIN,
  IRIS_TEAM,
  specialistById,
  specialistLabel,
  type IrisSpecialistId,
} from "../../../shared/irisTeam";
import { formatDelegateAgo, readLastDelegate, teamEfficiencySummary, readDelegateHistory, type IrisDelegateLog } from "../../../shared/irisTeamActivity";
import type { WeeklyAuditReport } from "../../../shared/weeklyAuditor";
import { useWeeklyAudit } from "../../hooks/useWeeklyAudit";
import { gameFinishStatus, gameFinishTeamSummary } from "../../lib/gameFinishContext";
import {
  GAME_STUDIO_AGENTS,
  formatGameFinishPercent,
  gameFinishProgress,
  sliceById,
} from "../../../shared/gameFinishProgram";
import {
  VANTAGEGAMES_DEVELOPER_GROUP,
  defaultDeveloperReport,
  type GameDeveloperId,
} from "../../../shared/gameStudioDevelopers";
import { activeTaskFor } from "../../../shared/gameStudioTasks";
import { gameStudioTasks } from "../../lib/gameFinishContext";
import type { HubState } from "../../../shared/hub";
import type { ShopifyStoreSnapshot } from "../../../shared/shopify";
import { RevenueOsPanel } from "../RevenueOsPanel";
import { authHeaders, ensureSession } from "../../lib/google";

interface Props {
  timeZone: string;
  onOpenModule: (id: HudModuleId) => void;
  onAskSpecialist?: (id: IrisSpecialistId) => void;
  hub?: HubState;
  updateHub?: (fn: (h: HubState) => HubState) => void;
  today?: string;
  shopify?: ShopifyStoreSnapshot | null;
}

export function TeamPanel({ timeZone, onOpenModule, onAskSpecialist, hub, updateHub, today, shopify }: Props) {
  const [last, setLast] = useState<IrisDelegateLog | null>(() => readLastDelegate());
  const [recent, setRecent] = useState<IrisDelegateLog[]>(() => readDelegateHistory().slice(0, 8));
  const [ops, setOps] = useState(() => teamEfficiencySummary(readDelegateHistory()));
  const { report: weeklyAudit, loading: weeklyLoading } = useWeeklyAudit();

  useEffect(() => {
    const sync = () => {
      const hist = readDelegateHistory();
      setLast(readLastDelegate());
      setRecent(hist.slice(0, 8));
      setOps(teamEfficiencySummary(hist));
    };
    sync();
    window.addEventListener("storage", sync);
    const id = window.setInterval(sync, 4000);
    return () => {
      window.removeEventListener("storage", sync);
      window.clearInterval(id);
    };
  }, []);

  return (
    <section className="panel-hud p-5 space-y-5">
      <div>
        <p className="hud-label flex items-center gap-2">
          <Users className="h-4 w-4" aria-hidden /> Iris team
        </p>
        <p className="text-sm text-alfred-mist mt-1">
          One specialist owns each module; they report to Iris, and Iris reports to you in one voice.
        </p>
      </div>

      {/* Org chart */}
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="rounded-md border border-alfred-gold/40 bg-amber-950/20 px-4 py-2 text-center">
          <p className="font-mono text-[10px] uppercase tracking-widest text-alfred-gold/70">You</p>
          <p className="font-display text-sm text-alfred-cream">E</p>
        </div>
        <div className="h-6 w-px bg-cyan-400/30" aria-hidden />
        <div
          className="rounded-lg border border-cyan-400/35 bg-cyan-950/25 px-5 py-3 text-center"
          style={{ boxShadow: "0 0 28px rgb(34 211 238 / 0.12)" }}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400/70">{IRIS_CAPTAIN.title}</p>
          <p className="font-display text-lg text-cyan-100">{IRIS_CAPTAIN.name}</p>
          <p className="text-[11px] text-cyan-100/60 mt-1">Scout, Scribe, Ledger, Courier, Navigator &amp; Woodhouse on delegate</p>
        </div>
        <div className="relative mt-2 w-full max-w-md">
          <div className="absolute left-1/2 top-0 h-px w-[72%] -translate-x-1/2 bg-cyan-400/25" aria-hidden />
          <ul className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-3 lg:grid-cols-5">
            {IRIS_TEAM.map((s) => (
              <li key={s.id} className="relative flex flex-col items-center">
                <div className="absolute -top-4 left-1/2 h-4 w-px bg-cyan-400/20" aria-hidden />
                <SpecialistCard specialist={s.id} onOpenModule={onOpenModule} onAskSpecialist={onAskSpecialist} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {hub && updateHub && today ? (
        <RevenueOsPanel hub={hub} update={updateHub} today={today} shopify={shopify} compact onOpenModule={onOpenModule} />
      ) : null}

      {ops && !ops.includes("no specialist delegates") ? (
        <div className="rounded-md border border-indigo-400/25 bg-indigo-950/20 px-3 py-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-indigo-300/70">Woodhouse · duplicate guard</p>
          <p className="text-xs text-cyan-50/90 mt-1 leading-relaxed">{ops.replace(/^Iris team ops \(Woodhouse\):\s*/, "")}</p>
        </div>
      ) : null}

      <WeeklyAuditorCard report={weeklyAudit} loading={weeklyLoading} timeZone={timeZone} />

      <GameStudioCard />

      <PlaybookPendingCard />

      <FleetAndOperatorDetails />

      {last ? (
        <div className="rounded-md border border-cyan-400/25 bg-black/35 px-3 py-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-400/60">Last delegate</p>
          <p className="text-sm text-cyan-50/95 mt-1">
            <span style={{ color: specialistById(last.specialist)?.color }}>{specialistLabel(last.specialist)}</span>
            {" → Iris · "}
            <span className="text-cyan-400/70">{formatDelegateAgo(last.at, timeZone)}</span>
          </p>
          {last.task ? <p className="text-xs text-alfred-mist mt-1 line-clamp-2">&ldquo;{last.task}&rdquo;</p> : null}
          {last.report ? (
            <p className="text-xs text-cyan-100/80 mt-2 line-clamp-3 border-t border-cyan-400/10 pt-2">{last.report}</p>
          ) : null}
        </div>
      ) : (
        <p className="text-xs text-alfred-mist font-mono">No delegates yet — try &ldquo;Iris, have Scout research…&rdquo;</p>
      )}

      {recent.length > 1 ? (
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-400/50 mb-2">Recent activity</p>
          <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {recent.map((e) => (
              <li key={`${e.specialist}-${e.at}`} className="rounded border border-cyan-400/10 bg-black/20 px-2 py-1.5 text-xs">
                <span className="font-mono" style={{ color: specialistById(e.specialist)?.color }}>
                  {specialistLabel(e.specialist)}
                </span>
                <span className="text-cyan-400/50"> · {formatDelegateAgo(e.at, timeZone)}</span>
                {e.task ? <p className="text-alfred-mist line-clamp-1 mt-0.5">&ldquo;{e.task}&rdquo;</p> : null}
                {e.report ? <p className="text-cyan-100/70 line-clamp-2 mt-0.5">{e.report}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-400/50">Voice examples</p>
        <ul className="text-xs text-alfred-mist space-y-1 list-disc pl-4">
          <li>Open the team</li>
          <li>Ask Ledger what&apos;s on Today</li>
          <li>Have Courier summarize unread mail</li>
          <li>What does Sentinel see on Pulse?</li>
          <li>Ask Woodhouse if we&apos;re duplicating work</li>
          <li>Have Scout brief me on Bay Area doc sponsors</li>
        </ul>
      </div>
    </section>
  );
}

function FleetAndOperatorDetails() {
  return (
    <details className="rounded-md border border-cyan-400/15 bg-black/25 px-3 py-2 group">
      <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-wider text-cyan-400/60 list-none flex items-center justify-between gap-2">
        <span>Fleet &amp; operator shortcuts</span>
        <span className="text-cyan-400/40 group-open:rotate-180 transition-transform" aria-hidden>
          ▾
        </span>
      </summary>
      <div className="mt-2 space-y-3 text-xs text-alfred-mist leading-relaxed">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300/70 mb-1">JARVIS stacks</p>
          <ul className="list-disc pl-4 space-y-0.5">
            <li>
              <strong className="text-cyan-100/90">Iris PWA</strong> — chief of staff (this app)
            </li>
            <li>
              <a href="https://github.com/isair/jarvis" className="text-cyan-400/80 hover:underline" target="_blank" rel="noopener noreferrer">
                isair/jarvis
              </a>{" "}
              — Mac room voice (`npm run jarvis-isair:bootstrap`)
            </li>
            <li>
              <code className="text-cyan-400/55">jarvis-os-v2</code> — Gemini desktop experiment
            </li>
            <li>
              <code className="text-cyan-400/55">alfred-jarvis</code> — OpenJarvis on the iMac
            </li>
          </ul>
        </div>
        <div className="border-t border-cyan-400/10 pt-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300/70">Mac / VPS</p>
          <ul className="mt-1 space-y-0.5 font-mono text-[11px] text-cyan-100/85">
            <li>
              <code>npx worldmonitor</code> — terminal situational dashboard
            </li>
            <li>
              <code>npm run jarvis-isair:bootstrap</code> — local voice Jarvis
            </li>
            <li>
              Self-host WM: <code>docs/SERVER_PLAN.md</code> · <code>WORLDMONITOR_MCP_URL</code>
            </li>
          </ul>
        </div>
      </div>
    </details>
  );
}

function PlaybookPendingCard() {
  const [pending, setPending] = useState<Array<{ id: string; fact: string; source: string }>>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureSession();
        const res = await fetch("/api/user-data", { headers: authHeaders() });
        if (!res.ok) return;
        const data = (await res.json()) as { irisPlaybookPending?: Array<{ id: string; fact: string; source: string }> };
        if (!cancelled) setPending(data.irisPlaybookPending ?? []);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const act = async (id: string, action: "accept" | "dismiss") => {
    await ensureSession();
    const res = await fetch("/api/iris-playbook-pending", {
      method: "POST",
      headers: { ...authHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    if (res.ok) setPending((p) => p.filter((x) => x.id !== id));
  };

  if (!pending.length) return null;
  return (
    <div className="rounded-md border border-amber-400/30 bg-amber-950/20 px-3 py-2 space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300/80">Playbook proposals</p>
      <ul className="space-y-2">
        {pending.map((p) => (
          <li key={p.id} className="text-xs text-amber-50/90">
            <p className="line-clamp-3">{p.fact}</p>
            <p className="text-[10px] text-amber-200/50 mt-0.5">{p.source}</p>
            <div className="flex gap-2 mt-1.5">
              <button type="button" className="btn-ghost text-[10px] px-2 py-0.5" onClick={() => void act(p.id, "accept")}>
                Remember
              </button>
              <button type="button" className="btn-ghost text-[10px] px-2 py-0.5" onClick={() => void act(p.id, "dismiss")}>
                Dismiss
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GameStudioCard() {
  const status = gameFinishStatus();
  const reports = status.reports.slice(0, 3);
  const prog = gameFinishProgress(status);
  return (
    <div className="rounded-md border border-violet-400/25 bg-violet-950/20 px-3 py-2 space-y-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-violet-300/70">Game studio → Iris</p>
      <p className="text-xs text-violet-50/90">{gameFinishTeamSummary()}</p>
      <p className="text-[11px] text-violet-200/80">
        Sprint <span className="font-mono text-violet-300">{gameStudioTasks().sprintId}</span> — {gameStudioTasks().sprintGoal}
      </p>
      <div className="grid gap-1.5 text-[11px] text-violet-100/85" aria-label="Finish program progress">
        <p>
          <span className="text-violet-300/80">Overall</span> {prog.program.percent}% ({prog.program.done}/{prog.program.total})
        </p>
        <p>
          <span className="text-violet-300/80">Nightshift</span> {formatGameFinishPercent(prog.nightshift)}
        </p>
        <p>
          <span className="text-violet-300/80">Skyring</span> {formatGameFinishPercent(prog.skyring)}
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {GAME_STUDIO_AGENTS.map((a) => {
          const activeId = status.activeSlice?.[a.id];
          const slice = activeId ? sliceById(activeId) : undefined;
          return (
            <li key={a.id} className="rounded border border-violet-400/15 bg-black/25 px-2 py-1.5 text-xs">
              <p className="font-mono text-violet-200">{a.name}</p>
              <p className="text-alfred-mist line-clamp-2">{slice ? `Day ${slice.day}: ${slice.title}` : "—"}</p>
            </li>
          );
        })}
      </ul>
      {reports.length ? (
        <ul className="text-[11px] text-alfred-mist space-y-1 border-t border-violet-400/10 pt-2">
          {reports.map((r) => (
            <li key={`${r.at}-${r.sliceId}`} className="line-clamp-2">
              <span className="text-violet-200/90">{r.agent}</span> · {r.summary}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[11px] text-alfred-mist">Cloud agents log slices with npm run game-finish:report</p>
      )}
      <DeveloperGroupGrid
        nightshiftPct={prog.nightshift.percent}
        skyringPct={prog.skyring.percent}
        programPct={prog.program.percent}
      />
    </div>
  );
}

function statusTone(status: string): string {
  if (status === "on_track") return "text-emerald-300/90";
  if (status === "at_risk") return "text-amber-300/90";
  if (status === "behind") return "text-rose-300/90";
  return "text-violet-200/70";
}

function DeveloperGroupGrid({
  nightshiftPct,
  skyringPct,
  programPct,
}: {
  nightshiftPct: number;
  skyringPct: number;
  programPct: number;
}) {
  const pctFor = (id: GameDeveloperId) => {
    if (id === "nightshift") return nightshiftPct;
    if (id === "skyring") return skyringPct;
    if (id === "woodhouse" || id === "gatekeeper") return programPct;
    return programPct;
  };
  const taskFile = gameStudioTasks();
  const roster = VANTAGEGAMES_DEVELOPER_GROUP;
  return (
    <p className="border-t border-violet-400/10 pt-2 space-y-1.5">
      <span className="font-mono text-[10px] uppercase tracking-wider text-violet-300/60">
        Developer group · active tasks
      </span>
      <ul className="grid gap-1.5 sm:grid-cols-2 text-[10px] text-alfred-mist">
        {roster.map((d) => {
          const rep = defaultDeveloperReport(d, pctFor(d.id));
          const task = activeTaskFor(d.id, taskFile);
          return (
            <li key={d.id} className="rounded border border-violet-400/10 bg-black/20 px-2 py-1">
              <p className="text-violet-100/90 font-mono">{d.name}</p>
              <p className="text-[9px] uppercase tracking-wide text-violet-300/50">{d.title}</p>
              {task ? (
                <p className="text-violet-50/95 mt-0.5 line-clamp-3">
                  <span className="text-amber-200/90">Task:</span> {task.title}
                </p>
              ) : null}
              <p className={`${statusTone(rep.status)} mt-0.5 line-clamp-2`}>
                {rep.status.replace("_", " ")} — {rep.message}
              </p>
            </li>
          );
        })}
      </ul>
    </p>
  );
}

function WeeklyAuditorCard({
  report,
  loading,
  timeZone,
}: {
  report: WeeklyAuditReport | null;
  loading: boolean;
  timeZone: string;
}) {
  if (loading) {
    return <p className="text-xs text-alfred-mist font-mono animate-pulse">Loading weekly auditor…</p>;
  }
  if (!report?.at) {
    return (
      <div className="rounded-md border border-alfred-border/40 bg-black/25 px-3 py-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-alfred-gold/70">Weekly auditor</p>
        <p className="text-xs text-alfred-mist mt-1">Runs overnight Sunday→Monday. First report appears after the scheduled job.</p>
      </div>
    );
  }
  const statusColor =
    report.status === "ok" ? "text-emerald-400/90" : report.status === "degraded" ? "text-amber-300/90" : "text-red-300/90";
  return (
    <div className="rounded-md border border-alfred-gold/25 bg-amber-950/15 px-3 py-2 space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-wider text-alfred-gold/80">Weekly auditor · Woodhouse</p>
        <span className={`text-[10px] font-mono uppercase ${statusColor}`}>{report.status}</span>
      </div>
      <p className="text-xs text-cyan-50/90">{report.summary}</p>
      <p className="text-[10px] text-alfred-mist font-mono">
        Last run {formatDelegateAgo(report.at, timeZone)}
        {report.ci ? ` · CI ${report.ci.passed ? "passed" : "failed"}` : ""}
      </p>
      {report.suggestions.length > 0 ? (
        <ul className="text-xs text-alfred-mist space-y-1.5 list-disc pl-4 max-h-32 overflow-y-auto">
          {report.suggestions.slice(0, 4).map((s) => (
            <li key={s.title}>
              <span className="text-alfred-cream/90">{s.title}</span> — {s.body}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function SpecialistCard({
  specialist,
  onOpenModule,
  onAskSpecialist,
}: {
  specialist: IrisSpecialistId;
  onOpenModule: (id: HudModuleId) => void;
  onAskSpecialist?: (id: IrisSpecialistId) => void;
}) {
  const s = specialistById(specialist);
  if (!s) return null;
  return (
    <div className="w-full">
      <button
        type="button"
        className="hud-tile w-full text-left border-l-2 pl-2 transition hover:border-cyan-300/50"
        style={{ borderLeftColor: s.color }}
        onClick={() => onOpenModule(s.module)}
      >
        <p className="font-mono text-[10px] uppercase tracking-wide" style={{ color: s.color }}>
          {s.name}
        </p>
        <p className="text-[10px] text-cyan-100/75 leading-snug">{s.title}</p>
        <p className="text-[9px] text-cyan-400/45 mt-1">→ {moduleLabel(s.module)}</p>
      </button>
      {onAskSpecialist ? (
        <button
          type="button"
          className="mt-1 w-full text-[9px] font-mono uppercase tracking-wider text-cyan-400/60 hover:text-cyan-300"
          onClick={() => onAskSpecialist(specialist)}
        >
          Ask Iris
        </button>
      ) : null}
    </div>
  );
}
