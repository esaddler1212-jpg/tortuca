import type { ReactNode } from "react";

/** Shared module chrome: loading and empty states (P5). */
export function HudModuleLoading({ label = "Loading module" }: { label?: string }) {
  return (
    <div className="flex min-h-[120px] flex-col items-center justify-center gap-3 py-10" role="status" aria-live="polite">
      <div className="h-1 w-24 overflow-hidden rounded-full bg-[rgb(var(--accent-950)/0.8)]">
        <div className="h-full w-1/2 animate-pulse bg-[rgb(var(--accent-400)/0.75)]" />
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[rgb(var(--accent-400)/0.6)]">{label}…</p>
    </div>
  );
}

export function HudModuleEmpty({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-md border border-[rgb(var(--accent-400)/0.2)] bg-[rgb(var(--accent-950)/0.25)] px-4 py-8 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[rgb(var(--accent-300)/0.75)]">{title}</p>
      {hint ? <p className="mt-2 text-sm leading-relaxed text-[rgb(var(--accent-100)/0.7)]">{hint}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}