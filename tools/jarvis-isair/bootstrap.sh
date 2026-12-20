#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
CLONE="${JARVIS_ISAIR_CLONE:-$ROOT/Jarvis}"
UPSTREAM="${JARVIS_ISAIR_UPSTREAM:-https://github.com/isair/jarvis.git}"

echo "isair/jarvis bootstrap — upstream: $UPSTREAM"
if [[ -d "$CLONE/.git" ]]; then
  if [[ "${JARVIS_ISAIR_PULL:-0}" == "1" ]]; then
    git -C "$CLONE" pull --ff-only
  fi
else
  git clone --depth 1 "$UPSTREAM" "$CLONE"
fi

cat <<EOF

Clone: $CLONE
macOS: cd "$CLONE" && bash scripts/run_macos.sh
Config: ~/.config/jarvis/config.json

Tortuca uses Iris (Netlify) as system of record; isair Jarvis is optional room voice on the Mac.
Commercial use requires a license from upstream — see LICENSE in the clone.

Verify (manual):
  - Microphone + local model server (Ollama or OpenAI-compatible)
  - MCP entries optional; Woodhouse node: tools/mac-sidecar/README.md

EOF