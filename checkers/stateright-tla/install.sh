#!/usr/bin/env bash
# stateright-tla, built from the tla-v0.1.0 tag of ANRGUSC/stateright-frontends with the repository's
# lock file. The build command is the one behind the README's `cargo install --locked --path tla`.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=tla-v0.1.0
COMMIT=c0195f5ed41499d4941ef5d06add9ab88f2af316
STAMP="stateright-tla $TAG ($COMMIT)"
cd "$TOOLS"
if [ ! -x bin/stateright-tla ] || [ "$(head -1 VERSION 2>/dev/null)" != "$STAMP" ]; then
  if [ ! -d src/.git ]; then
    rm -rf src && git init -q src && git -C src remote add origin https://github.com/ANRGUSC/stateright-frontends
  fi
  git -C src fetch -q --depth 1 origin "$COMMIT"
  git -C src checkout -q --force FETCH_HEAD
  [ "$(git -C src rev-parse HEAD)" = "$COMMIT" ]
  CARGO_TARGET_DIR="$TOOLS/target" cargo build --release --locked --quiet --manifest-path src/tla/Cargo.toml
  mkdir -p bin
  install -m 755 target/release/stateright-tla bin/stateright-tla
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "$STAMP"
  echo "$(cargo --version)"
  echo "$lib_ver"
} > VERSION
