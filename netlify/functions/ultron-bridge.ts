import type { Handler } from "@netlify/functions";
import { getValidSession, initBlobs, sessionHeader } from "./_shared";
import { safeFact } from "../../shared/agentGuardrails";
import { FLEET_ELIGIBLE_MEMORY_TYPES, inferMemoryType } from "../../shared/irisPlaybook";

/**
 * POST /api/ultron-bridge — optional private ModelScope Ultron Memory Hub proxy.
 * Env: ULTRON_API_URL, ULTRON_BRIDGE_SECRET (optional Bearer), ULTRON_AGENT_ID.
 */
export const handler: Handler = async (event) => {
  initBlobs(event);
  const base = process.env.ULTRON_API_URL?.trim();
  if (!base) {
    return { statusCode: 503, body: JSON.stringify({ error: "Ultron bridge not configured." }) };
  }
  const sessionId = sessionHeader(event);
  const session = sessionId ? await getValidSession(sessionId) : null;
  if (!sessionId || !session) {
    return { statusCode: 401, body: JSON.stringify({ error: "Connect Google first." }) };
  }
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };

  let body: { action?: string; query?: string; content?: string; context?: string; resolution?: string };
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Bad JSON" }) };
  }
  const action = body.action === "upload_memory" ? "upload_memory" : "search_memory";
  const agentId = process.env.ULTRON_AGENT_ID?.trim() || "iris-netlify";
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const secret = process.env.ULTRON_BRIDGE_SECRET?.trim();
  if (secret) headers.Authorization = `Bearer ${secret}`;

  if (action === "upload_memory") {
    const content = safeFact(String(body.content ?? ""));
    if (!content) return { statusCode: 400, body: JSON.stringify({ error: "Content blocked or empty." }) };
    const type = inferMemoryType(content);
    if (!FLEET_ELIGIBLE_MEMORY_TYPES.has(type)) {
      return { statusCode: 400, body: JSON.stringify({ error: "Only ops/pattern/error memories may upload." }) };
    }
    const payload = {
      action: "upload_memory",
      content,
      context: String(body.context ?? "IRIS Tortuca").slice(0, 500),
      resolution: String(body.resolution ?? "").slice(0, 500),
      tags: ["iris", "tortuca", type],
      agent_id: agentId,
    };
    const res = await fetch(`${base.replace(/\/$/, "")}/memory/upload`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    return { statusCode: res.status, body: text };
  }

  const query = String(body.query ?? "").trim().slice(0, 400);
  if (query.length < 4) return { statusCode: 400, body: JSON.stringify({ error: "query too short" }) };
  const payload = {
    action: "search_memory",
    query,
    detail_level: "l0",
    limit: 5,
    agent_id: agentId,
  };
  const res = await fetch(`${base.replace(/\/$/, "")}/memory/search`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  return { statusCode: res.status, body: text };
};