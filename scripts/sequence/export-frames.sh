#!/usr/bin/env bash
# Exports every frame tier of a film reel from its 1080p source videos (see FRAME_SETS in
# src/lib/sequenceConfig.ts). Each frame is AI-upscaled to a 4K master (upscale.py), and every
# tier is cut from that master, so even the smaller tiers are supersampled. Run from the repo root:
#   bash scripts/sequence/export-frames.sh [name ...]               home reel (default: every shot)
#   REEL=services bash scripts/sequence/export-frames.sh [name ...]  services reel, under public/services/
# Requires ffmpeg, cwebp (brew install ffmpeg webp) and python3 with torch, numpy and pillow.
# Override a source with SRC_<name>=path.
#
#   sequence-uhd/           3840×2160  for screens that show more than 1080p (Retina laptops, 4K/5K)
#   sequence/               1920×1080
#   sequence-lo/             960×540   the motion/early-load tier
#   sequence-portrait/       720×1280  a 1216×2160 slice of the master: what a portrait phone shows with
#                                      cover fit. Centred, or following the subject along CROP_X[name]
#                                      ("frame:x …", the slice's left edge in master pixels, eased linearly)
#   sequence-portrait-lo/    270×480
set -euo pipefail

REEL=${REEL:-home}
SERVICES_SRC="$(cd "$(dirname "$0")/../../.." && pwd)/services-clips/src"
declare -A SRC CROP_X
# WebP quality per tier.
declare -A Q=([uhd]=66 [full]=76 [lo]=62 [portrait]=70 [portrait_lo]=60)
case $REEL in
  home)
    OUT=public
    SRC=(
      [sunglasses]="${SRC_sunglasses:-$HOME/Downloads/ai-images/1.mp4}"
      [sitting]="${SRC_sitting:-$HOME/Downloads/ai-images/2.mp4}"
      [zoom]="${SRC_zoom:-$HOME/Downloads/ai-images/3.mp4}"
      [explode]="${SRC_explode:-$HOME/Downloads/ai-images/4.mp4}"
      [fire]="${SRC_fire:-$HOME/projects/imagineArt/fire-angel.mp4}"
    )
    ;;
  services)
    OUT=public/services
    # Google Flow clips (Veo, 1080p upscale) kept beside the repo, in GalsPortfolio/services-clips.
    SRC=(
      [plan]="${SRC_plan:-$SERVICES_SRC/c1b-1080p.mp4}"
      [code]="${SRC_code:-$SERVICES_SRC/c2b-1080p.mp4}"
      [spark]="${SRC_spark:-$SERVICES_SRC/c3a-1080p.mp4}"
      [system]="${SRC_system:-$SERVICES_SRC/c4a-1080p.mp4}"
      [shipped]="${SRC_shipped:-$SERVICES_SRC/c5b-1080p.mp4}"
    )
    # The subject sits right of centre in most shots, and walks left across `shipped`.
    CROP_X=(
      [plan]="1:1380"
      [code]="1:1340 45:1340 75:1650"
      [spark]="1:1450 120:1800 188:1950"
      [system]="1:1800 188:2000"
      [shipped]="1:2080 40:2080 62:1500 93:500 188:380"
    )
    # The glow, particles and linework keep ~50% more real detail than the home footage at the
    # same quality: these settings make the frames 18% lighter, softening only what a 3× zoom shows.
    Q=([uhd]=46 [full]=58 [lo]=50 [portrait]=56 [portrait_lo]=50)
    ;;
  *)
    echo "unknown REEL: $REEL" >&2
    exit 1
    ;;
esac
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

# crop_table <name> <frame count>: "frame_NNNN x" per frame, x interpolated between CROP_X keyframes.
crop_table() {
  awk -v keys="${CROP_X[$1]:-1:1312}" -v n="$2" 'BEGIN {
    k = split(keys, kv, " ")
    for (i = 1; i <= k; i++) { split(kv[i], p, ":"); f[i] = p[1]; x[i] = p[2] }
    for (j = 1; j <= n; j++) {
      v = j <= f[1] ? x[1] : x[k]
      for (i = 1; i < k; i++) if (j >= f[i] && j <= f[i + 1]) { v = x[i] + (x[i + 1] - x[i]) * (j - f[i]) / (f[i + 1] - f[i]); break }
      printf "frame_%04d %d\n", j, int(v / 2) * 2
    }
  }'
}

# encode_portrait <name> <master dir> <dst dir> <cwebp args…>: the 1216×2160 slice at the shot's crop table.
encode_portrait() {
  local name=$1 src=$2 dst=$3
  shift 3
  rm -rf "$dst" && mkdir -p "$dst"
  crop_table "$name" "$(find "$src" -name 'frame_*.png' | wc -l)" |
    xargs -P "$JOBS" -n 2 sh -c 'cwebp -quiet '"$*"' -crop "$2" 0 1216 2160 "'"$src"'/$1.png" -o "'"$dst"'/$1.webp"' _
}

for name in "${NAMES[@]}"; do
  echo "== $REEL/$name (${SRC[$name]})"
  mkdir -p "$TMP/$name/src"
  ffmpeg -v error -y -i "${SRC[$name]}" -start_number 1 "$TMP/$name/src/frame_%04d.png"
  python3 "$HERE/upscale.py" "$TMP/$name/src" "$TMP/$name/4k"
  encode "$TMP/$name/4k" "$OUT/sequence-uhd/$name" -q "${Q[uhd]}" -m 6 -sharp_yuv
  encode "$TMP/$name/4k" "$OUT/sequence/$name" -q "${Q[full]}" -m 6 -sharp_yuv -resize 1920 1080
  encode "$TMP/$name/4k" "$OUT/sequence-lo/$name" -q "${Q[lo]}" -m 6 -resize 960 540
  encode_portrait "$name" "$TMP/$name/4k" "$OUT/sequence-portrait/$name" -q "${Q[portrait]}" -m 6 -sharp_yuv -resize 720 1280
  encode_portrait "$name" "$TMP/$name/4k" "$OUT/sequence-portrait-lo/$name" -q "${Q[portrait_lo]}" -m 6 -resize 270 480
  rm -rf "${TMP:?}/$name"
  echo "   $(ls "$OUT/sequence-uhd/$name" | wc -l | tr -d ' ') frames"
done
