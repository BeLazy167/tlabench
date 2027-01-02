#!/usr/bin/env bash
# Zorn: the release binary, checked with the SHA-256 that the project publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
SHA256=fc41b52ec83ae9361001487ac50c2dfb4c8f61238231de0abb7fdb5ce2c361f6
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
cd "$TOOLS"
if ! echo "$SHA256  zorn-v0.3.1-x86_64-unknown-linux-gnu.tar.gz" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o zorn-v0.3.1-x86_64-unknown-linux-gnu.tar.gz "https://github.com/athif23/zorn/releases/download/v0.3.1/zorn-v0.3.1-x86_64-unknown-linux-gnu.tar.gz"
  echo "$SHA256  zorn-v0.3.1-x86_64-unknown-linux-gnu.tar.gz" | sha256sum -c --quiet -
fi
tar xzf zorn-v0.3.1-x86_64-unknown-linux-gnu.tar.gz --strip-components=1
{
  echo "Zorn v0.3.1 (5f10cd5)"
  echo "$lib_ver"
} > VERSION
