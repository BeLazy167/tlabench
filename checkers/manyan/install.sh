#!/usr/bin/env bash
# Manyan: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.35.0
COMMIT=64f3b834288e3c04a8230fe976a78216c0642b0e
URL="https://github.com/soasme/manyan/releases/download/v$VER/manyan-$VER-linux-x86_64.tar.gz"
SHA=6dd316f42994cc483db908781161c6fe712418d1b5a598cacd6f574e6e2688ea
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
