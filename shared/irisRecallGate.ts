import type { AskTurn } from "./agentGuardrails";
import { shouldRecallPlaybook } from "./irisPlaybook";

const FRESH_DELEGATE = /\b(Scout saved|Spoken summary|DUPLICATE BLOCKED|consult_specialist|research brief|Hub memos)\b/i;
const FOLLOW_UP = /^(and|also|what about|how about|ok|okay|yes|yeah|sure|thanks|thank you)\b/i;

/** Skip playbook RAG when the conversation already carries a fresh specialist answer. */
export function shouldRecallPlaybookGated(turns: AskTurn[], lastUser: string): boolean {
  if (!shouldRecallPlaybook(lastUser)) return false;
  const lastAssistant = [...turns].reverse().find((t) => t.role === "assistant")?.content ?? "";
  if (FRESH_DELEGATE.test(lastAssistant)) return false;
  if (lastUser.trim().length < 48 && FOLLOW_UP.test(lastUser.trim())) return false;
  return true;
}