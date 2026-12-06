#!/usr/bin/env bash
# make_short.sh <master.mp4> <start-s> <end-s> "<TOP LINE>" "<SECOND LINE>" <out.mp4>
# Vertical 1080×1920 Short cut from the 16:9 master: blurred fill, video in the middle,
# title on top, "full story" call-out at the bottom, last 2.5 s end card. 5.5 Mbps, -14 LUFS.
set -euo pipefail
M=$1; S=$2; E=$3; T1=$4; T2=$5; OUT=$6
D=$(python3 -c "print(round($E-$S+0.6,2))")
FONT=/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf
SANSB=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
esc() { printf '%s' "$1" | sed "s/'/\\\\\\\\'/g; s/:/\\\\:/g"; }
ffmpeg -y -loglevel error -ss "$S" -t "$D" -i "$M" -filter_complex "
[0:v]split=2[a][b];
[a]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.05:saturation=0.8[bg];
[b]scale=1080:-2[fg];
[bg][fg]overlay=0:(H-h)/2-40,
drawbox=x=0:y=150:w=1080:h=330:color=0xefe2c4@0.96:t=fill,
drawbox=x=0:y=476:w=1080:h=8:color=0x1f1b16:t=fill,
drawtext=fontfile=$FONT:text='$(esc "$T1")':fontsize=92:fontcolor=0x1f1b16:x=(w-text_w)/2:y=205,
drawtext=fontfile=$FONT:text='$(esc "$T2")':fontsize=62:fontcolor=0xd9483b:x=(w-text_w)/2:y=335,
drawbox=x=90:y=1420:w=900:h=150:color=0xd9483b:t=fill,
drawbox=x=90:y=1420:w=900:h=150:color=0x1f1b16:t=6,
drawtext=fontfile=$SANSB:text='FULL STORY ON PAGESAND ▶':fontsize=50:fontcolor=0xfbf4e2:x=(w-text_w)/2:y=1470,
fade=t=out:st=$(python3 -c "print(round($D-0.4,2))"):d=0.4[v];
[0:a]loudnorm=I=-14:TP=-1.5,afade=t=out:st=$(python3 -c "print(round($D-0.5,2))"):d=0.5[aa]" \
  -map "[v]" -map "[aa]" -c:v libx264 -preset medium -b:v 5.5M -maxrate 6M -bufsize 11M -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -movflags +faststart "$OUT"
du -h "$OUT"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
