const KEY = "iris-dismissed-claude-reminders";

export function loadDismissedClaudeReminderEmailIds(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw) as string[];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function dismissClaudeReminderEmail(emailId: string): void {
  const next = loadDismissedClaudeReminderEmailIds();
  next.add(emailId);
  try {
    localStorage.setItem(KEY, JSON.stringify([...next].slice(-80)));
  } catch {
    /* quota */
  }
}

export function claudeReminderEmailIdFromEventId(eventId: string): string | null {
  return eventId.startsWith("claude-rem-") ? eventId.slice("claude-rem-".length) : null;
}

export function gmailDeepLinkForMessage(messageId: string): string {
  return `https://mail.google.com/mail/u/0/#inbox/${encodeURIComponent(messageId)}`;
}