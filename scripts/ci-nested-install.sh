#!/usr/bin/env bash
# Install workspace packages required by root `npm run test:os` (static tsx imports into game apps).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
for dir in flight-nemulator vantage-games drive-world; do
  if [[ -f "$root/$dir/package-lock.json" ]]; then
    echo "ci-nested-install: $dir"
    npm ci --prefix "$root/$dir"
  fi
done