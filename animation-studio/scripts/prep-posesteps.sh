#!/bin/bash
# prep-posesteps.sh JOB "BASE:POSE,POSE;BASE:POSE;..."  (names without .png, from assets/incoming/JOB/)
# Bases -> public/doc/JOB/<name>.jpg ; pose steps -> public/doc/JOB/<name>.png (RGBA, background locked to their base
# by scripts/posemask.py). Prints the lock report (how much of each frame changed).
# Example: bash scripts/prep-posesteps.sh 2026-11-23-panch-kedar "P1:P2,P3;R1:R2;J1;J2:S1,S2"
cd "$(dirname "$0")/.." || exit 1
JOB=$1; SETS=$2
IN=assets/incoming/$JOB; OUT=public/doc/$JOB
PY=/home/vikas/Desktop/studio/video-studio/.venv/bin/python
mkdir -p "$OUT"
IFS=';' read -ra SETLIST <<< "$SETS"
for g in "${SETLIST[@]}"; do
  base=${g%%:*}
  ffmpeg -loglevel error -y -i "$IN/$base.png" -q:v 2 "$OUT/$base.jpg" && echo "$base.jpg (base)"
  if [[ "$g" == *:* ]]; then
    IFS=',' read -ra POSES <<< "${g#*:}"
    args=(); for p in "${POSES[@]}"; do args+=("$IN/$p.png"); done
    TMP=$(mktemp -d)
    "$PY" scripts/posemask.py "$TMP" "$IN/$base.png" "${args[@]}"
    for p in "${POSES[@]}"; do cp "$TMP/$p.png" "$OUT/$p.png"; done
    rm -rf "$TMP"
  fi
done
