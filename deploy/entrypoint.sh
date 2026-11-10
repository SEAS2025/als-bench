#!/bin/sh
set -eu
SNAP="${STUDY_SNAPSHOT_PATH:-/var/lib/als-bench/study-snapshot.json}"
mkdir -p "$(dirname "$SNAP")"
if [ ! -f "$SNAP" ]; then
  SAMPLE="/app/data/study-snapshot.sample.json"
  if [ -f "$SAMPLE" ]; then
    cp "$SAMPLE" "$SNAP"
  fi
  node /app/scripts/snapshot-als-study.mjs || true
fi
exec node server.js
