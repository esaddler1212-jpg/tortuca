#!/usr/bin/env bash
# When Kenney git clones or AmbientCG fail, keep PV-4 console paths valid for deploy QA.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DRIVE="$ROOT/drive-world/public"
FLIGHT="$ROOT/flight-nemulator/public"
MODULAR="$FLIGHT/models/kenney-modular"
PBR="$DRIVE/textures/ambientcg"

write_index() {
  local dir="$1"
  local source="$2"
  python3 - <<PY
import glob, json, os
dir = "$dir"
files = sorted(os.path.basename(p) for p in glob.glob(os.path.join(dir, "*.glb")))
if not files:
    raise SystemExit(0)
with open(os.path.join(dir, "index.json"), "w", encoding="utf-8") as f:
    json.dump({"files": files, "source": "$source"}, f)
print(f"seed-pack-fallbacks: wrote {len(files)} entries → {dir}/index.json")
PY
}

seed_pack_from_modular() {
  local dest="$1"
  local label="$2"
  mkdir -p "$dest"
  if [[ -f "$dest/index.json" ]]; then
    return 0
  fi
  if [[ ! -d "$MODULAR" ]] || [[ -z "$(find "$MODULAR" -maxdepth 1 -name '*.glb' -print -quit)" ]]; then
    echo "seed-pack-fallbacks: skip $label (no modular GLBs)"
    return 0
  fi
  find "$MODULAR" -maxdepth 1 -name '*.glb' | head -24 | while read -r f; do
    cp -n "$f" "$dest/"
  done
  write_index "$dest" "kenney-modular-fallback-$label"
}

seed_pack_from_modular "$DRIVE/models/kenney-city" "city"
seed_pack_from_modular "$DRIVE/models/kenney-roads" "roads"

if [[ ! -f "$PBR/building-facade.jpg" ]] && [[ -f "$PBR/deck-asphalt.jpg" ]]; then
  cp -f "$PBR/deck-asphalt.jpg" "$PBR/building-facade.jpg"
  echo "seed-pack-fallbacks: building-facade.jpg ← deck-asphalt.jpg"
fi