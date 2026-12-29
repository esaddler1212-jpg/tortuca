/**
 * Workspace rituals — mood presets Iris can start via voice (modules + spoken checklist).
 * Local OS actions (open apps, HA scenes) live on the Mac sidecar (`tools/mac-sidecar/`).
 */
import type { HudModuleId } from "./hudModules";

export interface WorkspaceRitual {
  id: string;
  title: string;
  aliases: string[];
  modules: HudModuleId[];
  spokenChecklist: string[];
  /** Hint for Woodhouse sidecar `run_workspace_ritual` (optional). */
  sidecarScene?: string;
}

export const WORKSPACE_RITUALS: WorkspaceRitual[] = [
  {
    id: "coding",
    title: "Neural coding block",
    aliases: ["coding", "code", "developer", "build", "tortuca"],
    modules: ["plan", "today", "ecs"],
    spokenChecklist: [
      "Open Plan for the slice you're finishing",
      "Today for leave-by and todos",
      "ECS log if you're shipping network work",
    ],
    sidecarScene: "focus",
  },
  {
    id: "revenue",
    title: "Revenue OS hour",
    aliases: ["revenue", "money", "shopify", "thumbnail", "jan prep"],
    modules: ["hub", "research", "team"],
    spokenChecklist: ["Hub Money for MTD", "One Scout pass if pricing is open", "Team for Revenue OS checkboxes"],
    sidecarScene: "study",
  },
  {
    id: "north_star",
    title: "North Star block",
    aliases: ["north star", "school", "youth", "family purpose"],
    modules: ["today", "plan"],
    spokenChecklist: ["Today for school timing", "Plan for North Star handoffs — no student names in voice"],
    sidecarScene: "daylight",
  },
  {
    id: "game_studio",
    title: "Game studio slice",
    aliases: ["game", "nightshift", "skyring", "city nights", "battleworld", "vantage"],
    modules: ["team", "hub"],
    spokenChecklist: ["Team Game studio for active slice", "Log status when the slice is done"],
    sidecarScene: "gaming",
  },
  {
    id: "research",
    title: "Research sanctuary",
    aliases: ["research", "study", "scout", "read"],
    modules: ["research", "hub"],
    spokenChecklist: ["Research module for Scout presets", "Hub memos for what to keep"],
    sidecarScene: "study",
  },
  {
    id: "cyber_audit",
    title: "Ops & auditor mode",
    aliases: ["audit", "weekly auditor", "guardrails", "ops"],
    modules: ["team", "apps"],
    spokenChecklist: ["Team Weekly auditor card", "Apps for Woodhouse node health"],
    sidecarScene: "cyber",
  },
];

export function ritualById(id: string): WorkspaceRitual | undefined {
  return WORKSPACE_RITUALS.find((r) => r.id === id);
}

export function ritualIdsForTool(): string[] {
  return WORKSPACE_RITUALS.map((r) => r.id);
}