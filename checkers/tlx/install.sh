#!/usr/bin/env bash
# tlx: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.4.0
COMMIT=02b691a3961cffe47ab98dc56461da3fd1e48468
URL="https://github.com/tlaplus-x/tlx/releases/download/v$VER/tlx-x86_64-unknown-linux-gnu-v$VER.tar.gz"
SHA=8230379c2880c438c32c12e2e5776868cce8c0b8e568df6b2a9e5d99eb340639
cd "$TOOLS"
if ! { [ -f tlx.tar.gz ] && echo "$SHA  tlx.tar.gz" | sha256sum -c --status -; }; then
  curl -fsSL --retry 3 -o tlx.tar.gz.part "$URL"
  echo "$SHA  tlx.tar.gz.part" | sha256sum -c - >/dev/null
  mv tlx.tar.gz.part tlx.tar.gz
  rm -rf bin
fi
if [ ! -x bin/tlx ]; then
  rm -rf pkg && mkdir pkg && tar -xzf tlx.tar.gz -C pkg
  mkdir -p bin && cp "$(find pkg -type f -name tlx | head -1)" bin/tlx && chmod +x bin/tlx
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tlx v$VER ($COMMIT) release binary x86_64-unknown-linux-gnu"
  echo "$lib_ver"
} > VERSION
