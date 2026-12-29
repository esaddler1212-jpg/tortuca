#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLONE="$ROOT/upstream"
UPSTREAM="${GAMEFEEL_UPSTREAM:-https://github.com/deepnight/gamefeel.git}"

echo "deepnight-gamefeel bootstrap — upstream: $UPSTREAM"
if [[ -d "$CLONE/.git" ]]; then
  if [[ "${GAMEFEEL_PULL:-}" == "1" ]]; then
    git -C "$CLONE" pull --ff-only
  else
    echo "Clone exists (set GAMEFEEL_PULL=1 to pull)."
  fi
else
  git clone --depth 1 "$UPSTREAM" "$CLONE"
fi
echo "Reference: Options.hx, Camera.hx, Hero.hx — MIT. Skill: .claude/skills/city-nights-gamefeel/"