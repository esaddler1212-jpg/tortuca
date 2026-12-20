/** Lightweight routing hints (no extra model call) — inspired by local FAST intent/tool routers. */
export function irisRoutingHint(userMessage: string): string | null {
  const u = userMessage.trim();
  if (!u) return null;
  if (/\b(research|scout|competitor|market map|sponsor|grant|osint)\b/i.test(u)) {
    return "Routing hint: consider consult_specialist scout or Hub Research when live sources help.";
  }
  if (/\b(inbox|unread|email|gmail|reply to)\b/i.test(u)) {
    return "Routing hint: Courier excerpt or open Inbox — never read full message bodies aloud.";
  }
  if (/\b(today|todo|urgent|leave by|schedule)\b/i.test(u)) {
    return "Routing hint: Ledger/Today excerpt or add_todo when E confirms.";
  }
  if (/\b(war|geopolit|country risk|cii|chokepoint|sanction|conflict|shipping)\b/i.test(u)) {
    return "Routing hint: World Monitor context may appear when configured; Scout for sourced briefs.";
  }
  if (/\b(search the web|look up|latest news|what happened)\b/i.test(u)) {
    return "Routing hint: web_search (capped) or Scout for a saved Hub memo.";
  }
  return null;
}