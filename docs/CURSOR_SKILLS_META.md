# Cursor skill package metadata (A12)

Cloud and repo skills under `.claude/skills/<name>/` should include:

```json
{
  "name": "tortuca-thin-auditor",
  "version": "1.0.0",
  "owner": "ecs-network",
  "categories": ["guardrails", "ci"],
  "complexity": "medium",
  "paths": ["shared/thinProgrammingPolicy.ts", "scripts/check-*.mts"]
}
```

Optional private upload to a self-hosted ModelScope Ultron Skill Hub — never commit secrets or student PII in skill bodies.