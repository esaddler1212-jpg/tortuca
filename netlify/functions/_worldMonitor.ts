import { getStore } from "@netlify/blobs";
import { dayKey } from "../../shared/timezone";
import { WORLDMONITOR_BRIDGE_DAILY } from "../../shared/agentGuardrails";
import {
  formatWorldMonitorSnippet,
  isWorldMonitorTool,
  shouldEnrichWithWorldMonitor,
  type WorldMonitorTool,
} from "../../shared/worldMonitor";

function mcpHeaders(): Record<string, string> | null {
  const url = process.env.WORLDMONITOR_MCP_URL?.trim();
  if (!url) return null;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const key = process.env.WORLDMONITOR_API_KEY?.trim();
  const token = process.env.WORLDMONITOR_OAUTH_TOKEN?.trim();
  if (key) headers["X-WorldMonitor-Key"] = key;
  else if (token) headers.Authorization = `Bearer ${token}`;
  else return null;
  return headers;
}

function mcpBase(): string | null {
  const raw = process.env.WORLDMONITOR_MCP_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

async function usageCount(who: string, tz: string): Promise<number> {
  const usage = getStore({ name: "alfred-wm-usage" });
  const n = Number((await usage.get(`${who.toLowerCase()}:${dayKey(tz)}`)) ?? 0);
  return Number.isFinite(n) ? n : 0;
}

async function incrementUsage(who: string, tz: string): Promise<void> {
  const usage = getStore({ name: "alfred-wm-usage" });
  const key = `${who.toLowerCase()}:${dayKey(tz)}`;
  const used = await usageCount(who, tz);
  await usage.set(key, String(used + 1));
}

/** JSON-RPC tools/call to World Monitor MCP. Returns null when unconfigured, capped, or error. */
export async function callWorldMonitorTool(
  tool: WorldMonitorTool,
  args: Record<string, unknown>,
  who: string,
  timeZone: string,
): Promise<string | null> {
  if (!isWorldMonitorTool(tool)) return null;
  const headers = mcpHeaders();
  const base = mcpBase();
  if (!headers || !base) return null;
  if ((await usageCount(who, timeZone)) >= WORLDMONITOR_BRIDGE_DAILY) return null;

  const body = {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: tool, arguments: args },
  };
  let res: Response;
  try {
    res = await fetch(base, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(18_000) });
  } catch {
    return null;
  }
  if (!res.ok) return null;
  let json: { result?: { content?: { type?: string; text?: string }[]; structuredContent?: unknown }; error?: { message?: string } };
  try {
    json = (await res.json()) as typeof json;
  } catch {
    return null;
  }
  if (json.error) return null;
  await incrementUsage(who, timeZone);
  const parts = json.result?.content?.filter((c) => c.type === "text" && c.text).map((c) => c.text!) ?? [];
  const merged = parts.length ? parts.join("\n") : json.result?.structuredContent ?? json.result;
  return formatWorldMonitorSnippet(merged);
}

export async function worldMonitorContextForAsk(
  lastUser: string,
  who: string,
  timeZone: string,
): Promise<string> {
  if (!shouldEnrichWithWorldMonitor(lastUser)) return "";
  const lines: string[] = [];
  const brief = await callWorldMonitorTool("get_world_brief", {}, who, timeZone);
  if (brief) lines.push(`World Monitor brief: ${brief}`);
  if (/\b(country|cii|risk|instability)\b/i.test(lastUser)) {
    const risk = await callWorldMonitorTool("get_country_risk", { country: "US" }, who, timeZone);
    if (risk) lines.push(`CII snapshot (cite WM methodology): ${risk}`);
  }
  if (/\b(chokepoint|shipping|maritime)\b/i.test(lastUser)) {
    const choke = await callWorldMonitorTool("get_chokepoint_status", {}, who, timeZone);
    if (choke) lines.push(`Chokepoints: ${choke}`);
  }
  return lines.join("\n").slice(0, 3200);
}

export async function scoutWorldMonitorEnrichment(query: string, who: string, timeZone: string): Promise<string> {
  if (!shouldEnrichWithWorldMonitor(query)) return "";
  const intel = await callWorldMonitorTool("get_news_intelligence", { query: query.slice(0, 200) }, who, timeZone);
  if (intel) return `World Monitor intel (OSINT; verify): ${intel}`;
  const conv = await callWorldMonitorTool("get_signal_convergence", {}, who, timeZone);
  return conv ? `Signal convergence: ${conv}` : "";
}