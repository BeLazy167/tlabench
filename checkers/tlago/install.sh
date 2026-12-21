#!/usr/bin/env bash
# tlago: a Go port of Java TLC. No release binaries for v0.1.10, so it builds from the tag with the
# README's command, using a pinned Go toolchain downloaded into $TOOLS.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.1.10
COMMIT=9120295db488762d00a65d56803869d38bcd244e
GO_VER=go1.26.12
GO_SHA=625e6b3f7170876645a980a9c5813c1bba8b3182ba2d06f002b8dcbb599b9f1f

cd "$TOOLS"
if [ ! -x go/bin/go ]; then
  curl -fsSL --retry 3 -o go.tar.gz.part "https://go.dev/dl/$GO_VER.linux-amd64.tar.gz"
  echo "$GO_SHA  go.tar.gz.part" | sha256sum -c - >/dev/null
  rm -rf go && tar -xzf go.tar.gz.part && rm go.tar.gz.part
fi
export GOROOT="$TOOLS/go" GOPATH="$TOOLS/gopath" GOCACHE="$TOOLS/gocache" GOTOOLCHAIN=local
export PATH="$GOROOT/bin:$PATH"

if [ ! -d src/.git ]; then
  rm -rf src && git init -q src && git -C src remote add origin https://github.com/glycerine/tlago.git
fi
if [ "$(git -C src rev-parse HEAD 2>/dev/null || true)" != "$COMMIT" ]; then
  git -C src fetch -q --depth 1 origin "$COMMIT"
  git -C src checkout -q FETCH_HEAD
  rm -f bin/tlago
fi
if [ ! -x bin/tlago ]; then
  mkdir -p bin
  (cd src && go build -p 8 -o "$TOOLS/bin/tlago" ./cmd/tlago)
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tlago $TAG ($COMMIT), built with $GO_VER"
  echo "$lib_ver"
} > VERSION
