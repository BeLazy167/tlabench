#!/usr/bin/env bash
# tiger-tla (ttla): the project's prebuilt release binary, which its README names as the way to install.
# The release workflow builds it with `zig build dist -Doptimize=safe`, the same mode as the README's
# source build, and publishes SHA256SUMS.txt.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.17.0
COMMIT=ecd346bff6949054f0065af2eea63f06bfbc3aa9
STAMP="ttla $TAG ($COMMIT)"
ASSET=tiger-tla-x86_64-linux-musl
SHA=306e53d886a59e9e9a3b226612fd2fdeaa09ed536534ac64d85046f3d82d27d1
URL="https://github.com/voiys/tiger-tla/releases/download/$TAG/$ASSET.tar.gz"

if [ ! -x "$TOOLS/bin/ttla" ] || [ "$(head -1 "$TOOLS/VERSION" 2>/dev/null)" != "$STAMP" ]; then
  curl -fsSL --retry 3 -o "$TOOLS/$ASSET.tar.gz.part" "$URL"
  echo "$SHA  $TOOLS/$ASSET.tar.gz.part" | sha256sum -c -
  mkdir -p "$TOOLS/bin"
  tar -xzf "$TOOLS/$ASSET.tar.gz.part" -C "$TOOLS/bin" --strip-components=1 "$ASSET/ttla"
  rm "$TOOLS/$ASSET.tar.gz.part"
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "$STAMP"
  echo "$("$TOOLS/bin/ttla" -version)"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
