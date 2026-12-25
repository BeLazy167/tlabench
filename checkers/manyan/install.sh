#!/usr/bin/env bash
# Manyan: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.35.2
COMMIT=333a64d45f3a2c372e86f14f5a98c895a7263df7
URL="https://github.com/soasme/manyan/releases/download/v$VER/manyan-$VER-linux-x86_64.tar.gz"
SHA=2abe8913cb61ad536a181dffcf8b2e51c17cb4a1163431010732f17c4b2f0e1f
cd "$TOOLS"
if ! { [ -f manyan.tar.gz ] && echo "$SHA  manyan.tar.gz" | sha256sum -c --status -; }; then
  curl -fsSL --retry 3 -o manyan.tar.gz.part "$URL"
  echo "$SHA  manyan.tar.gz.part" | sha256sum -c - >/dev/null
  mv manyan.tar.gz.part manyan.tar.gz
  rm -rf bin
fi
if [ ! -x bin/manyan ]; then
  rm -rf pkg && mkdir pkg && tar -xzf manyan.tar.gz -C pkg
  mkdir -p bin && cp "$(find pkg -type f -name manyan | head -1)" bin/manyan && chmod +x bin/manyan
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "manyan v$VER ($COMMIT) release binary linux-x86_64"
  echo "$lib_ver"
} > VERSION
