#!/usr/bin/env bash
# WarpSpec: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.4.0
COMMIT=67b6b00dcc2d50fd059a29d8ca277471787706e9
URL="https://github.com/praveenperera/warpspec/releases/download/v$VER/warpspec-v$VER-x86_64-unknown-linux-gnu.tar.gz"
SHA=ef6fe7338a276a4936b3f1e4e0f47a827a7a6c0215e137bdb3c5d51cc1b9c81d
cd "$TOOLS"
if [ ! -f warpspec.tar.gz ]; then
  curl -fsSL --retry 3 -o warpspec.tar.gz.part "$URL"
  echo "$SHA  warpspec.tar.gz.part" | sha256sum -c - >/dev/null
  mv warpspec.tar.gz.part warpspec.tar.gz
fi
if [ ! -x bin/warpspec ]; then
  rm -rf pkg && mkdir pkg && tar -xzf warpspec.tar.gz -C pkg
  mkdir -p bin && cp "$(find pkg -type f -name warpspec | head -1)" bin/warpspec && chmod +x bin/warpspec
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "warpspec v$VER ($COMMIT) release binary x86_64-unknown-linux-gnu"
  echo "$lib_ver"
} > VERSION
