/** World Monitor MCP proxy — allowlist + geo/trade detection (AGPL app; we only call MCP/HTTP). */

export const WORLD_MONITOR_CONTEXT_MAX = 2200;

export const WORLD_MONITOR_TOOLS = [
  "get_world_brief",
  "get_country_risk",
  "get_news_intelligence",
  "get_signal_convergence",
  "get_chokepoint_status",
  "analyze_situation",
  "get_sources",
  "get_mcp_allowance",
] as const;

export type WorldMonitorTool = (typeof WORLD_MONITOR_TOOLS)[number];

const TOOL_SET = new Set<string>(WORLD_MONITOR_TOOLS);

export function isWorldMonitorTool(name: string): name is WorldMonitorTool {
  return TOOL_SET.has(name);
}

const WM_GEO_TRADE =
  /\b(geopolit|country risk|cii|instability|sanction|war|conflict|chokepoint|shipping|tariff|trade route|supply chain|maritime|strait|red sea|taiwan|ukraine|middle east)\b/i;

export function shouldEnrichWithWorldMonitor(text: string): boolean {
  return WM_GEO_TRADE.test(text) && text.trim().length >= 12;
}

export function worldMonitorVariantForQuery(text: string): "world" | "finance" | "commodity" | "tech" | "energy" {
  if (/\b(oil|gas|lng|opec|energy|power grid)\b/i.test(text)) return "energy";
  if (/\b(stock|market|fed|rate|nvda|crypto)\b/i.test(text)) return "finance";
  if (/\b(copper|lithium|grain|commodit)\b/i.test(text)) return "commodity";
  if (/\b(semiconductor|ai chip|tech layoff|startup)\b/i.test(text)) return "tech";
  return "world";
}

export function worldMonitorDashboardUrl(variant: string = "world"): string {
  const host =
    variant === "finance"
      ? "https://finance.worldmonitor.app"
      : variant === "commodity"
        ? "https://commodity.worldmonitor.app"
        : variant === "tech"
          ? "https://tech.worldmonitor.app"
          : variant === "energy"
            ? "https://energy.worldmonitor.app"
            : "https://www.worldmonitor.app";
  return `${host}/dashboard?utm_source=tortuca&utm_medium=iris`;
}

/** Extract spoken-safe snippet from MCP tool result JSON. */
export function formatWorldMonitorSnippet(raw: unknown, max = WORLD_MONITOR_CONTEXT_MAX): string {
  const text =
    typeof raw === "string"
      ? raw
      : JSON.stringify(raw, (_k, v) => (typeof v === "string" ? v.slice(0, 400) : v)).slice(0, max * 2);
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}