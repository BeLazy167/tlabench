#!/usr/bin/env bash
# seirei-tla: built from a pinned commit as its README says, with the Blood version that it names.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
COMMIT=ecfc51ba0af8ace6ab101248a3c98b2a2b82858d
BLOOD=0.0.30
here="$(cd "$(dirname "$0")" && pwd)"
source "$here/../_blood.sh"
if [ "$(cat "$TOOLS/.built" 2>/dev/null)" != "$COMMIT" ]; then
  git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 https://github.com/seirei-app/seirei-tla "$COMMIT"
  git -C "$TOOLS/src" checkout -q -f FETCH_HEAD
  (cd "$TOOLS/src" && "$BLOOD_BIN" build seirei_tla.main -o "$TOOLS/seirei-tla" --release)
  echo "$COMMIT" > "$TOOLS/.built"
fi
lib_ver="$(bash "$here/../_tla-lib.sh")"
{
  echo "seirei-tla ($COMMIT), Blood $BLOOD"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
