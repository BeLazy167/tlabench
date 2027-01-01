#!/usr/bin/env bash
# tla-blood: built from a pinned commit as its README says, with the Blood version that it names.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
COMMIT=2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f
BLOOD=0.0.26
here="$(cd "$(dirname "$0")" && pwd)"
source "$here/../_blood.sh"
if [ "$(cat "$TOOLS/.built" 2>/dev/null)" != "$COMMIT" ]; then
  git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 https://github.com/jidohyun/tla-blood "$COMMIT"
  git -C "$TOOLS/src" checkout -q -f FETCH_HEAD
  (cd "$TOOLS/src" && "$BLOOD_BIN" build tla_blood.main -o "$TOOLS/tla-blood" --release)
  echo "$COMMIT" > "$TOOLS/.built"
fi
lib_ver="$(bash "$here/../_tla-lib.sh")"
{
  echo "tla-blood ($COMMIT), Blood $BLOOD"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
