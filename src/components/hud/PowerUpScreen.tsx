import { useEffect, useState } from "react";

export interface PowerUpCheck {
  label: string;
  ready: boolean;
}

const ONLINE_MS = 1900;
const EXIT_MS = 2700;
const FADE_MS = 450;
const REDUCED_EXIT_MS = 700;

const CENTER = { transformOrigin: "200px 200px" };
const TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

/** Full-screen "arc reactor" start-up shown over the HUD while it loads. Tap to skip. */
export function PowerUpScreen({
  checks,
  onExit,
  onDone,
}: {
  checks: PowerUpCheck[];
  /** The screen starts fading: time for the HUD underneath to come alive. */
  onExit: () => void;
  onDone: () => void;
}) {
  const [stage, setStage] = useState<"boot" | "online" | "exit">("boot");

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const online = window.setTimeout(() => setStage("online"), reduced ? 0 : ONLINE_MS);
    const exit = window.setTimeout(() => setStage("exit"), reduced ? REDUCED_EXIT_MS : EXIT_MS);
    return () => {
      window.clearTimeout(online);
      window.clearTimeout(exit);
    };
  }, []);

  useEffect(() => {
    if (stage !== "exit") return;
    onExit();
    const done = window.setTimeout(onDone, FADE_MS);
    return () => window.clearTimeout(done);
  }, [stage, onExit, onDone]);

  const online = stage !== "boot";

  return (
    <button
      type="button"
      autoFocus
      onClick={() => setStage("exit")}
      aria-label="Iris is powering up. Tap to skip."
      className={`power-up fixed inset-0 z-[70] flex w-full cursor-pointer flex-col items-center justify-center gap-[3vh] overflow-hidden bg-black text-cyan-400 outline-none transition-all ease-out ${
        stage === "exit" ? "pointer-events-none scale-110 opacity-0" : "scale-100 opacity-100"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
    >
      <svg viewBox="0 0 400 400" className="h-[min(72vw,42vh)] w-[min(72vw,42vh)] fill-none" aria-hidden>
        <g className="power-up-fade" style={{ animationDelay: "0.5s" }}>
          <g className="animate-hud-spin" style={{ ...CENTER, animationDuration: online ? "8s" : "3s" }}>
            <circle cx="200" cy="200" r="188" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="10 8" />
          </g>
        </g>
        <circle className="power-up-draw" cx="200" cy="200" r="168" pathLength="100" stroke="currentColor" strokeWidth="1.5" style={{ animationDelay: "0.05s" }} />
        <g className="animate-hud-spin" style={{ ...CENTER, animationDuration: "5s", animationDirection: "reverse" }}>
          {[0, 120, 240].map((deg) => (
            <circle
              key={deg}
              className="power-up-arc"
              cx="200"
              cy="200"
              r="146"
              pathLength="100"
              stroke="currentColor"
              strokeWidth="10"
              strokeOpacity="0.75"
              transform={`rotate(${deg} 200 200)`}
              style={{ animationDelay: `${0.35 + deg / 600}s` }}
            />
          ))}
        </g>
        {TICKS.map((deg, i) => (
          <line
            key={deg}
            className="power-up-fade"
            x1="200"
            y1="76"
            x2="200"
            y2="92"
            stroke="currentColor"
            strokeWidth="3"
            transform={`rotate(${deg} 200 200)`}
            style={{ animationDelay: `${0.4 + i * 0.03}s` }}
          />
        ))}
        <circle className="power-up-draw" cx="200" cy="200" r="86" pathLength="100" stroke="currentColor" strokeWidth="3" style={{ animationDelay: "0.8s" }} />
        <circle className="power-up-ignite" cx="200" cy="200" r="46" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="3" style={CENTER} />
        <circle className="power-up-ignite" cx="200" cy="200" r="20" fill="currentColor" style={CENTER} />
        {online ? <circle className="animate-hud-burst" cx="200" cy="200" r="118" stroke="currentColor" strokeWidth="5" style={CENTER} /> : null}
      </svg>

      <span className="block text-center">
        <span className="hud-glow-text block font-display text-3xl tracking-[0.4em] text-cyan-100">IRIS</span>
        <span className="mt-1 block font-mono text-xs uppercase tracking-[0.35em]" role="status">
          {online ? "Online" : "Powering up"}
        </span>
      </span>

      <span className="block w-56 font-mono text-[11px] uppercase tracking-wider">
        {checks.map((c, i) => (
          <span key={c.label} className="power-up-fade flex justify-between" style={{ animationDelay: `${0.5 + i * 0.3}s` }}>
            <span className="text-cyan-400/60">{c.label}</span>
            <span className={c.ready ? "text-cyan-200" : "text-cyan-400/40"}>{c.ready ? "Online" : "Standby"}</span>
          </span>
        ))}
        <span className="hud-bar mt-3 block">
          <span className="power-up-bar w-full" style={{ animationDuration: `${ONLINE_MS}ms` }} />
        </span>
      </span>

      <span className="absolute bottom-[calc(16px+env(safe-area-inset-bottom))] font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-400/40">
        Tap to skip
      </span>
    </button>
  );
}
