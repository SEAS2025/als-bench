#!/usr/bin/env bash
# One-command install for the ALS research desk on the Cisco HX240c
# (intended hostname: aimainframe) or a Linux workstation such as the Latitude.
#
# From a clone of this repo:
#   ./deploy/install-aimainframe.sh
#
# Binds 0.0.0.0:4317. No secrets. Not medical advice.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-4317}"
BIND="${BIND:-0.0.0.0}"
NODE_NAME="${ALS_NODE_NAME:-aimainframe}"
INSTALL_ROOT="${ALS_BENCH_ROOT:-/opt/als-bench}"
DATA_DIR="${STUDY_SNAPSHOT_PATH:-/var/lib/als-bench/study-snapshot.json}"
export ALS_NODE_NAME="$NODE_NAME"
export HOSTNAME="${HOSTNAME_BIND:-0.0.0.0}"
export PORT
export STUDY_SNAPSHOT_PATH="${STUDY_SNAPSHOT_PATH:-$DATA_DIR}"

log() { printf '[als-bench] %s\n' "$*"; }
die() { printf '[als-bench] ERROR: %s\n' "$*" >&2; exit 1; }

have() { command -v "$1" >/dev/null 2>&1; }

compose() {
  if docker compose version >/dev/null 2>&1; then
    docker compose "$@"
  elif have docker-compose; then
    docker-compose "$@"
  else
    return 127
  fi
}

wait_health() {
  local url="http://127.0.0.1:${PORT}/api/health"
  local i
  for i in $(seq 1 60); do
    if curl -fsS "$url" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  return 1
}

prove() {
  log "Proving bind on 127.0.0.1:${PORT} (container/host listens on ${BIND}:${PORT})"
  curl -fsS "http://127.0.0.1:${PORT}/api/health"
  echo
  curl -fsS -o /dev/null -w "GET /study -> %{http_code}\n" "http://127.0.0.1:${PORT}/study"
}

install_units() {
  if [[ "$(id -u)" -ne 0 ]]; then
    log "Not root; skip systemd units. Enable later with: sudo ./deploy/install-aimainframe.sh"
    return 0
  fi
  mkdir -p "$INSTALL_ROOT"
  if [[ "$ROOT" != "$INSTALL_ROOT" ]]; then
    log "Copying tree to $INSTALL_ROOT"
    tar -C "$ROOT" --exclude=.git --exclude=node_modules --exclude=.next -cf - . \
      | tar -C "$INSTALL_ROOT" -xf -
  fi
  install -m 644 "$ROOT/deploy/als-bench.service" /etc/systemd/system/als-bench.service
  install -m 644 "$ROOT/deploy/als-bench-snapshot.service" /etc/systemd/system/als-bench-snapshot.service
  install -m 644 "$ROOT/deploy/als-bench-snapshot.timer" /etc/systemd/system/als-bench-snapshot.timer
  if ! have docker; then
    install -m 644 "$ROOT/deploy/als-bench-node.service" /etc/systemd/system/als-bench-node.service
  fi
  systemctl daemon-reload
  if have docker; then
    systemctl enable --now als-bench.service
    systemctl enable --now als-bench-snapshot.timer
  else
    systemctl enable --now als-bench-node.service
  fi
  log "systemd units enabled"
}

install_with_docker() {
  log "Docker path: build and start als-bench on ${NODE_NAME} (${BIND}:${PORT})"
  compose build desk
  compose up -d --remove-orphans desk
  compose --profile tools run --rm snapshot || log "Snapshot job failed; desk still starts from the sample file"
  wait_health || die "Desk did not become healthy on port ${PORT}"
  prove
}

install_with_node() {
  have node || die "Need Docker or Node.js 22+"
  have npm || die "Need npm"
  log "Node path: npm ci && build && start on ${BIND}:${PORT}"
  mkdir -p "$(dirname "$STUDY_SNAPSHOT_PATH")"
  npm ci
  npm run build
  node scripts/snapshot-als-study.mjs || log "Snapshot job failed; using sample snapshot"
  if have systemctl && [[ "$(id -u)" -eq 0 ]]; then
    install_units
    wait_health || die "Node unit did not become healthy"
    prove
    return 0
  fi
  log "Starting in background (no systemd)"
  nohup npm run start > /tmp/als-bench.log 2>&1 &
  echo $! > /tmp/als-bench.pid
  wait_health || die "npm start did not become healthy; see /tmp/als-bench.log"
  prove
}

if have docker; then
  install_with_docker
  install_units
else
  log "Docker not found; falling back to Node on the host"
  install_with_node
fi

log "ALS desk should be at http://${NODE_NAME}:${PORT}/ and http://${NODE_NAME}:${PORT}/study"
log "This is computational research software. It is not medical advice."
