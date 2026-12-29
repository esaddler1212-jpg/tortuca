---
name: tortuca-regression-suite
description: Full Tortuca regression before PR or deploy preview.
---

1. From repo root: `bash scripts/ci-nested-install.sh` (flight-nemulator, vantage-games, drive-world) before full gate.
2. `npm run test:guardrails` then `npm run test:thin` (420+ handler policy checks).
3. Run `npm run test:os` (build, Iris, research, flight-nemulator, game-finish, vantage-production wiring).
4. If you touched only `drive-world/`, still run `npm run test:city-nights-complete`.
5. If you touched only `flight-nemulator/`, still run `npm run test:battleworld-complete`.
6. Never weaken `AGENTS.md` session gates, `safeFact`, or Netlify secrets checks to green tests.
7. Commit only when the suite you ran is green; cite commands in PR body.