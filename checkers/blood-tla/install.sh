#!/usr/bin/env bash
# Downloads the static release binary. Its repository's build.sh builds it from source, but Blood's compiler needs 16 GB for that.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VERSION=v0.1.0
COMMIT=52f68b6
SHA256=75fcf07743a5d1f885f09ee9bae1c59383dddaf4f6cc37a1006dfe24905d4124
cd "$TOOLS"
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
if ! echo "$SHA256  blood-tla.tar.gz" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o blood-tla.tar.gz "https://github.com/BeLazy167/blood-tla/releases/download/$VERSION/blood-tla-linux-x64.tar.gz"
  echo "$SHA256  blood-tla.tar.gz" | sha256sum -c --quiet -
fi
tar xzf blood-tla.tar.gz
{
  echo "blood-tla $VERSION ($COMMIT)"
  echo "$lib_ver"
} > VERSION
