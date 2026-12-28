/**
 * Claude / Anthropic reminder emails in Gmail → schedule + Today queue.
 * Parses metadata only (subject, snippet, date) — no body fetch.
 */
import { zonedDateTime } from "./timezone";

export interface InboxMessageLike {
  id: string;
  subject: string;
  from: string;
  snippet: string;
  date: string;
  unread: boolean;
}

export interface ClaudeReminder {
  id: string;
  emailId: string;
  title: string;
  /** When the reminder fires (ISO). */
  dueAt: string;
  unread: boolean;
}

const CLAUDE_FROM = /\b(anthropic\.com|claude\.ai|mail\.claude)\b/i;
const REMINDER_SUBJECT = /\breminder\b/i;

export function isClaudeReminderEmail(msg: InboxMessageLike): boolean {
  const blob = `${msg.from} ${msg.subject}`;
  if (CLAUDE_FROM.test(msg.from) && REMINDER_SUBJECT.test(msg.subject)) return true;
  if (/^reminder\s*[:—-]/i.test(msg.subject.trim()) && CLAUDE_FROM.test(blob)) return true;
  return false;
}

/** Extract a due instant from Claude reminder copy; falls back to email received time. */
export function parseClaudeReminderDueAt(
  subject: string,
  snippet: string,
  emailDateIso: string,
  timeZone: string,
  now = new Date(),
): string {
  const blob = `${subject} ${snippet}`;
  const isoMatch = blob.match(/\b(20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?Z?)\b/);
  if (isoMatch) {
    const d = new Date(isoMatch[1]);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }

  const longMatch = blob.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+20\d{2}\s+at\s+(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i,
  );
  if (longMatch) {
    const d = new Date(`${longMatch[1]} ${longMatch[0].replace(/\s+at\s+/i, " ")}`);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }

  const atToday = blob.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/i);
  if (atToday) {
    let hour = Number(atToday[1]);
    const min = Number(atToday[2] ?? "0");
    const pm = atToday[3].toUpperCase() === "PM";
    if (pm && hour < 12) hour += 12;
    if (!pm && hour === 12) hour = 0;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
    const hhmm = `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    return zonedDateTime(day, hhmm, timeZone).toISOString();
  }

  if (/\btomorrow\b/i.test(blob)) {
    const t = new Date(now.getTime() + 24 * 3_600_000);
    const day = new Intl.DateTimeFormat("en-CA", { timeZone }).format(t);
    return zonedDateTime(day, "09:00", timeZone).toISOString();
  }

  const received = new Date(emailDateIso);
  return Number.isNaN(received.getTime()) ? now.toISOString() : received.toISOString();
}

export function claudeReminderTitle(subject: string): string {
  const s = subject.trim();
  const stripped = s.replace(/^reminder\s*[:—-]\s*/i, "").trim();
  return stripped || s || "Claude reminder";
}

export function parseClaudeRemindersFromInbox(
  messages: InboxMessageLike[],
  timeZone: string,
  now = new Date(),
): ClaudeReminder[] {
  const out: ClaudeReminder[] = [];
  const seen = new Set<string>();
  for (const msg of messages) {
    if (!isClaudeReminderEmail(msg)) continue;
    const title = claudeReminderTitle(msg.subject);
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const dueAt = parseClaudeReminderDueAt(msg.subject, msg.snippet, msg.date, timeZone, now);
    out.push({
      id: `claude-rem-${msg.id}`,
      emailId: msg.id,
      title,
      dueAt,
      unread: msg.unread,
    });
  }
  return out.sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

export interface ClaudeReminderCalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  source: "claude-reminder";
}

export function claudeRemindersToCalendarEvents(reminders: ClaudeReminder[]): ClaudeReminderCalendarEvent[] {
  return reminders.map((r) => ({
    id: r.id,
    title: r.title,
    start: r.dueAt,
    end: r.dueAt,
    source: "claude-reminder" as const,
  }));
}