#!/usr/bin/env bash
# diodor, the project's own release binary for x86_64 Linux. The SHA-256 is the one in the release's SHA256SUMS.txt.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.1.0
COMMIT=a6c84cf5c8e61f26ed93a54fdc0cc56da981d01b
ASSET="diodor-$TAG-x86_64-unknown-linux-gnu.tar.gz"
SHA=61c5abdb18302d05bce771bf5d2b91462d6f330318190cfe64fbd62648e01a48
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
