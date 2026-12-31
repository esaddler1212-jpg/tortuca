/** Active studio tasks — one active task per developer in sprint. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VANTAGEGAMES_DEVELOPER_GROUP } from "../shared/gameStudioDevelopers.ts";
import type { GameStudioTasksFile } from "../shared/gameStudioTasks.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const tasksPath = path.join(root, "shared/game-studio-tasks.json");

let failed = false;
const ok = (name: string, cond: boolean) => {
  console.log(`${cond ? "✓" : "✗"} ${name}`);
  if (!cond) failed = true;
};

ok("game-studio-tasks.json exists", fs.existsSync(tasksPath));
const file = JSON.parse(fs.readFileSync(tasksPath, "utf8")) as GameStudioTasksFile;
ok("sprint goal set", file.sprintGoal.length > 20);
ok("unique task IDs", new Set(file.tasks.map((t) => t.id)).size === file.tasks.length);
const developers = new Set(VANTAGEGAMES_DEVELOPER_GROUP.map((d) => d.id));
const queue = "docs/VANTAGEGAMES_COMPLETION_TODO.md";
const instructions = fs.readFileSync(path.join(root, queue), "utf8");
for (const t of file.tasks) {
  ok(
    `${t.id}: known owner and status`,
    developers.has(t.assignee) && ["pending", "active", "blocked", "done"].includes(t.status),
  );
  ok(`${t.id}: task and acceptance criteria`, Boolean(t.id && t.title?.trim() && t.verify?.trim()));
  if (t.doc) ok(`${t.id}: ${t.doc}`, fs.existsSync(path.join(root, t.doc)));
  if (t.doc === queue && t.status !== "done") {
    ok(`${t.id}: handoff in queue`, instructions.includes(`\`${t.id}\``));
  }
}
for (const d of VANTAGEGAMES_DEVELOPER_GROUP) {
  const tasks = file.tasks.filter((t) => t.assignee === d.id);
  const active = tasks.filter((t) => t.status === "active");
  // A finished or approval-blocked lane must not force an agent to start a live write.
  const idle = tasks.length > 0 && tasks.every((t) => t.status === "done" || t.status === "blocked");
  ok(`${d.id}: one active task or no remaining actionable work`, active.length === 1 || idle);
}
ok("completion audit doc referenced", file.sprintGoal.toLowerCase().includes("audit") || file.sprintGoal.toLowerCase().includes("vantagegames1"));
ok("ghost board task done", file.tasks.some((t) => t.id === "cn-s3-ghost" && t.status === "done"));

if (failed) process.exitCode = 1;
else console.log("check-game-studio-tasks: ok");