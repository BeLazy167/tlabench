#!/usr/bin/env bash
# sTLA+: the release binary, checked with the SHA-256 that the project publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
SHA256=d1ba46540eae3b4fb1eb751f0cf77b62afb2fa3008ef8d475467263183f518e4
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
cd "$TOOLS"
if ! echo "$SHA256  stla-linux-x86_64.tar.gz" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o stla-linux-x86_64.tar.gz "https://github.com/vjeux/stlaplus/releases/download/v1.55.0/stla-linux-x86_64.tar.gz"
  echo "$SHA256  stla-linux-x86_64.tar.gz" | sha256sum -c --quiet -
fi
tar xzf stla-linux-x86_64.tar.gz
{
  echo "sTLA+ v1.55.0 (3712a8c)"
  echo "$lib_ver"
} > VERSION
