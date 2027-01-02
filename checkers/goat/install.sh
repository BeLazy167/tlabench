#!/usr/bin/env bash
# goat: the release binary, checked with the SHA-256 that the project publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
SHA256=71d01f0841a631b8ee89bfe9e8e0a715f4fd072699a9c0f9b295c67ba7b6ea0b
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
cd "$TOOLS"
if ! echo "$SHA256  goat_0.0.2_linux_amd64.tar.gz" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o goat_0.0.2_linux_amd64.tar.gz "https://github.com/taigrr/goat/releases/download/v0.0.2/goat_0.0.2_linux_amd64.tar.gz"
  echo "$SHA256  goat_0.0.2_linux_amd64.tar.gz" | sha256sum -c --quiet -
fi
tar xzf goat_0.0.2_linux_amd64.tar.gz
{
  echo "goat v0.0.2 (2c21cc8)"
  echo "$lib_ver"
} > VERSION
