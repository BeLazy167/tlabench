#!/usr/bin/env bash
# tlx: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.3.2
COMMIT=e290dd5d597ce384d099fb4fd672c4fcc625f460
URL="https://github.com/tlaplus-x/tlx/releases/download/v$VER/tlx-x86_64-unknown-linux-gnu-v$VER.tar.gz"
SHA=2dac7fc24e8ce379fee0af5caedb6fd5133dfa0b51aeb3b09f7a411cfa7d7e0a
cd "$TOOLS"
if [ ! -f tlx.tar.gz ]; then
  curl -fsSL --retry 3 -o tlx.tar.gz.part "$URL"
  echo "$SHA  tlx.tar.gz.part" | sha256sum -c - >/dev/null
  mv tlx.tar.gz.part tlx.tar.gz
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
