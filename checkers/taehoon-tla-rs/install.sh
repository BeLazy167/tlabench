#!/usr/bin/env bash
# tlc-rs from taehoon1lee/tla-rs, the project's own release binary for x86_64 Linux. The SHA-256 is the one in the release's SHA256SUMS.txt.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.0.2
COMMIT=5c63f22276672d87decebd23770592e9306fad9f
ASSET="tlc-rs-$TAG-linux-x86_64.tar.gz"
SHA=fba595446081ce6cc93c7eae0c73fb6842f394bba5d2d1710612efbdf7247108
cd "$TOOLS"
if [ ! -f "$ASSET" ]; then
  curl -fsSL --retry 3 -o "$ASSET.part" "https://github.com/taehoon1lee/tla-rs/releases/download/$TAG/$ASSET"
  echo "$SHA  $ASSET.part" | sha256sum -c - >/dev/null
  mv "$ASSET.part" "$ASSET"
fi
if [ ! -x bin/tlc-rs ]; then
  rm -rf unpack && mkdir unpack && tar -xzf "$ASSET" -C unpack
  mkdir -p bin && install -m 755 "$(find unpack -type f -name tlc-rs | head -1)" bin/tlc-rs
  rm -rf unpack
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tlc-rs (taehoon1lee/tla-rs) $TAG ($COMMIT), release binary linux-x86_64"
  echo "$lib_ver"
} > VERSION
