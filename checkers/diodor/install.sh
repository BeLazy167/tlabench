#!/usr/bin/env bash
# diodor, the project's own release binary for x86_64 Linux. The SHA-256 is the one in the release's SHA256SUMS.txt.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.2.1
COMMIT=cdc4547a728a66e8eb58df7907074226900810b1
ASSET="diodor-$TAG-x86_64-unknown-linux-gnu.tar.gz"
SHA=3ddf4f0c2d7f371677f7df19210413f9f7f8b231c616726d8dad9198a9587c1f
cd "$TOOLS"
if [ ! -f "$ASSET" ]; then
  curl -fsSL --retry 3 -o "$ASSET.part" "https://github.com/enode/diodor/releases/download/$TAG/$ASSET"
  echo "$SHA  $ASSET.part" | sha256sum -c - >/dev/null
  mv "$ASSET.part" "$ASSET"
fi
if [ ! -x bin/diodor ]; then
  rm -rf unpack && mkdir unpack && tar -xzf "$ASSET" -C unpack
  mkdir -p bin && install -m 755 "$(find unpack -type f -name diodor | head -1)" bin/diodor
  rm -rf unpack
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "diodor $TAG ($COMMIT), release binary x86_64-unknown-linux-gnu"
  bin/diodor --version 2>&1 || true
  echo "$lib_ver"
} > VERSION
