#!/usr/bin/env bash
# Downloads the static release binary. Its repository's build.sh builds it from source, but Blood's compiler needs 16 GB for that.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VERSION=v0.2.0
COMMIT=266b2e2
SHA256=b5640377015a709e6b9334c234b5e2b23206c30696a6a3198819d351dd45cee9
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
