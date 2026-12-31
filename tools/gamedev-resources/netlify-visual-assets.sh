#!/usr/bin/env bash
# Fetch CC0 visual packs into game public/ folders during Netlify (browser deploy).
# Players never run this — only CI/build. See docs/BROWSER_VISUAL_DEPLOY.md
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
INSTALL="$ROOT/tools/gamedev-resources/install-free-packs.sh"

if [ ! -x "$INSTALL" ] && [ -f "$INSTALL" ]; then
  chmod +x "$INSTALL"
fi

echo "→ netlify-visual-assets: CC0 packs for browser build…"
bash "$INSTALL" --all --city-glb-full --hero-minis \
  --pbr-decks --nature-glb --roads-glb --suburban-glb --building-pbr \
  || {
    echo "WARN: install-free-packs.sh exited nonzero — continuing with in-git assets only"
  }

SEED="$ROOT/tools/gamedev-resources/seed-pack-fallbacks.sh"
if [[ -f "$SEED" ]]; then
  chmod +x "$SEED" 2>/dev/null || true
  bash "$SEED"
fi

echo "→ netlify-visual-assets done"