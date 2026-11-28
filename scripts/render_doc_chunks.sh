#!/usr/bin/env bash
# render_doc_chunks.sh <episode-id> <voice-dir> <composition> <out.mp4> [chunk=2000]
# Long 16:9 render in resumable chunks (muted video) + one audio pass, then concat + -14 LUFS.
set -euo pipefail
cd "$(dirname "$0")/.."
ID=$1; VD=$2; COMP=$3; OUT=$4; CH=${5:-2000}
WD=temp/chunks_$COMP; mkdir -p $WD
cp "scripts/episodes/$ID.words.json" video/src/data/words.json
python3 -c "import json,sys;d=json.load(open(sys.argv[1]));json.dump({'tail':d.get('tail',0.6)},open('video/src/data/meta.json','w'))" "scripts/episodes/$ID.json"
cp "$VD/voiceover.mp3" video/public/voiceover.mp3
printf '// Active episode – change this one line to rebuild another week\n// (also copy the matching scripts/episodes/<id>.json to scripts/episode.json).\nexport * from "./episodes/none";\n' > video/src/episode.ts
cd video && npx tsc && npx remotion bundle src/index.ts --out-dir ../$WD/bundle --log=error >/dev/null
N=$(npx remotion compositions ../$WD/bundle --log=error 2>/dev/null | awk -v c="$COMP" '$1==c {print $4}')
echo "frames=$N"
i=0; : > ../$WD/list.txt
for ((s=0; s<N; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $N ] && e=$((N-1))
  f=../$WD/part_$(printf %03d $i).mp4
  [ -s "$f" ] || npx remotion render ../$WD/bundle "$COMP" "$f" --frames=$s-$e --muted --codec=h264 --video-bitrate=8M --log=error --concurrency=4
  echo "file '$(realpath $f)'" >> ../$WD/list.txt; echo "chunk $i done ($s-$e)"; i=$((i+1))
done
[ -s ../$WD/audio.wav ] || npx remotion render ../$WD/bundle "$COMP" ../$WD/audio.wav --codec=wav --log=error
cd ..
ffmpeg -y -loglevel error -f concat -safe 0 -i $WD/list.txt -i $WD/audio.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le $WD/joined.mkv
J=$(ffmpeg -hide_banner -i $WD/joined.mkv -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i $WD/joined.mkv -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OUT"
du -h "$OUT"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"; echo RENDER_DONE
