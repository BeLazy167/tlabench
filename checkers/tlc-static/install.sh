#!/usr/bin/env bash
# tlc-static: upstream Java TLC compiled to a static native binary with GraalVM native-image.
# Installs the published Linux amd64 release, checked against the release's SHA256SUMS.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v2026.12.16.021107
COMMIT=04c170100cbf66eddf434068a3d6ab37fdc2611b
URL="https://github.com/yashikota/tlc-static/releases/download/$TAG/tlc-linux-amd64.tar.gz"
SHA=8d945e4182e7168cc10e9c8e79facaabec1c25fb66fdddfd0dd9fb703c2676a5

cd "$TOOLS"
if [ ! -f tlc-linux-amd64.tar.gz ]; then
  curl -fsSL --retry 3 -o tlc-linux-amd64.tar.gz.part "$URL"
  echo "$SHA  tlc-linux-amd64.tar.gz.part" | sha256sum -c - >/dev/null
  mv tlc-linux-amd64.tar.gz.part tlc-linux-amd64.tar.gz
fi
if [ ! -x bin/tlc ]; then
  rm -rf unpack && mkdir unpack && tar -xzf tlc-linux-amd64.tar.gz -C unpack
  mkdir -p bin && mv "$(find unpack -type f -name tlc | head -1)" bin/tlc
  rm -rf unpack
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tlc-static $TAG ($COMMIT)"
  echo "tlc $(bin/tlc -h 2>&1 | grep -m1 -o 'Version [0-9.]*' || true)"
  echo "$lib_ver"
} > VERSION
