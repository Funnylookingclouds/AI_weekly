#!/usr/bin/env bash
# Hybrid test (AI-generated background clips + our own voice/music/graphics on top).
# Normalises AI clips (Sora app, Kling, Veo … any 9:16 mp4/mov) for video/src/hybrid/HybridEp7.tsx:
#   crop/scale to 1080x1920, 30 fps, no audio, then forward + reversed copy back-to-back (ping-pong loop, no jump cut).
# usage: scripts/hybrid_prep.sh <clip1> [clip2] [clip3]   → video/public/hybrid/clipN.mp4
# slots: clip1 = 1816 ward (hook + awkward + BA-DUM), clip2 = courtyard kids/beam, clip3 = AI clinic
set -euo pipefail
OUT="$(dirname "$0")/../video/public/hybrid"; mkdir -p "$OUT"
n=1
for src in "$@"; do
  tmp="$OUT/_fwd$n.mp4"
  ffmpeg -nostdin -y -loglevel error -i "$src" -an \
    -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1" \
    -c:v libx264 -crf 18 -pix_fmt yuv420p "$tmp"
  ffmpeg -nostdin -y -loglevel error -i "$tmp" -filter_complex "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]" \
    -map "[v]" -c:v libx264 -crf 18 -pix_fmt yuv420p "$OUT/clip$n.mp4"
  rm -f "$tmp"; echo "clip$n ← $src ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/clip$n.mp4") s loop)"
  n=$((n + 1))
done
