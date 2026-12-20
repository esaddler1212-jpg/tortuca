/**
 * Iris playbook memory: typed facts, L0 summaries, dedup, and lightweight recall
 * (keyword scoring — no embeddings on Netlify).
 */
import { IRIS_MAX_REMEMBER_FACT_CHARS, safeFact } from "./agentGuardrails";

export type IrisMemoryType = "preference" | "pattern" | "error" | "ops" | "life";

export const IRIS_MEMORY_TYPES: IrisMemoryType[] = ["preference", "pattern", "error", "ops", "life"];

/** Types that may later sync to a private fleet memory hub (never preferences). */
export const FLEET_ELIGIBLE_MEMORY_TYPES = new Set<IrisMemoryType>(["pattern", "error", "ops"]);

export interface IrisMemoryRecord {
  id: string;
  fact: string;
  at: string;
  type: IrisMemoryType;
  l0: string;
  hits: number;
}

export const IRIS_PLAYBOOK_RECALL_LIMIT = 3;
export const IRIS_PLAYBOOK_L0_MAX = 96;
export const IRIS_PLAYBOOK_MERGE_SIMILARITY = 0.72;
export const IRIS_PENDING_PLAYBOOK_MAX = 5;

const PITFALL_HINT =
  /\b(debug|fix|error|broken|fail|config|deploy|netlify|oauth|api|scout|research|shopify|calendar|twilio|guardrail|test:os|ci|build)\b/i;

export function inferMemoryType(fact: string, hint?: IrisMemoryType): IrisMemoryType {
  if (hint && IRIS_MEMORY_TYPES.includes(hint)) return hint;
  const f = fact.toLowerCase();
  if (/\b(prefer|likes|hates|wants|voice|brief)\b/.test(f)) return "preference";
  if (/\b(error|fail|bug|fix|pitfall|avoid)\b/.test(f)) return "error";
  if (/\b(pattern|always|never|when)\b/.test(f)) return "pattern";
  if (/\b(revenue|ecs|shopify|scout|iris|netlify|woodhouse)\b/.test(f)) return "ops";
  return "life";
}

export function factToL0(fact: string): string {
  const t = fact.trim().replace(/\s+/g, " ");
  if (t.length <= IRIS_PLAYBOOK_L0_MAX) return t;
  const cut = t.slice(0, IRIS_PLAYBOOK_L0_MAX - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > 40 ? cut.slice(0, sp) : cut) + "…";
}

function tokenSet(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9$]+/)
      .filter((w) => w.length > 2 && !/^(the|and|for|that|this|with|from|have|when|what|your)$/.test(w)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter);
}

export function shouldRecallPlaybook(userMessage: string): boolean {
  return PITFALL_HINT.test(userMessage) || userMessage.trim().length > 80;
}

export function scorePlaybookMemories(query: string, records: IrisMemoryRecord[]): IrisMemoryRecord[] {
  const q = tokenSet(query);
  if (!q.size) return [];
  return records
    .map((r) => {
      const score = jaccard(q, tokenSet(`${r.fact} ${r.l0} ${r.type}`));
      const typeBoost = r.type === "error" || r.type === "pattern" ? 0.08 : 0;
      const hitBoost = Math.min(0.15, (r.hits ?? 0) * 0.02);
      return { r, score: score + typeBoost + hitBoost };
    })
    .filter((x) => x.score >= 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, IRIS_PLAYBOOK_RECALL_LIMIT)
    .map((x) => x.r);
}

export function mergeOrAddMemory(
  existing: IrisMemoryRecord[],
  rawFact: string,
  typeHint?: IrisMemoryType,
): { list: IrisMemoryRecord[]; merged: boolean } {
  const fact = safeFact(rawFact);
  if (!fact) return { list: existing, merged: false };
  const type = inferMemoryType(fact, typeHint);
  const tokens = tokenSet(fact);
  const dupIdx = existing.findIndex((m) => jaccard(tokens, tokenSet(m.fact)) >= IRIS_PLAYBOOK_MERGE_SIMILARITY);
  if (dupIdx >= 0) {
    const prev = existing[dupIdx];
    const merged: IrisMemoryRecord = {
      ...prev,
      fact: fact.length > prev.fact.length ? fact : prev.fact,
      l0: factToL0(fact.length > prev.fact.length ? fact : prev.fact),
      type: type === "preference" ? "preference" : prev.type,
      hits: (prev.hits ?? 0) + 1,
      at: new Date().toISOString(),
    };
    const list = [...existing];
    list[dupIdx] = merged;
    return { list, merged: true };
  }
  const row: IrisMemoryRecord = {
    id: `mem-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    fact,
    at: new Date().toISOString(),
    type,
    l0: factToL0(fact),
    hits: 1,
  };
  return { list: [...existing, row], merged: false };
}

/** Migrate legacy { id, fact, at } rows from Blobs. */
export function normalizeMemoryRecords(
  raw: Array<{ id: string; fact: string; at: string; type?: string; l0?: string; hits?: number }> | undefined,
): IrisMemoryRecord[] {
  if (!raw?.length) return [];
  return raw.map((m) => {
    const type = IRIS_MEMORY_TYPES.includes(m.type as IrisMemoryType) ? (m.type as IrisMemoryType) : inferMemoryType(m.fact);
    return {
      id: m.id,
      fact: m.fact.slice(0, IRIS_MAX_REMEMBER_FACT_CHARS),
      at: m.at,
      type,
      l0: m.l0?.trim() || factToL0(m.fact),
      hits: typeof m.hits === "number" ? m.hits : 1,
    };
  });
}

export function playbookRecallBlock(records: IrisMemoryRecord[], query: string): string {
  const hits = scorePlaybookMemories(query, records);
  if (!hits.length) return "";
  return (
    "Playbook recall (L0 — use recall_playbook for full text if needed):\n" +
    hits.map((h) => `- [${h.id}] (${h.type}) ${h.l0}`).join("\n")
  );
}

export function memoryFactsForPrompt(records: IrisMemoryRecord[]): string[] {
  return records.map((m) => (m.type === "preference" ? `(pref) ${m.fact}` : `(${m.type}) ${m.fact}`));
}

export interface IrisPlaybookPending {
  id: string;
  fact: string;
  type: IrisMemoryType;
  source: "scout" | "weekly-audit";
  at: string;
}

export function proposePlaybookMemory(
  pending: IrisPlaybookPending[] | undefined,
  fact: string,
  source: IrisPlaybookPending["source"],
): IrisPlaybookPending[] {
  const f = safeFact(fact);
  if (!f) return pending ?? [];
  const type = inferMemoryType(f);
  if (type === "preference") return pending ?? [];
  const row: IrisPlaybookPending = {
    id: `pb-${Date.now().toString(36)}`,
    fact: f,
    type,
    source,
    at: new Date().toISOString(),
  };
  const next = [...(pending ?? []), row].slice(-IRIS_PENDING_PLAYBOOK_MAX);
  return next;
}

export type IrisTaskMode =
  | "IDLE"
  | "SEARCH"
  | "DRAFT"
  | "CAL"
  | "FLIGHT"
  | "TEAM"
  | "MEMORY"
  | "RITUAL"
  | "VOICE";

const TOOL_TASK_MODE: Record<string, IrisTaskMode> = {
  web_search: "SEARCH",
  web_fetch: "SEARCH",
  consult_specialist: "TEAM",
  track_flight: "FLIGHT",
  propose_calendar_change: "CAL",
  prepare_meeting: "CAL",
  propose_voice_call: "VOICE",
  remember: "MEMORY",
  forget: "MEMORY",
  recall_playbook: "MEMORY",
  start_workspace_ritual: "RITUAL",
  add_commitment: "CAL",
};

export function taskModeFromTools(toolNames: string[]): IrisTaskMode {
  for (const name of toolNames) {
    const mode = TOOL_TASK_MODE[name];
    if (mode) return mode;
  }
  return "IDLE";
}