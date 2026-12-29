---
name: tortuca-thin-auditor
description: Maintains the thin programming static auditor for Tortuca Netlify handlers and client API wiring. Use when adding or changing netlify/functions, session gates, thinProgrammingPolicy buckets, or client fetch to /api.
paths:
  - netlify/functions/**
  - shared/thinProgrammingPolicy.ts
  - scripts/check-thin-programming.mts
---

# Thin programming auditor

## Policy file

`shared/thinProgrammingPolicy.ts` — single source for buckets:

- `SESSION_REQUIRED_HANDLERS` — private APIs (Google session)
- `PUBLIC_HANDLERS` — intentional no-session (document abuse risk)
- `SCHEDULED_HANDLERS` — cron jobs
- `KEYED_API_HANDLERS` — shared-secret ingest (not Google session)
- `UNSESSIONED_SENSITIVE_HANDLERS` — known exposure (woodhouse, FP backup)

Every **non-`_`** basename under `netlify/functions/*.ts` must appear in exactly one bucket (`check-thin-programming.mts` enforces **420+** checks).

## Adding a handler

1. Implement handler with `getValidSession` when private; safe `JSON.parse` in try/catch for bodies.
2. Register basename in the correct policy array.
3. If the client calls it, add to `CLIENT_FETCHES_REQUIRE_AUTH` (or document as public).
4. Run `npm run test:thin`.

## Adding a public endpoint

Only for truly public data (Pulse, flight, game HUD GETs). Add to `PUBLIC_HANDLERS` and note risk in `docs/OS_FULL_AUDIT_2026-12.md` or `docs/OS_AUDIT_PASS3_2026-12.md`.

## Gate

```bash
npm run test:thin
```

Never remove handlers from policy to green tests — classify them correctly.

See `AGENTS.md` and `.claude/skills/iris-netlify-functions/SKILL.md`.