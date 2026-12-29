import { useEffect, useState, type ReactNode } from "react";
import type { OrbRendererPref } from "../../../shared/hudOrbRenderer";
import type { HudPrefs, ParticleViz } from "../../lib/hudPrefs";
import type { VoicePersonaPref } from "../../lib/voicePersona";
import {
  IRIS_ROOM_BUFFER_KEY,
  IRIS_ROOM_CONTEXT_ENABLED_KEY,
  isRoomContextEnabled,
} from "../../lib/irisRoomContext";
import { DEVICE_SKIN_LABELS, type DeviceSkinPreset } from "../../lib/deviceSkin";

const VOICE: { id: VoicePersonaPref; label: string }[] = [
  { id: "auto", label: "Auto (Friday when voice is live)" },
  { id: "jarvis", label: "JARVIS — calm HUD" },
  { id: "friday", label: "FRIDAY — field ops energy" },
];

function PrefSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-md border border-alfred-border/50 px-3 py-3 space-y-2.5">
      <legend className="px-1 font-mono text-[10px] uppercase tracking-wider text-[rgb(var(--accent-400)/0.6)]">{title}</legend>
      {children}
    </fieldset>
  );
}

export function HudPrefsPanel({ prefs, onChange }: { prefs: HudPrefs; onChange: (patch: Partial<HudPrefs>) => void }) {
  const viz: ParticleViz[] = ["off", "orbits", "cortex", "strata"];
  const [roomCtx, setRoomCtx] = useState(false);
  useEffect(() => {
    setRoomCtx(isRoomContextEnabled());
  }, []);
  return (
    <div className="space-y-3">
      <PrefSection title="Layout · Combo HUD">
        <label className="flex items-center gap-2 text-sm text-alfred-mist">
          <input
            type="checkbox"
            checked={prefs.combo135}
            onChange={(e) => onChange({ combo135: e.target.checked })}
          />
          Reactor (phone) + Command deck (iPad) + Particle core
        </label>
        <label className="flex items-center gap-2 text-sm text-alfred-mist">
          <input
            type="checkbox"
            checked={prefs.reactorSkin}
            disabled={!prefs.combo135}
            onChange={(e) => onChange({ reactorSkin: e.target.checked })}
          />
          Stronger accent glow on phone gauges
        </label>
        <label className="flex items-center gap-2 text-sm text-alfred-mist">
          <input
            type="checkbox"
            checked={prefs.karaOrb}
            disabled={!prefs.combo135}
            onChange={(e) => onChange({ karaOrb: e.target.checked })}
          />
          K.A.R.A. filament orb (Original 01)
        </label>
        <label className="block text-xs text-alfred-mist" htmlFor="orb-renderer">
          Orb renderer (hybrid)
        </label>
        <select
          id="orb-renderer"
          className="input-field"
          value={prefs.orbRenderer}
          disabled={!prefs.combo135}
          onChange={(e) => onChange({ orbRenderer: e.target.value as OrbRendererPref })}
        >
          <option value="auto">Auto — Dust on iPad landscape, Filament on phone</option>
          <option value="filament">Filament everywhere (battery-friendly)</option>
          <option value="dust">Dust 3D everywhere (premium)</option>
        </select>
        <label className="block text-xs text-alfred-mist" htmlFor="particle-viz">
          Particle field inside Iris core
        </label>
        <select
          id="particle-viz"
          className="input-field"
          value={prefs.particleViz}
          disabled={!prefs.combo135}
          onChange={(e) => onChange({ particleViz: e.target.value as ParticleViz })}
        >
          {viz.map((v) => (
            <option key={v} value={v}>
              {v === "off" ? "Off" : v.charAt(0).toUpperCase() + v.slice(1)}
            </option>
          ))}
        </select>
      </PrefSection>

      <PrefSection title="Startup">
        <label className="flex items-center gap-2 text-sm text-alfred-mist">
          <input type="checkbox" checked={prefs.powerUp} onChange={(e) => onChange({ powerUp: e.target.checked })} />
          Power-up screen when I open the app
        </label>
      </PrefSection>

      <PrefSection title="Iris voice HUD">
        <label className="block text-xs text-alfred-mist" htmlFor="voice-persona">
          Persona (spoken tone when voice is live)
        </label>
        <select
          id="voice-persona"
          className="input-field"
          value={prefs.voicePersona}
          onChange={(e) => onChange({ voicePersona: e.target.value as VoicePersonaPref })}
        >
          {VOICE.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-alfred-mist/80">
          Task mode from Iris (deep focus vs. quick turns) appears in the header chip when active.
        </p>
      </PrefSection>

      <PrefSection title="Device color">
        <label className="block text-xs text-alfred-mist" htmlFor="device-skin">
          Match phone chrome
        </label>
        <select
          id="device-skin"
          className="input-field"
          value={prefs.deviceSkin}
          onChange={(e) => onChange({ deviceSkin: e.target.value as DeviceSkinPreset })}
        >
          {(Object.keys(DEVICE_SKIN_LABELS) as DeviceSkinPreset[]).map((id) => (
            <option key={id} value={id}>
              {DEVICE_SKIN_LABELS[id]}
            </option>
          ))}
        </select>
        <p className="text-xs text-alfred-mist/80 leading-relaxed">
          iPhone 17 orange tints the orb and HUD accents during the day; at night, Focus mode colors return. Change Focus in the header
          anytime — skin layers on top during daytime only.
        </p>
      </PrefSection>

      <PrefSection title="Privacy · Iris context">
        <label className="flex items-center gap-2 text-sm text-alfred-mist">
          <input
            type="checkbox"
            checked={roomCtx}
            onChange={(e) => {
              const on = e.target.checked;
              setRoomCtx(on);
              try {
                localStorage.setItem(IRIS_ROOM_CONTEXT_ENABLED_KEY, on ? "1" : "0");
                if (!on) localStorage.removeItem(IRIS_ROOM_BUFFER_KEY);
              } catch {
                /* storage unavailable */
              }
            }}
          />
          Share recent transcript lines with Iris (room context)
        </label>
        <p className="text-xs text-alfred-mist/80 leading-relaxed">
          When on, the last few spoken lines stay on this device and are sent with your next ask so Iris can follow
          nearby conversation. Never stores secrets — same safeFact rules as memory. Toggle off anytime to clear the buffer.
        </p>
      </PrefSection>

      <p className="text-xs text-alfred-mist/80">
        Ultron-style brackets appear only when system status is degraded or offline. Lantern daily ritual:{" "}
        <code className="text-alfred-cream/90">gods-eye/LANTERN_RITUAL.md</code>
      </p>
    </div>
  );
}