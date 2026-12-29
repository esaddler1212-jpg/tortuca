/** How Iris picks Filament (Kara) vs Dust on each viewport (O3 hybrid). */

export type OrbRendererPref = "auto" | "filament" | "dust";

export function resolveOrbCore(
  pref: OrbRendererPref,
  wide: boolean,
  karaEnabled: boolean,
): { useDustCore: boolean; showKara: boolean } {
  if (pref === "dust") return { useDustCore: true, showKara: false };
  if (pref === "filament") return { useDustCore: false, showKara: karaEnabled };
  if (wide) return { useDustCore: true, showKara: false };
  return { useDustCore: false, showKara: karaEnabled };
}