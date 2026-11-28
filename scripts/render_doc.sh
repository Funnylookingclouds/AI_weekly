#!/usr/bin/env bash
# render_doc.sh <episode-id> <voice-dir> <composition> <out.mp4> – 16:9 documentary render (1080p60, 8 Mbps) + -14 LUFS
set -euo pipefail
cd "$(dirname "$0")/.."
ID=$1; VD=$2; COMP=$3; OUT=$4
cp "scripts/episodes/$ID.words.json" video/src/data/words.json
python3 -c "import json,sys;d=json.load(open(sys.argv[1]));json.dump({'tail':d.get('tail',0.6)},open('video/src/data/meta.json','w'))" "scripts/episodes/$ID.json"
cp "$VD/voiceover.mp3" video/public/voiceover.mp3
printf '// Active episode – change this one line to rebuild another week\n// (also copy the matching scripts/episodes/<id>.json to scripts/episode.json).\nexport * from "./episodes/none";\n' > video/src/episode.ts
(cd video && npx tsc && npx remotion render src/index.ts "$COMP" ../temp/doc_raw.mp4 --codec=h264 --video-bitrate=8M --audio-bitrate=256k --log=error --concurrency=4)
J=$(ffmpeg -hide_banner -i temp/doc_raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i temp/doc_raw.mp4 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OUT"
du -h "$OUT"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
