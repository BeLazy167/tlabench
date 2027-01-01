#!/usr/bin/env bash
# tla-next: the release binary, checked with the SHA-256 that the project publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
SHA256=2d97dffe4c79e6c86bd767773a735a3f151f183d0afaab568cf7b386653394a3
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
cd "$TOOLS"
if ! echo "$SHA256  tla-next-v0.5.0-linux-x64-gnu.tar.gz" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o tla-next-v0.5.0-linux-x64-gnu.tar.gz "https://github.com/erdos-ai/tla-next/releases/download/v0.5.0/tla-next-v0.5.0-linux-x64-gnu.tar.gz"
  echo "$SHA256  tla-next-v0.5.0-linux-x64-gnu.tar.gz" | sha256sum -c --quiet -
fi
tar xzf tla-next-v0.5.0-linux-x64-gnu.tar.gz
{
  echo "tla-next v0.5.0 (adde7d8)"
  echo "$lib_ver"
} > VERSION
