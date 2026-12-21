#!/usr/bin/env bash
# Shared helper: populate $TOOLS/tla-library with pinned CommunityModules and tlapm library modules.
# Matches how tlaplus/Examples CI runs TLC, without shadowing TLC standard modules (Bags, FiniteSets, RealTime).
# Usage: TOOLS=... CACHE=... bash checkers/_tla-lib.sh
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"

CM_TAG=202612160103
CM_COMMIT=1208ecff78e617762ca5d85d2bcdd75a06cc7a13
TLAPM_COMMIT=342a744003437958b7c80e11933a8eb55b8f83e3
STAMP="cm=$CM_COMMIT tlapm=$TLAPM_COMMIT skip=Bags,FiniteSets,RealTime"

LIB_CACHE="$CACHE/tla-library"
DEST="$TOOLS/tla-library"

if [ -f "$DEST/.stamp" ] && [ "$(cat "$DEST/.stamp")" = "$STAMP" ]; then
  echo "CommunityModules $CM_TAG (${CM_COMMIT:0:7}), tlapm library (${TLAPM_COMMIT:0:7})"
  exit 0
fi

mkdir -p "$LIB_CACHE"
fetch_repo() { # dir url commit
  local dir="$1" url="$2" commit="$3"
  if [ "$(git -C "$dir" rev-parse HEAD 2>/dev/null || true)" != "$commit" ]; then
    rm -rf "$dir.tmp.$$"
    mkdir -p "$dir.tmp.$$"
    git init -q "$dir.tmp.$$"
    git -C "$dir.tmp.$$" fetch -q --depth 1 "$url" "$commit"
    git -C "$dir.tmp.$$" checkout -q FETCH_HEAD
    if [ "$(git -C "$dir" rev-parse HEAD 2>/dev/null || true)" != "$commit" ]; then
      rm -rf "$dir"
      mv "$dir.tmp.$$" "$dir"
    else
      rm -rf "$dir.tmp.$$"
    fi
  fi
}

# Serialize concurrent installs touching the shared cache.
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LIB_CACHE/.lock"
  flock 9
fi

fetch_repo "$LIB_CACHE/CommunityModules" https://github.com/tlaplus/CommunityModules "$CM_COMMIT"
fetch_repo "$LIB_CACHE/tlapm" https://github.com/tlaplus/tlapm "$TLAPM_COMMIT"

rm -rf "$DEST"
mkdir -p "$DEST"

# Copy non-standard tlapm library modules (skip Bags, FiniteSets, RealTime which shadow TLC StandardModules).
for f in "$LIB_CACHE/tlapm/library"/*.tla; do
  base="$(basename "$f")"
  case "$base" in
    Bags.tla|FiniteSets.tla|RealTime.tla) continue ;;
  esac
  cp "$f" "$DEST/$base"
done

# Copy CommunityModules .tla files (no filename overlap with tlapm/library checked 2026-12-19; CM wins if ever added).
for f in "$LIB_CACHE/CommunityModules/modules"/*.tla; do
  cp "$f" "$DEST/$(basename "$f")"
done

printf '%s\n' "$STAMP" > "$DEST/.stamp"
echo "CommunityModules $CM_TAG (${CM_COMMIT:0:7}), tlapm library (${TLAPM_COMMIT:0:7})"
