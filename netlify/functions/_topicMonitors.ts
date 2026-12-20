import { DEFAULT_FEEDS, parseFeed, type FeedItem } from "../../shared/hub";
import {
  headlineHash,
  isBlockedTopicMonitor,
  type IrisTopicMonitor,
  type IrisTopicMonitorState,
} from "../../shared/irisTopicMonitor";
import type { AlfredUserData } from "../../shared/userDataTypes";
import { fetchPublicText } from "./_fetchText";
import { loadUserData, pushAll, pushTargets, saveUserData } from "./_userData";

async function headlineForTopic(topic: string): Promise<{ title: string; source: string } | null> {
  const words = topic.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const feeds = DEFAULT_FEEDS.filter((f) => {
    const blob = `${f.name} ${f.topic}`.toLowerCase();
    return words.some((w) => blob.includes(w));
  });
  const tryFeeds = feeds.length ? feeds.slice(0, 2) : DEFAULT_FEEDS.slice(0, 2);
  for (const f of tryFeeds) {
    try {
      const xml = await fetchPublicText(f.url, 12_000);
      const items = parseFeed(xml, f.name, 5) as FeedItem[];
      const match =
        items.find((it) => words.some((w) => it.title.toLowerCase().includes(w))) ?? items[0];
      if (match?.title) return { title: match.title.slice(0, 200), source: match.source };
    } catch {
      /* next feed */
    }
  }
  return null;
}

export async function runTopicMonitors(
  key: string,
  data: AlfredUserData,
  opts: { notify: boolean },
): Promise<{ alerts: string[] }> {
  const monitors = (data.irisTopicMonitors ?? []).slice(0, 8);
  if (!monitors.length) return { alerts: [] };
  const state = { ...(data.irisTopicMonitorState ?? {}) };
  const alerts: string[] = [];
  const now = new Date().toISOString();

  for (const m of monitors) {
    if (isBlockedTopicMonitor(m.topic)) continue;
    const hit = await headlineForTopic(m.topic);
    if (!hit) continue;
    const h = headlineHash(hit.title);
    const prev = state[m.id];
    state[m.id] = {
      headlineHash: h,
      headline: hit.title,
      checkedAt: now,
      source: hit.source,
    };
    if (prev?.headlineHash && prev.headlineHash !== h) {
      alerts.push(`${m.topic}: ${hit.title.slice(0, 90)}`);
    }
  }

  const latest = (await loadUserData(key)) ?? data;
  await saveUserData(key, { ...latest, irisTopicMonitorState: state });
  if (opts.notify && alerts.length && pushTargets(data).length && data.settings?.pushNotificationsEnabled) {
    await pushAll(data, {
      title: alerts.length === 1 ? "IRIS · Topic watch" : `IRIS · ${alerts.length} topics`,
      body: alerts.join(" · ").slice(0, 180),
      url: "/",
    });
  }
  return { alerts };
}

export function addTopicMonitor(data: AlfredUserData, topic: string): AlfredUserData {
  const t = topic.trim();
  if (!t || isBlockedTopicMonitor(t)) return data;
  const monitors = [...(data.irisTopicMonitors ?? [])];
  if (monitors.some((m) => m.topic.toLowerCase() === t.toLowerCase())) return data;
  const row: IrisTopicMonitor = {
    id: `tm-${Date.now().toString(36)}`,
    topic: t.slice(0, 80),
    createdAt: new Date().toISOString(),
  };
  return { ...data, irisTopicMonitors: [...monitors, row].slice(-8) };
}