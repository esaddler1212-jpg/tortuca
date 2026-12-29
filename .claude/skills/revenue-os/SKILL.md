---
name: revenue-os
description: Work on Revenue OS — Shopify Easy Supply, thumbnail service, launch checklist, Hub Money. Use when editing shared/revenueOs.ts, Shopify functions, or Revenue panels.
---

# Revenue OS (Tortuca)

## Source of truth

- `docs/REVENUE_OS.md` — mix (60% shop / 40% thumbnails), hours, bootstrap ads
- `docs/REVENUE_OS_JAN2027_ACTIVATION.md` — dated checklist
- `shared/revenueOs.ts` — checklist ids, brief lines for Iris
- `netlify/functions/_shopify.ts` + `shopify-store` — live store snapshot

## Commerce policy

- **Primary storefront:** Shopify through Jan 2027 activation (`shared/medusaIrisBridge.ts` on revenue branches).
- Optional Sure ledger: read-only proxy only; Hub Money stays MTD authority.

## Iris

- Use `shopifyContextForIris`, `revenueContextForIris` patterns in `src/App.tsx` extras — keep under `clampIrisContext`.

## Tests

```bash
npm run test:time    # money / hub strings
npm run test:guardrails
npm run test:os
```

On revenue branch: `npm run test:revenue-os` if present.