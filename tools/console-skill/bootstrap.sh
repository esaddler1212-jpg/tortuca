#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLONE="$ROOT/upstream"
UPSTREAM="${CONSOLE_SKILL_UPSTREAM:-https://github.com/Jakeschincariol/console-skill.git}"

echo "console-skill bootstrap — upstream: $UPSTREAM"
echo "Target clone: $CLONE"

if [[ -d "$CLONE/.git" ]]; then
  if [[ "${CONSOLE_SKILL_PULL:-}" == "1" ]]; then
    git -C "$CLONE" pull --ff-only
  else
    echo "Clone exists (set CONSOLE_SKILL_PULL=1 to pull)."
  fi
else
  git clone --depth 1 "$UPSTREAM" "$CLONE"
fi

echo ""
echo "Cherry-pick: tools/console-skill/CHERRY_PICK.md"
echo "Vantage rewrite: docs/VANTAGEGAMES_CONSOLE_SKILL_REWRITE.md"
echo "Analyze Tortuca: npm run vantage:console-analyze"