import type { Handler } from "@netlify/functions";
import { getValidSession, initBlobs, sessionHeader } from "./_shared";
import { callWorldMonitorTool } from "./_worldMonitor";
import { isWorldMonitorTool } from "../../shared/worldMonitor";

/**
 * POST /api/worldmonitor-bridge — session-gated World Monitor MCP proxy (allowlist only).
 * Env: WORLDMONITOR_MCP_URL, WORLDMONITOR_API_KEY or WORLDMONITOR_OAUTH_TOKEN.
 */
export const handler: Handler = async (event) => {
  initBlobs(event);
  if (!process.env.WORLDMONITOR_MCP_URL?.trim()) {
    return { statusCode: 503, body: JSON.stringify({ error: "World Monitor bridge not configured." }) };
  }
  const sessionId = sessionHeader(event);
  const session = sessionId ? await getValidSession(sessionId) : null;
  if (!sessionId || !session) {
    return { statusCode: 401, body: JSON.stringify({ error: "Connect Google first." }) };
  }
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };

  let body: { tool?: string; arguments?: Record<string, unknown>; timeZone?: string };
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Bad JSON" }) };
  }
  const tool = String(body.tool ?? "");
  if (!isWorldMonitorTool(tool)) {
    return { statusCode: 400, body: JSON.stringify({ error: "Tool not allowlisted." }) };
  }
  const who = (session.email ?? sessionId).toLowerCase();
  const tz = body.timeZone || "America/Los_Angeles";
  const args =
    body.arguments && typeof body.arguments === "object" && !Array.isArray(body.arguments) ? body.arguments : {};
  const snippet = await callWorldMonitorTool(tool, args, who, tz);
  if (snippet === null) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: "World Monitor call failed, not configured, or daily cap reached." }),
    };
  }
  return { statusCode: 200, body: JSON.stringify({ tool, snippet }) };
};