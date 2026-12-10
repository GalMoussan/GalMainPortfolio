#!/usr/bin/env bash
# Exports every frame tier of the home film from the 1080p source videos (see FRAME_SIZES in
# src/lib/sequenceConfig.ts). Each frame is AI-upscaled to a 4K master (upscale.py), and every
# tier is cut from that master, so even the smaller tiers are supersampled. Run from the repo root:
#   bash scripts/sequence/export-frames.sh [name ...]      (default: every sequence)
# Requires ffmpeg, cwebp (brew install ffmpeg webp) and python3 with torch, numpy and pillow.
# Override a source with SRC_<name>=path.
#
#   sequence-uhd/           3840×2160  for screens that show more than 1080p (Retina laptops, 4K/5K)
#   sequence/               1920×1080
#   sequence-lo/             960×540   the motion/early-load tier
#   sequence-portrait/       720×1280  centre 1216×2160 crop: what a portrait phone shows with cover fit
#   sequence-portrait-lo/    270×480
set -euo pipefail

declare -A SRC=(
  [sunglasses]="${SRC_sunglasses:-$HOME/Downloads/ai-images/1.mp4}"
  [sitting]="${SRC_sitting:-$HOME/Downloads/ai-images/2.mp4}"
  [zoom]="${SRC_zoom:-$HOME/Downloads/ai-images/3.mp4}"
  [explode]="${SRC_explode:-$HOME/Downloads/ai-images/4.mp4}"
  [fire]="${SRC_fire:-$HOME/projects/imagineArt/fire-angel.mp4}"
)
NAMES=("$@")
[ ${#NAMES[@]} -eq 0 ] && NAMES=("${!SRC[@]}")
JOBS=$(getconf _NPROCESSORS_ONLN)
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# encode <master dir> <dst dir> <cwebp args…>
encode() {
  local src=$1 dst=$2
  shift 2
  rm -rf "$dst" && mkdir -p "$dst"
  find "$src" -name 'frame_*.png' -print0 |
    xargs -0 -P "$JOBS" -I{} sh -c 'cwebp -quiet '"$*"' "$1" -o "'"$dst"'/$(basename "$1" .png).webp"' _ {}
}

PORTRAIT_CROP="-crop 1312 0 1216 2160"
for name in "${NAMES[@]}"; do
  echo "== $name (${SRC[$name]})"
  mkdir -p "$TMP/$name/src"
  ffmpeg -v error -y -i "${SRC[$name]}" -start_number 1 "$TMP/$name/src/frame_%04d.png"
  python3 "$HERE/upscale.py" "$TMP/$name/src" "$TMP/$name/4k"
  encode "$TMP/$name/4k" "public/sequence-uhd/$name" -q 66 -m 6 -sharp_yuv
  encode "$TMP/$name/4k" "public/sequence/$name" -q 76 -m 6 -sharp_yuv -resize 1920 1080
  encode "$TMP/$name/4k" "public/sequence-lo/$name" -q 62 -m 6 -resize 960 540
  encode "$TMP/$name/4k" "public/sequence-portrait/$name" -q 70 -m 6 -sharp_yuv $PORTRAIT_CROP -resize 720 1280
  encode "$TMP/$name/4k" "public/sequence-portrait-lo/$name" -q 60 -m 6 $PORTRAIT_CROP -resize 270 480
  rm -rf "${TMP:?}/$name"
  echo "   $(ls "public/sequence-uhd/$name" | wc -l | tr -d ' ') frames"
done
