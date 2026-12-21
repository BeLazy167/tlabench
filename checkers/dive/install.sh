#!/usr/bin/env bash
# dive (jeffreykentjr/dive; dive-model is one of its crates, dive-cli the command line). Installs the
# release archive for Linux x86_64, checked against the SHA-256 the release publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VER=v0.2.1
COMMIT=7cf66ed850ed232f4a463154eb576db7186a2326
NAME="dive-$VER-x86_64-unknown-linux-gnu"
URL="https://github.com/jeffreykentjr/dive/releases/download/$VER/$NAME.tar.gz"
# The contents of $NAME.tar.gz.sha256 on the release page.
SHA=8abcda6054362f0a34fd7a72c026d3b058650e901ea4d29b196c6ffdb77d737b

if [ ! -f "$TOOLS/$NAME.tar.gz" ]; then
  curl -fsSL --retry 3 -o "$TOOLS/$NAME.tar.gz.part" "$URL"
  mv "$TOOLS/$NAME.tar.gz.part" "$TOOLS/$NAME.tar.gz"
fi
echo "$SHA  $TOOLS/$NAME.tar.gz" | sha256sum -c - >/dev/null
if [ ! -x "$TOOLS/$NAME/dive" ]; then
  tar -xzf "$TOOLS/$NAME.tar.gz" -C "$TOOLS"
fi
"$TOOLS/$NAME/dive" --version | grep -q "$VER-0-g${COMMIT:0:8}"
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "dive $VER ($COMMIT), release archive $NAME"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
