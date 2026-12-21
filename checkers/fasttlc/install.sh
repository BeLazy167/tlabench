#!/usr/bin/env bash
# fasttlc (danialhasan/fasttlc): the v0.7.0 release binary for Linux x86_64, checked against the
# SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}"
TAG=v0.7.0
REV=cf4fed28ab6d737cb3133576352219f4a1b85a98
URL="https://github.com/danialhasan/fasttlc/releases/download/$TAG/fasttlc-x86_64-unknown-linux-gnu.tar.gz"
SHA=ad6ec5369b0cedc99cf391925760ad465c3f38087c29e672cd1e45be20faddae
TGZ="$TOOLS/fasttlc-$TAG.tar.gz"
if [ ! -f "$TGZ" ]; then
  curl -fsSL --retry 3 -o "$TGZ.part" "$URL"
  echo "$SHA  $TGZ.part" | sha256sum -c - >/dev/null
  mv "$TGZ.part" "$TGZ"
fi
if [ ! -x "$TOOLS/bin/fasttlc" ]; then
  rm -rf "$TOOLS/unpack" && mkdir -p "$TOOLS/unpack" "$TOOLS/bin"
  tar -xzf "$TGZ" -C "$TOOLS/unpack"
  install -m 755 "$(find "$TOOLS/unpack" -type f -name fasttlc | head -1)" "$TOOLS/bin/fasttlc"
fi
echo "fasttlc $TAG ($REV), release binary $(basename "$URL")" > "$TOOLS/VERSION"
