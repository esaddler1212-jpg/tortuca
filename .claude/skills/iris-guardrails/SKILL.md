---
name: iris-guardrails
description: Change Iris ask, tools, memory, specialists, or research guardrails in Tortuca. Use when editing netlify/functions/ask.ts, _iris.ts, business-research, safeFact, or delegate deduplication.
---

# Iris guardrails (Tortuca)

## Before you edit

1. Read numeric limits in `shared/agentGuardrails.ts` — do not duplicate caps elsewhere.
2. Read `AGENTS.md` runtime policy table (auth, cost caps, privacy, delegates).

## Required checks after changes

```bash
npm run test:guardrails
npm run test:iris
npm run test:research   # if Scout touched
npm run test:thin       # if new /api route or client fetch
npm run test:os         # before PR
```

## Tooling rules

- Server tools: strict JSON schema, validate in TypeScript before side effects.
- New external API: Netlify function + session gate; add to `shared/thinProgrammingPolicy.ts`.
- Memory: only via `safeFact()`; never store credentials or long digit strings.
- Delegates: respect `shared/irisTeamActivity.ts` duplicate blocking.

## Privacy

- No student names in Iris context (Family Purpose).
- Inbox: subjects/senders only, not bodies with PII in fixtures.

## Docs

External code review handoff: `docs/DEEPSEEK_IRIS_CODE_REVIEW.md` (no secrets in prompts).