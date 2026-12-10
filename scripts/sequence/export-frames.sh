#!/usr/bin/env bash
# Exports every frame tier of the home film from the 1080p source videos (see FRAME_SIZES in
# src/lib/sequenceConfig.ts). Run from the repo root:
#   bash scripts/sequence/export-frames.sh
# Requires ffmpeg and cwebp (brew install ffmpeg webp). Override a source with SRC_<name>=path.
#
#   sequence/               1920×1080  full frames, lightly sharpened (CAS)
#   sequence-lo/             960×540   full frames, the motion/early-load tier
#   sequence-portrait/       540×960   centre 608×1080 crop: what a portrait phone shows with cover fit
#   sequence-portrait-lo/    270×480
set -euo pipefail

declare -A SRC=(
  [sunglasses]="${SRC_sunglasses:-$HOME/Downloads/ai-images/1.mp4}"
  [sitting]="${SRC_sitting:-$HOME/Downloads/ai-images/2.mp4}"
  [zoom]="${SRC_zoom:-$HOME/Downloads/ai-images/3.mp4}"
  [explode]="${SRC_explode:-$HOME/Downloads/ai-images/4.mp4}"
  [fire]="${SRC_fire:-$HOME/projects/imagineArt/fire-angel.mp4}"
)
JOBS=$(getconf _NPROCESSORS_ONLN)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# encode <png dir> <dst dir> <cwebp args…>
encode() {
  local src=$1 dst=$2
  shift 2
  rm -rf "$dst" && mkdir -p "$dst"
  find "$src" -name 'frame_*.png' -print0 |
    xargs -0 -P "$JOBS" -I{} sh -c 'cwebp -quiet '"$*"' "$1" -o "'"$dst"'/$(basename "$1" .png).webp"' _ {}
}

for name in "${!SRC[@]}"; do
  echo "== $name (${SRC[$name]})"
  mkdir -p "$TMP/$name/full" "$TMP/$name/portrait"
  ffmpeg -v error -y -i "${SRC[$name]}" \
    -filter_complex "[0:v]split=2[a][b];[a]cas=0.35[full];[b]crop=608:1080,scale=540:960:flags=lanczos,cas=0.25[portrait]" \
    -map '[full]' -start_number 1 "$TMP/$name/full/frame_%04d.png" \
    -map '[portrait]' -start_number 1 "$TMP/$name/portrait/frame_%04d.png"
  encode "$TMP/$name/full" "public/sequence/$name" -q 76 -m 6 -sharp_yuv
  encode "$TMP/$name/full" "public/sequence-lo/$name" -q 62 -m 6 -resize 960 540
  encode "$TMP/$name/portrait" "public/sequence-portrait/$name" -q 72 -m 6 -sharp_yuv
  encode "$TMP/$name/portrait" "public/sequence-portrait-lo/$name" -q 60 -m 6 -resize 270 480
  echo "   $(ls "public/sequence/$name" | wc -l | tr -d ' ') frames"
done
