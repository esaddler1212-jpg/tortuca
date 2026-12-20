import type { Config, Handler } from "@netlify/functions";
import { localHour } from "../../shared/timezone";
import { activationPlanForDate } from "../../shared/revenueActivationPlan";
import { initBlobs } from "./_shared";
import { listAllUserData, saveUserData } from "./_userData";

/** Hourly: set a one-line irisProactiveLine for accounts at evening wrap hour. */
export const config: Config = { schedule: "5 * * * *" };

export const handler: Handler = async (event) => {
  initBlobs(event);
  let set = 0;
  const now = new Date().toISOString();
  for (const { sessionId, data } of await listAllUserData()) {
    const tz = data.settings?.timezone ?? "America/Los_Angeles";
    const hour = localHour(tz);
    const wrap = data.settings?.eveningWrapHour ?? 20;
    if (hour !== wrap) continue;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
    const plan = activationPlanForDate(day);
    const line =
      plan?.tasks?.[0]?.label?.slice(0, 140) ||
      "Wind down: one open loop on Today worth closing before tomorrow.";
    if (data.irisProactiveLine === line && data.irisProactiveAt?.slice(0, 10) === now.slice(0, 10)) continue;
    await saveUserData(sessionId, { ...data, irisProactiveLine: line, irisProactiveAt: now });
    set++;
  }
  return { statusCode: 200, body: JSON.stringify({ set }) };
};