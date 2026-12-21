#!/usr/bin/env bash
# tla-rs (bbcvc), the project's own release binary for x86_64 Linux. The SHA-256 is the one in the release's SHA256SUMS.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.3.0
COMMIT=eeb29b6e7cf195013e6b4ef19a3a083e58daac65
ASSET="tla-rs-$TAG-x86_64-unknown-linux-gnu.tar.gz"
SHA=1de391defd5609edd127440926e5a176cc071df430c0f7351a722462bc058449
cd "$TOOLS"
if [ ! -f "$ASSET" ]; then
  curl -fsSL --retry 3 -o "$ASSET.part" "https://github.com/bbcvc/tla-rs/releases/download/$TAG/$ASSET"
  echo "$SHA  $ASSET.part" | sha256sum -c - >/dev/null
  mv "$ASSET.part" "$ASSET"
fi
if [ ! -x bin/tla-rs ]; then
  rm -rf unpack && mkdir unpack && tar -xzf "$ASSET" -C unpack
  mkdir -p bin && install -m 755 "$(find unpack -type f -name tla-rs | head -1)" bin/tla-rs
  rm -rf unpack
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tla-rs (bbcvc) $TAG ($COMMIT), release binary x86_64-unknown-linux-gnu"
  bin/tla-rs --version 2>&1 || true
  echo "$lib_ver"
} > VERSION
