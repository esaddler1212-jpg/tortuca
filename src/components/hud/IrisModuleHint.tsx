import { Mic } from "lucide-react";

/** Short Iris voice examples at the bottom of module panels. */
export function IrisModuleHint({ title = "Ask Iris", lines }: { title?: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <div className="rounded-md border border-[rgb(var(--accent-400)/0.18)] bg-[rgb(var(--accent-950)/0.2)] px-3 py-2.5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-[rgb(var(--accent-400)/0.65)] flex items-center gap-1.5">
        <Mic className="h-3 w-3" aria-hidden /> {title}
      </p>
      <ul className="mt-1.5 space-y-1 text-xs text-alfred-mist list-disc pl-4">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}