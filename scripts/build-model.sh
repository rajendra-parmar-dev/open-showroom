#!/usr/bin/env bash
# Compresses a downloaded car model for the web.
# Usage: scripts/build-model.sh <raw-assets folder> <public slug> [simplify ratio, 1 = off]
set -euo pipefail
src="raw-assets/$1/model.glb"
out="public/models/$2-v1.glb"
ratio="${3:-1}"
simplify=false
[ "$ratio" != "1" ] && simplify=true
npx --yes @gltf-transform/cli@4 optimize "$src" "$out" \
  --compress draco --texture-compress webp --texture-size 1024 \
  --simplify "$simplify" --simplify-ratio "$ratio" --simplify-error 0.0006 \
  --palette false --instance false --join true --flatten true 2>&1 | grep -E "info:|error" || true
ls -la "$out" | awk '{printf "%s %.1f MB\n", $9, $5/1e6}'
