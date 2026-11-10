#!/bin/bash
# Render Blender layer shots and encode each to public/doc/<video>/shots/<name>.mp4
# usage: scripts/blender/render_shots.sh <video> <shots.json> <img dir> shot...
set -e
V=$1; J=$2; I=$3; shift 3
B=~/tools/blender-4.2.23-linux-x64/blender
F=out/blender/$V; O=public/doc/$V/shots; mkdir -p $F $O
for s in "$@"; do
  rm -rf $F/$s
  $B -b -P scripts/blender/layer_shots.py -- $J $I $F $s > $F/$s.log 2>&1
  ffmpeg -hide_banner -loglevel error -y -framerate 30 -i $F/$s/f_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 17 $O/$s.mp4
  rm -rf $F/$s
  echo "done $s"
done
