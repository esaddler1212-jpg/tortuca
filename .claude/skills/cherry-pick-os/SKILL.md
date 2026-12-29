---
name: cherry-pick-os
description: Deep-dives external GitHub repos for Tortuca integration (docs, catalogs, optional tools). Use when cloning unfamiliar OSS, cherry-picking game tools, or updating CHERRY_PICK / gamedev indexes.
---

# Cherry-pick open source (Tortuca)

## Safety first

Before `npm ci`, Docker, or MCP on an **unfamiliar** repo:

1. Zip the tree.
2. Run **[MAYA Sentinel](https://github.com/MAYA-Platform/MAYA-Sentinel)** locally (`tools/maya-sentinel/README.md`).
3. Do not paste secrets or `.env` into agent chats.

Sentinel does not run on Netlify; it complements `npm run scan:secrets` on **this** repo.

## Tortuca integration patterns

| Outcome | Where |
|---------|--------|
| API catalog / Iris hints | `gamedev-resources/`, `tools/public-apis/` |
| PlayCanvas / game ideas only | `tools/summer-engine-templates/CHERRY_PICK.md` |
| Research write-ups | `drive-world/research/findings/*.md` — **no** Craft `capture/` blobs in git |
| Bootstrap scripts | `tools/*/bootstrap.sh` + `npm run test:upstream-tools` |

Update index docs when adding a pin:

- `docs/CHERRY_PICK_OPEN_SOURCE.md` (if present)
- `docs/GAMEDEV_RESOURCES.md`

## Commands (this repo)

```bash
npm run gamedev-resources:sync
npm run test:gamedev-resources
npm run test:maya-sentinel
```

## Scope discipline

- Minimize PWA surface — docs and server tools preferred over embedding marketplaces (`AGENTS.md`).
- Port game **ideas** to PlayCanvas/City Nights; do not commit Godot runtime into Alfred shell unless explicitly requested.