#!/usr/bin/env bash
# render.sh <Composition> <out.mp4> [chunk=2000]
# Pagesand long-form render: resumable chunks (PCM audio) → concat → -14 LUFS → final x264 crf 20.
# Assets must already be in video/public/pagesand/ and video/src/pagesand/data/.
set -euo pipefail
cd "$(dirname "$0")/../.."
COMP=$1; OUT=$2; CH=${3:-2000}
WD=temp/chunks_$COMP; mkdir -p "$WD" "$(dirname "$OUT")"
cd video && npx tsc && npx remotion bundle src/index.ts --out-dir ../$WD/bundle --log=error >/dev/null
N=$(npx remotion compositions ../$WD/bundle 2>/dev/null | awk -v c="$COMP" '$1==c {print $4}')
[ -n "$N" ] || { echo "could not read frame count"; exit 1; }
echo "frames=$N"
i=0; : > ../$WD/list.txt
for ((s=0; s<N; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $N ] && e=$((N-1))
  f=../$WD/part_$(printf %03d $i).mkv
  [ -s "$f" ] || npx remotion render ../$WD/bundle "$COMP" "$f" --frames=$s-$e --codec=h264 --audio-codec=pcm-16 --video-bitrate=10M --log=error --concurrency=4 ${GL:+--gl=$GL}
  echo "file '$(realpath $f)'" >> ../$WD/list.txt; echo "chunk $i done ($s-$e) $(date +%T)"; i=$((i+1))
done
cd ..
ffmpeg -y -loglevel error -f concat -safe 0 -i $WD/list.txt -c copy $WD/joined.mkv
J=$(ffmpeg -hide_banner -i $WD/joined.mkv -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i $WD/joined.mkv \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
du -h "$OUT"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"; echo RENDER_DONE
