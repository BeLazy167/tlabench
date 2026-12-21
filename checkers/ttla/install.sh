#!/usr/bin/env bash
# tiger-tla (ttla): the project's prebuilt release binary, which its README names as the way to install.
# The release workflow builds it with `zig build dist -Doptimize=safe`, the same mode as the README's
# source build, and publishes SHA256SUMS.txt.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.14.0
COMMIT=1245c0af35a3f71c75fab0a06a86b582785bc6a1
ASSET=tiger-tla-x86_64-linux-musl
SHA=e9dd1d34052bfa67a961b2d9099ad815b002aaa9083da61128450416a43a8feb
URL="https://github.com/voiys/tiger-tla/releases/download/$TAG/$ASSET.tar.gz"

if [ ! -x "$TOOLS/bin/ttla" ]; then
  curl -fsSL --retry 3 -o "$TOOLS/$ASSET.tar.gz.part" "$URL"
  echo "$SHA  $TOOLS/$ASSET.tar.gz.part" | sha256sum -c -
  mkdir -p "$TOOLS/bin"
  tar -xzf "$TOOLS/$ASSET.tar.gz.part" -C "$TOOLS/bin" --strip-components=1 "$ASSET/ttla"
  rm "$TOOLS/$ASSET.tar.gz.part"
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "$("$TOOLS/bin/ttla" -version) $TAG ($COMMIT)"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
