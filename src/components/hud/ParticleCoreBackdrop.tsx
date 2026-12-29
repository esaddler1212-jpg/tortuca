import type { ParticleViz } from "../../lib/hudPrefs";

/** Accent particle field — mounted inside `CoreRing` (Settings → particle viz). */
export function ParticleCoreBackdrop({
  viz,
  embedded,
}: {
  viz: ParticleViz;
  /** Tighter mask when clipped to the Iris core disc. */
  embedded?: boolean;
}) {
  if (viz === "off") return null;
  const skin =
    viz === "orbits"
      ? "particle-orbits"
      : viz === "cortex"
        ? "particle-cortex"
        : "particle-strata";
  return (
    <div
      className={`particle-core pointer-events-none absolute inset-0 overflow-hidden ${skin} ${embedded ? "particle-core--embedded" : ""}`}
      aria-hidden
    >
      <div className="particle-dots absolute inset-0" />
    </div>
  );
}
