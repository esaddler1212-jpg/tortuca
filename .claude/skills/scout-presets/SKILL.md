---
name: scout-presets
description: Configures or extends Scout Business Researcher (templates, caps, pause_turn). Use when changing business-research handlers, research presets, Scout tools in Iris, or market-scan copy.
paths:
  - netlify/functions/business-research.ts
  - shared/businessResearch.ts
  - scripts/check-business-research.mts
---

# Scout / Business Researcher

## Guardrails (do not duplicate numbers)

Import limits from `shared/agentGuardrails.ts` only:

- Daily research runs per account
- Minimum query length before `runBusinessResearch`
- Context clamp for memos (see research context builders)

## Code touchpoints

| Area | Path |
|------|------|
| HTTP handler | `netlify/functions/business-research.ts` — **session required** |
| Templates / presets | `shared/businessResearch.ts` |
| Iris specialist | Scout paths in `netlify/functions/_irisSpecialists.ts` |
| Static checks | `scripts/check-business-research.mts` |

## Checklist for new preset or template

1. Validate inputs in TypeScript before any external fetch.
2. Extend `check-business-research.mts` if new required fields or tools.
3. Extend `scripts/check-agent-guardrails.mts` if new caps or wiring.
4. Run:

```bash
npm run test:research
npm run test:guardrails
```

## Iris integration

Research output must respect privacy rules in `AGENTS.md` (no student names in Iris context). Hand off external code review context via `docs/DEEPSEEK_IRIS_CODE_REVIEW.md` — no secrets in prompts.