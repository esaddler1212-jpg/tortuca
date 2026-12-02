#!/usr/bin/env bash
# Shallow-clone physics / terrain / VFX / nav upstream repos (gitignored under upstream/).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UP="$ROOT/upstream"
mkdir -p "$UP"

clone_one() {
  local name="$1"
  local url="$2"
  local dest="$UP/$name"
  if [[ -d "$dest/.git" ]]; then
    if [[ "${SIMULATION_UPSTREAM_PULL:-}" == "1" ]]; then
      echo "→ pull $name"
      git -C "$dest" pull --ff-only
    else
      echo "→ skip $name (exists; SIMULATION_UPSTREAM_PULL=1 to refresh)"
    fi
  else
    echo "→ clone $name"
    git clone --depth 1 "$url" "$dest"
  fi
}

clone_one "jolt-physics" "https://github.com/jrouwe/JoltPhysics.git"
clone_one "terrain3d" "https://github.com/TokisanGames/Terrain3D.git"
clone_one "effekseer" "https://github.com/effekseer/Effekseer.git"
clone_one "voxeltools" "https://github.com/arendvw/voxeltools.git"
clone_one "recastnavigation" "https://github.com/recastnavigation/recastnavigation.git"

echo ""
echo "Done. Cherry-pick: tools/simulation-upstream/CHERRY_PICK.md"
echo "Optional scan: bash tools/maya-sentinel/zip-repo-for-scan.sh $UP/jolt-physics"