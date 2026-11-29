#!/usr/bin/env bash
# @pagesand Studio v4 episode build: (draft timings | ElevenLabs TTS) -> Remotion render -> -14 LUFS -> output/pagesand/
# Usage: scripts/build_pagesand.sh s01e03 [--draft]
#   --draft  silent animatic from estimated word timings (before the script is approved – CLAUDE.md §2)
set -euo pipefail
cd "$(dirname "$0")/.."
EP=${1:?episode id, e.g. s01e03}; MODE=${2:-}
JSON=scripts/episodes/pagesand-$EP-en.json
COMP=Pagesand$(echo "$EP" | tr a-z A-Z)
mkdir -p temp/v4/$EP output/pagesand video/public/v4/$EP
if [[ "$MODE" == "--draft" ]]; then
  python3 scripts/v4_draft_words.py "$JSON" video/src/v4/data/$EP.words.json
  python3 - "$EP" false <<'PY'
import json,sys; p=f"video/src/v4/episodes/{sys.argv[1]}.json"; d=json.load(open(p)); d["vo"]=False; json.dump(d,open(p,"w"),indent=2,ensure_ascii=False)
PY
else
  python3 scripts/tts.py "$JSON" temp/v4/$EP
  cp temp/v4/$EP/voiceover.mp3 video/public/v4/$EP/voiceover.mp3
  cp temp/v4/$EP/words.json video/src/v4/data/$EP.words.json
  python3 - "$EP" true <<'PY'
import json,sys; p=f"video/src/v4/episodes/{sys.argv[1]}.json"; d=json.load(open(p)); d["vo"]=True; json.dump(d,open(p,"w"),indent=2,ensure_ascii=False)
PY
fi
(cd video && [[ -d node_modules ]] || npm install --no-audit --no-fund)
(cd video && npx remotion render src/index.ts "$COMP" ../temp/v4/$EP/raw.mp4 --codec=h264 --video-bitrate=5.5M --audio-bitrate=256k --log=error)
J=$(ffmpeg -hide_banner -i temp/v4/$EP/raw.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
OUT=output/pagesand/$EP$([[ "$MODE" == "--draft" ]] && echo _animatic).mp4
ffmpeg -y -loglevel error -i temp/v4/$EP/raw.mp4 -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" \
  -ar 48000 -c:a aac -b:a 256k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size -of compact "$OUT"
echo "→ $OUT"
