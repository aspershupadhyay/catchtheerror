#!/bin/bash
# film.sh <assets dir> <work dir> <out.mp4>: the cinematic cut (phone, laptop, monitor). Needs python with bpy as $PY.
# Assets (CC0, polyhaven.com): smoked_walnut_veneer as diff/rough/nor_gl.jpg, hotel_room.hdr shrunk to hotel1k.hdr, potted_plant_04 in plant/.
set -e; K=$(cd "$(dirname "$0")" && pwd); T=$1; W=$2; O=$3; PY=${PY:-python3}; mkdir -p "$W"
[ -f "$T/keys.png" ] || node "$K/ui/keys.js" "$T"
while read s a b; do rm -rf "$W/$s.tmp"; $PY "$K/scene.py" $s "$W/../ui/$s" "$T" "$W/$s" --fps 24 --spp 10 --scale 75 --from $a --to $b 2>&1 | grep -E "FRAME|Error" || true
  ffmpeg -v error -y -framerate 24 -start_number $a -i "$W/$s/%04d.png" -c:v ffv1 "$W/$s.mkv"; done <<< $'chat 24 74\narticle 60 110\ndashboard 64 138'
ffmpeg -v error -y -i "$W/chat.mkv" -i "$W/article.mkv" -i "$W/dashboard.mkv" -filter_complex "concat=n=3,scale=1080:1920:flags=lanczos,unsharp=5:5:.5,noise=alls=4:allf=t,format=yuv420p" -c:v libx264 -crf 16 -preset slow -movflags +faststart "$O"
