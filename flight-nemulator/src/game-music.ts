/** Procedural flight bed — CC0-safe (no licensed tracks). Inspired by open-world soar / GTA-at-altitude. */

export type FlightMusicId = 'off' | 'skyline' | 'hero-pulse' | 'orbit';

export const FLIGHT_STATIONS: { id: FlightMusicId; label: string }[] = [
  { id: 'off', label: 'Music off' },
  { id: 'skyline', label: 'Skyline cruise' },
  { id: 'hero-pulse', label: 'Hero pulse' },
  { id: 'orbit', label: 'Orbit ambient' }
];

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let nodes: AudioNode[] = [];
let station: FlightMusicId = 'skyline';
let playing = false;
let musicVolume = 0.42;

function ensureCtx(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    return ctx;
  } catch {
    return null;
  }
}

function stopNodes(): void {
  for (const n of nodes) {
    try {
      if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
        (n as OscillatorNode).stop();
      }
      n.disconnect();
    } catch {
      /* */
    }
  }
  nodes = [];
}

function addOsc(
  c: AudioContext,
  type: OscillatorType,
  freq: number,
  gain: number,
  dest: AudioNode
): void {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  o.connect(g);
  g.connect(dest);
  o.start();
  nodes.push(o, g);
}

function buildStation(c: AudioContext, id: FlightMusicId, bus: GainNode): void {
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = id === 'hero-pulse' ? 920 : id === 'orbit' ? 520 : 720;
  filter.Q.value = 0.6;
  filter.connect(bus);
  nodes.push(filter);

  const lfo = c.createOscillator();
  lfo.frequency.value = id === 'hero-pulse' ? 0.18 : 0.05;
  const lfoG = c.createGain();
  lfoG.gain.value = id === 'hero-pulse' ? 90 : 24;
  lfo.connect(lfoG);
  lfoG.connect(filter.frequency);
  lfo.start();
  nodes.push(lfo, lfoG);

  if (id === 'skyline') {
    addOsc(c, 'sine', 49, 0.05, filter);
    addOsc(c, 'triangle', 73.4, 0.03, filter);
    addOsc(c, 'sine', 98, 0.018, filter);
  } else if (id === 'hero-pulse') {
    addOsc(c, 'sawtooth', 55, 0.014, filter);
    addOsc(c, 'square', 110, 0.01, filter);
    addOsc(c, 'sine', 165, 0.012, filter);
  } else if (id === 'orbit') {
    addOsc(c, 'sine', 41.2, 0.055, filter);
    addOsc(c, 'triangle', 61.7, 0.028, filter);
    addOsc(c, 'sine', 82.4, 0.015, filter);
  }
}

function applyGain(): void {
  if (!masterGain || !ctx) return;
  masterGain.gain.setTargetAtTime(
    playing && station !== 'off' ? musicVolume : 0,
    ctx.currentTime,
    0.15
  );
}

export function unlockFlightMusic(): void {
  const c = ensureCtx();
  if (!c) return;
  if (c.state === 'suspended') void c.resume();
  if (playing) return;
  void startFlightMusic(station === 'off' ? 'skyline' : station);
}

export function startFlightMusic(next: FlightMusicId): void {
  const c = ensureCtx();
  if (!c || !masterGain) return;
  if (c.state === 'suspended') void c.resume();
  station = next;
  stopNodes();
  playing = next !== 'off';
  if (next !== 'off') buildStation(c, next, masterGain);
  applyGain();
}

export function setFlightMusicVolume(v: number): void {
  musicVolume = Math.max(0, Math.min(1, v));
  applyGain();
}

export function getFlightMusicState(): { station: FlightMusicId; playing: boolean; label: string } {
  const label = FLIGHT_STATIONS.find((x) => x.id === station)?.label ?? 'Music';
  return { station, playing: playing && station !== 'off', label };
}

/** Ramp bed down while boosting (GTA swoop feel). */
export function duckFlightMusic(duck: boolean, dt: number): void {
  if (!masterGain || !ctx || !playing || station === 'off') return;
  const target = duck ? musicVolume * 0.35 : musicVolume;
  masterGain.gain.setTargetAtTime(target, ctx.currentTime, Math.max(0.05, dt));
}