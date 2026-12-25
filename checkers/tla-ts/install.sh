#!/usr/bin/env bash
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
cd "$TOOLS"
[ -f package.json ] || npm init -y >/dev/null
npm install --no-audit --no-fund --save-exact tla-ts@0.0.24 >/dev/null
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tla-ts 0.0.24 (npm), node $(node --version)"
  echo "$lib_ver"
} > VERSION
