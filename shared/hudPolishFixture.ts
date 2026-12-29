import type { GaugeInput } from "./hudGauges.ts";

const STORAGE_KEY = "iris-hud-polish-fixture";

/** Dev/screenshot seed — no Netlify calls required for ring metrics. */
export function hudPolishFixtureEnabledFromQuery(search: string): boolean {
  try {
    return new URLSearchParams(search).get("polish") === "1";
  } catch {
    return false;
  }
}

export function hudPolishFixtureActive(storedFlag: boolean, search = ""): boolean {
  return hudPolishFixtureEnabledFromQuery(search) || storedFlag;
}

export function persistHudPolishFixture(on: boolean): void {
  try {
    if (on) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function readHudPolishFixtureFlag(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function applyHudPolishGaugeInput(input: GaugeInput): GaugeInput {
  return {
    ...input,
    todosPending: 4,
    todosDone: 2,
    urgent: 2,
    unread: 5,
    temp: 72,
    aqi: 38,
    pulseUrgent: false,
    workouts: 2,
    workoutTarget: 3,
    monthDone: 4,
    monthTotal: 12,
    monthLabel: "DEC",
  };
}