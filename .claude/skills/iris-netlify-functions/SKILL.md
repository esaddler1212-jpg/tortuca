---
name: iris-netlify-functions
description: Add or change Netlify serverless API routes for Tortuca IRIS. Use for new /api handlers, scheduled jobs, Blobs access, or session auth.
---

# Netlify functions (Tortuca patterns)

## Read first

- Cursor plugin skill: **netlify-functions** (modern `export default` + `Config`, scheduled `config.schedule`).
- Repo: `netlify/functions/_shared.ts` — `getValidSession`, `initBlobs`, cookies.

## New private endpoint checklist

1. Create `netlify/functions/<name>.ts`.
2. Call `getValidSession` → 401 if missing (match existing handlers).
3. Wrap `JSON.parse(event.body)` in try/catch.
4. Add basename to `SESSION_REQUIRED_HANDLERS` in `shared/thinProgrammingPolicy.ts`.
5. Client: use `authHeaders()` from settings/session; add row to `CLIENT_FETCHES_REQUIRE_AUTH`.
6. Run `npm run test:thin`.

## Public data endpoints

Only if truly public (Pulse, flight). Document abuse risk in `docs/OS_FULL_AUDIT_2026-12.md`. Prefer cache headers like `pulse.ts`.

## Scheduled jobs

Must exist as files listed in `SCHEDULED_HANDLERS` in thin policy. Cron in `export const config: Config`.

## Env

Use `Netlify.env.get("VAR")` in functions when following Netlify docs; this repo often uses `process.env` in handlers — match neighboring files.

## Blobs

User state: `_userData.ts`. Do not store secrets in Blobs. See netlify-blobs plugin skill for store scoping.