import {
  claudeReminderTitle,
  isClaudeReminderEmail,
  parseClaudeReminderDueAt,
  parseClaudeRemindersFromInbox,
} from "../shared/claudeReminderEmail.ts";

let n = 0;
const ok = (name: string, cond: boolean) => {
  n++;
  console.log(`${cond ? "✓" : "✗"} ${name}`);
  if (!cond) process.exitCode = 1;
};

const tz = "America/Los_Angeles";
const now = new Date("2026-12-27T18:00:00-08:00");

ok(
  "detects Anthropic reminder sender",
  isClaudeReminderEmail({
    id: "1",
    from: "Claude <noreply@mail.anthropic.com>",
    subject: "Reminder: Submit thumbnail invoice",
    snippet: "Scheduled for December 27, 2026 at 9:00 AM",
    date: now.toISOString(),
    unread: true,
  }),
);

ok("title strips Reminder prefix", claudeReminderTitle("Reminder: Pick up dry cleaning") === "Pick up dry cleaning");

const due = parseClaudeReminderDueAt(
  "Reminder: Gym",
  "Your reminder is set for December 27, 2026 at 9:00 AM",
  now.toISOString(),
  tz,
  now,
);
ok("parses long date in snippet", due.includes("2026-12-27"));

const parsed = parseClaudeRemindersFromInbox(
  [
    {
      id: "a",
      from: "noreply@claude.ai",
      subject: "Reminder: Call supplier",
      snippet: "at 3:30 PM today",
      date: now.toISOString(),
      unread: true,
    },
    {
      id: "b",
      from: "news@shopify.com",
      subject: "Reminder: sale",
      snippet: "",
      date: now.toISOString(),
      unread: false,
    },
  ],
  tz,
  now,
);
ok("inbox parse keeps Claude only", parsed.length === 1 && parsed[0]!.title === "Call supplier");

console.log(process.exitCode ? "check-claude-reminder-email: failed" : `check-claude-reminder-email: ok (${n} checks)`);