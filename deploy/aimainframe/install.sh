#!/usr/bin/env bash
# One-command install for aimainframe. Wrapper around the repo-root installer.
exec "$(cd "$(dirname "$0")/.." && pwd)/install-aimainframe.sh" "$@"
