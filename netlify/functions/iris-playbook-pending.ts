import type { Handler } from "@netlify/functions";
import { getValidSession, initBlobs, sessionHeader } from "./_shared";
import { IRIS_MAX_MEMORY_FACTS } from "../../shared/agentGuardrails";
import { mergeOrAddMemory, normalizeMemoryRecords } from "../../shared/irisPlaybook";
import { resolveDataKey, loadUserData, saveUserData } from "./_userData";

/** POST /api/iris-playbook-pending — accept or dismiss Scout/audit playbook proposals. */
export const handler: Handler = async (event) => {
  initBlobs(event);
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  const sessionId = sessionHeader(event);
  const session = sessionId ? await getValidSession(sessionId) : null;
  if (!sessionId || !session) {
    return { statusCode: 401, body: JSON.stringify({ error: "Connect Google first." }) };
  }
  let body: { action?: string; id?: string };
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Bad JSON" }) };
  }
  const key = await resolveDataKey(sessionId);
  const data = (await loadUserData(key)) ?? { updatedAt: new Date().toISOString() };
  const pending = data.irisPlaybookPending ?? [];
  const row = pending.find((p) => p.id === body.id);
  if (!row) return { statusCode: 404, body: JSON.stringify({ error: "Not found" }) };

  if (body.action === "accept") {
    let records = normalizeMemoryRecords(data.irisMemory);
    const { list } = mergeOrAddMemory(records, row.fact);
    records = list.slice(-IRIS_MAX_MEMORY_FACTS);
    const rest = pending.filter((p) => p.id !== body.id);
    await saveUserData(key, { ...data, irisMemory: records, irisPlaybookPending: rest });
    return { statusCode: 200, body: JSON.stringify({ ok: true, pending: rest }) };
  }
  if (body.action === "dismiss") {
    const rest = pending.filter((p) => p.id !== body.id);
    await saveUserData(key, { ...data, irisPlaybookPending: rest });
    return { statusCode: 200, body: JSON.stringify({ ok: true, pending: rest }) };
  }
  return { statusCode: 400, body: JSON.stringify({ error: "action must be accept or dismiss" }) };
};