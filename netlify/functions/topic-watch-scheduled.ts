import type { Config, Handler } from "@netlify/functions";
import { initBlobs } from "./_shared";
import { listAllUserData } from "./_userData";
import { runTopicMonitors } from "./_topicMonitors";

/** Daily topic headline check (morning Pacific window spread). */
export const config: Config = { schedule: "23 14 * * *" };

export const handler: Handler = async (event) => {
  initBlobs(event);
  let checked = 0;
  for (const { sessionId, data } of await listAllUserData()) {
    if (!(data.irisTopicMonitors?.length ?? 0)) continue;
    await runTopicMonitors(sessionId, data, { notify: true });
    checked++;
  }
  return { statusCode: 200, body: JSON.stringify({ checked }) };
};