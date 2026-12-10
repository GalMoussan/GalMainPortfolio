#!/usr/bin/env bash
# Builds the low-resolution frame tier the home film streams first (see FRAME_TIERS in
# src/lib/sequenceConfig.ts). Run from the repo root after re-exporting any sequence:
#   bash scripts/sequence/make-lo-frames.sh
# Requires cwebp (brew install webp).
set -euo pipefail

encode() { # <src root> <dst root> <width>
  local src=$1 dst=$2 width=$3
  for dir in "public/$src"/*/; do
    local name
    name=$(basename "$dir")
    mkdir -p "public/$dst/$name"
    find "$dir" -name 'frame_*.webp' -print0 |
      xargs -0 -P "$(getconf _NPROCESSORS_ONLN)" -I{} sh -c \
        'cwebp -quiet -q 50 -resize '"$width"' 0 "$1" -o "'"public/$dst/$name"'/$(basename "$1")"' _ {}
  done
}

encode sequence sequence-lo 480
encode sequence-portrait sequence-portrait-lo 216
