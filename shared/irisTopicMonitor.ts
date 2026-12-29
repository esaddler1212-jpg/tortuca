/**
 * Topic headline monitors (news-style) — distinct from URL page watchers in hub.ts.
 */
export interface IrisTopicMonitor {
  id: string;
  topic: string;
  createdAt: string;
}

export interface IrisTopicMonitorState {
  headlineHash?: string;
  headline?: string;
  checkedAt?: string;
  source?: string;
}

const BLOCKED = new Set([
  "bitcoin",
  "ethereum",
  "crypto",
  "cryptocurrency",
  "blockchain",
  "defi",
  "nft",
  "memecoin",
  "dogecoin",
  "solana",
  "binance",
  "stock",
  "stocks",
  "forex",
  "trading",
]);

export const IRIS_TOPIC_MONITOR_MAX = 8;

export function topicMonitorSlug(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .slice(0, 40)
    .replace(/^_|_$/g, "") || "topic";
}

export function isBlockedTopicMonitor(topic: string): boolean {
  const t = topic.toLowerCase();
  for (const w of BLOCKED) if (t.includes(w)) return true;
  return false;
}

export function headlineHash(title: string): string {
  let h = 5381;
  const s = title.trim().toLowerCase();
  for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
  return (h >>> 0).toString(36);
}