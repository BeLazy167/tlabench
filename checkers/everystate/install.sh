#!/usr/bin/env bash
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
cd "$TOOLS"
[ -f package.json ] || npm init -y >/dev/null
npm install --no-audit --no-fund --save-exact everystate@0.4.14 >/dev/null
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "everystate 0.4.14 (npm)"
  echo "$lib_ver"
} > VERSION
