#!/usr/bin/env bash
# Manyan: the release binary for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=0.31.1
COMMIT=f12c2ae3cd6092b3c874b1e9fc555e874093424c
URL="https://github.com/soasme/manyan/releases/download/v$VER/manyan-$VER-linux-x86_64.tar.gz"
SHA=f8bd0b35233308df51ec2b333f6bf7a14efb67b667d866aab36e09504b140c78
cd "$TOOLS"
if [ ! -f manyan.tar.gz ]; then
  curl -fsSL --retry 3 -o manyan.tar.gz.part "$URL"
  echo "$SHA  manyan.tar.gz.part" | sha256sum -c - >/dev/null
  mv manyan.tar.gz.part manyan.tar.gz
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
