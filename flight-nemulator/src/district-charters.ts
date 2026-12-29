import { DISTRICTS } from './districts';
import { HERO_ROSTER } from './hero-roster';

/** Fortnite-style: district = level with a charter roster (homage heroes based there). */
export function charterCodenamesForDistrict(districtId: string, max = 4): string[] {
  return HERO_ROSTER.filter((h) => h.districtId === districtId)
    .map((h) => h.codename)
    .slice(0, max);
}

export function charterHeroIdsForDistrict(districtId: string, max = 6): string[] {
  return HERO_ROSTER.filter((h) => h.districtId === districtId)
    .map((h) => h.id)
    .slice(0, max);
}

export function districtLevelLabel(districtId: string | null): string | null {
  if (!districtId) return null;
  const spec = DISTRICTS.find((d) => d.id === districtId);
  if (!spec) return null;
  return spec.label;
}

export function districtCharterHudLine(districtId: string | null): string | null {
  if (!districtId) return null;
  const spec = DISTRICTS.find((d) => d.id === districtId);
  if (!spec) return null;
  const roster = charterCodenamesForDistrict(districtId);
  const chars = roster.length ? roster.join(' · ') : 'Open charter';
  return `Level · ${spec.label} — ${chars}`;
}

const CHARTER_SEEN_PREFIX = 'flight-nemulator-charter-seen-';

export function shouldAnnounceDistrictCharter(districtId: string): boolean {
  try {
    const k = `${CHARTER_SEEN_PREFIX}${districtId}`;
    if (localStorage.getItem(k)) return false;
    localStorage.setItem(k, '1');
    return true;
  } catch {
    return true;
  }
}

export function districtDropInLine(districtId: string): string {
  const spec = DISTRICTS.find((d) => d.id === districtId);
  const label = spec?.label ?? districtId;
  const roster = charterCodenamesForDistrict(districtId, 3);
  const chars = roster.length ? `Charters: ${roster.join(', ')}` : 'Drop in — claim the skyline';
  return `${label} unlocked. ${chars}. Fly free — GTA rules in the sky.`;
}