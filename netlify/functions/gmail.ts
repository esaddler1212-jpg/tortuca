import type { Handler } from "@netlify/functions";
import { getValidSession, initBlobs, sessionHeader } from "./_shared";

const REMINDER_SEARCH_Q =
  "from:(anthropic.com OR claude.ai OR notify.anthropic.com) OR subject:(Reminder) newer_than:14d";

async function listMessageIds(
  accessToken: string,
  params: { labelIds?: string; q?: string; maxResults: number },
): Promise<string[]> {
  const qs = new URLSearchParams({ maxResults: String(params.maxResults) });
  if (params.labelIds) qs.set("labelIds", params.labelIds);
  if (params.q) qs.set("q", params.q);
  const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${qs}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!listRes.ok) return [];
  const list = (await listRes.json()) as { messages?: Array<{ id: string }> };
  return (list.messages ?? []).map((m) => m.id);
}

export const handler: Handler = async (event) => {
  initBlobs(event);

  const sessionId = sessionHeader(event);
  if (!sessionId) {
    return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
  }

  const session = await getValidSession(sessionId);
  if (!session?.refreshToken) {
    return { statusCode: 401, body: JSON.stringify({ error: "Not connected" }) };
  }

  const token = session.accessToken;
  const [inboxIds, reminderIds] = await Promise.all([
    listMessageIds(token, { labelIds: "INBOX", maxResults: 12 }),
    listMessageIds(token, { q: REMINDER_SEARCH_Q, maxResults: 12 }),
  ]);
  const ids = [...new Set([...inboxIds, ...reminderIds])].slice(0, 20);

  const messages = await Promise.all(
    ids.map(async (id) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (!msgRes.ok) return null;
      const msg = (await msgRes.json()) as {
        id: string;
        snippet: string;
        labelIds?: string[];
        internalDate?: string;
        payload?: { headers?: Array<{ name: string; value: string }> };
      };
      const headers = msg.payload?.headers ?? [];
      const get = (name: string) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? "";
      const dateRaw = get("Date");
      const date = dateRaw
        ? new Date(dateRaw).toISOString()
        : msg.internalDate
          ? new Date(Number(msg.internalDate)).toISOString()
          : new Date().toISOString();
      return {
        id: msg.id,
        subject: get("Subject") || "(No subject)",
        from: get("From") || "Unknown",
        snippet: msg.snippet,
        date,
        unread: (msg.labelIds ?? []).includes("UNREAD"),
      };
    }),
  );

  const filtered = messages.filter(Boolean);
  filtered.sort((a, b) => new Date(b!.date).getTime() - new Date(a!.date).getTime());

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: filtered }),
  };
};