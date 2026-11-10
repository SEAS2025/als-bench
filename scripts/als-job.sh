#!/usr/bin/env bash
# Launch a worker-slice job with sensible thread/RAM defaults for aimainframe.
set -euo pipefail

THREADS="${ALS_WORKER_THREADS:-$(nproc)}"
# Leave a few cores for the desk when possible
if [[ "$THREADS" -gt 4 ]]; then
  THREADS=$((THREADS - 4))
fi
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-$THREADS}"
export OPENBLAS_NUM_THREADS="${OPENBLAS_NUM_THREADS:-$OMP_NUM_THREADS}"
export MKL_NUM_THREADS="${MKL_NUM_THREADS:-$OMP_NUM_THREADS}"
export R_MAX_VSIZE="${R_MAX_VSIZE:-500Gb}"

exec "$@"
