import type { Handler } from "@netlify/functions";
import { initBlobs, getValidSession, sessionHeader } from "./_shared";
import { isBlockedTopicMonitor, IRIS_TOPIC_MONITOR_MAX } from "../../shared/irisTopicMonitor";
import { resolveDataKey, loadUserData, saveUserData } from "./_userData";
import { addTopicMonitor } from "./_topicMonitors";

/** POST /api/iris-topic-monitors — add or remove a headline topic watch. */
export const handler: Handler = async (event) => {
  initBlobs(event);
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  const sessionId = sessionHeader(event);
  const session = sessionId ? await getValidSession(sessionId) : null;
  if (!sessionId || !session) {
    return { statusCode: 401, body: JSON.stringify({ error: "Connect Google first." }) };
  }
  let body: { action?: string; topic?: string; id?: string };
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Bad JSON" }) };
  }
  const key = await resolveDataKey(sessionId);
  const data = (await loadUserData(key)) ?? { updatedAt: new Date().toISOString() };
  if (body.action === "remove" && body.id) {
    const monitors = (data.irisTopicMonitors ?? []).filter((m) => m.id !== body.id);
    const state = { ...(data.irisTopicMonitorState ?? {}) };
    delete state[body.id];
    await saveUserData(key, { ...data, irisTopicMonitors: monitors, irisTopicMonitorState: state });
    return { statusCode: 200, body: JSON.stringify({ ok: true, monitors }) };
  }
  const topic = String(body.topic ?? "").trim();
  if (!topic) return { statusCode: 400, body: JSON.stringify({ error: "topic required" }) };
  if (isBlockedTopicMonitor(topic)) {
    return { statusCode: 400, body: JSON.stringify({ error: "Crypto and finance topics are not monitored." }) };
  }
  if ((data.irisTopicMonitors?.length ?? 0) >= IRIS_TOPIC_MONITOR_MAX) {
    return { statusCode: 400, body: JSON.stringify({ error: `Max ${IRIS_TOPIC_MONITOR_MAX} topic monitors.` }) };
  }
  const next = addTopicMonitor(data, topic);
  await saveUserData(key, { ...next, updatedAt: new Date().toISOString() });
  return { statusCode: 200, body: JSON.stringify({ ok: true, monitors: next.irisTopicMonitors }) };
};