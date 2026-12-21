#!/usr/bin/env bash
# Statehound, built from source the way its scripts/install.sh does: the everystate engine at the commit
# that script pins, with the repository's patches applied, then the statehound binary. No release has a
# Linux binary (v0.4.1 ships macOS arm64 only).
set -euo pipefail
: "${TOOLS:?}"
TAG=v0.4.1
COMMIT=3d6aa0cd8d37649febd25a6eb39289d6c31c412f
cd "$TOOLS"
STAMP="statehound $TAG ($COMMIT)"
if [ -x bin/statehound ] && [ -x bin/everystate ] && [ "$(head -1 VERSION 2>/dev/null)" = "$STAMP" ]; then
  exit 0
fi

if [ ! -d src/.git ]; then
  rm -rf src && git init -q src && git -C src remote add origin https://github.com/allthingssecurity/statehound
fi
git -C src fetch -q --depth 1 origin "$COMMIT"
git -C src checkout -q --force FETCH_HEAD
[ "$(git -C src rev-parse HEAD)" = "$COMMIT" ]

# The engine commit comes from the pinned install script itself, so the two cannot drift apart.
ES_URL=$(sed -n 's/^EVERYSTATE_URL="\(.*\)"/\1/p' src/scripts/install.sh)
ES_COMMIT=$(sed -n 's/^EVERYSTATE_COMMIT="\([0-9a-f]*\)".*/\1/p' src/scripts/install.sh)
[ -n "$ES_URL" ] && [ ${#ES_COMMIT} -eq 40 ]
if [ ! -d everystate/.git ]; then
  rm -rf everystate && git init -q everystate && git -C everystate remote add origin "$ES_URL"
fi
git -C everystate fetch -q --depth 1 origin "$ES_COMMIT"
git -C everystate checkout -q --force FETCH_HEAD
git -C everystate clean -q -fdx -e target
for p in "$TOOLS"/src/patches/everystate/*.patch; do
  git -C everystate apply --whitespace=nowarn "$p"
done

(cd everystate && cargo build --release --locked --quiet)
(cd src && cargo build --release --locked --quiet)
mkdir -p bin
install -m 755 everystate/target/release/everystate bin/everystate
install -m 755 src/target/release/statehound bin/statehound

{
  echo "$STAMP"
  echo "engine: everystate $ES_COMMIT + statehound patches ($(bin/everystate -version 2>&1 | head -1))"
} > VERSION
