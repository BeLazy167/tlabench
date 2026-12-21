#!/usr/bin/env bash
# moon-tla: a TLA+ model checker in MoonBit. No release tags, so it builds main at a pinned commit
# with the README's command (`moon build --target native --release cmd/main`). The MoonBit toolchain
# is pinned and installed into $TOOLS/moon by the same steps as cli.moonbitlang.com/install/unix.sh,
# without that script's edits to the shell profile.
set -euo pipefail
: "${TOOLS:?}"
COMMIT=dfc8abd117ef577375561f48db7dea4f74b5ad6e
MOON_VER='1.0.0-rc2+ca74ebe6d'
MOON_SHA=bfc70b6806cc3f4bee8a15ef5ead4b74f152982801168cee663de4cc77d2d4ca   # published .sha256
CORE_SHA=34512ac4ba2847b4c372424dd068baf82a862a7c103bedac259f5b977cff8b64   # none published; hashed on first download
CLI=https://cli.moonbitlang.com
V=${MOON_VER//+/%2B}

fetch() { # url sha256 dest
  [ -f "$3" ] && return 0
  curl -fsSL --retry 3 -o "$3.part" "$1"
  echo "$2  $3.part" | sha256sum -c - >/dev/null
  mv "$3.part" "$3"
}

cd "$TOOLS"
export MOON_HOME="$TOOLS/moon"
if [ ! -f moon/.installed ]; then
  fetch "$CLI/binaries/$V/moonbit-linux-x86_64.tar.gz" "$MOON_SHA" moonbit.tar.gz
  fetch "$CLI/cores/core-$V.tar.gz" "$CORE_SHA" core.tar.gz
  rm -rf moon && mkdir -p moon/lib
  tar -xzf moonbit.tar.gz -C moon
  ln -sfn moon moon/bin/moonx
  chmod +x moon/bin/* moon/bin/internal/*
  tar -xzf core.tar.gz -C moon/lib
  PATH="$MOON_HOME/bin:$PATH" moon -C moon/lib/core bundle --warn-list -a --all
  PATH="$MOON_HOME/bin:$PATH" moon -C moon/lib/core bundle --warn-list -a --target wasm-gc --quiet
  rm -f moonbit.tar.gz core.tar.gz
  touch moon/.installed
fi
export PATH="$MOON_HOME/bin:$PATH"

if [ ! -d src/.git ]; then
  rm -rf src && git init -q src && git -C src remote add origin https://github.com/Sam-Hui-dot/moon-tla.git
fi
if [ "$(git -C src rev-parse HEAD 2>/dev/null)" != "$COMMIT" ]; then
  git -C src fetch -q --depth 1 origin "$COMMIT"
  git -C src checkout -q FETCH_HEAD
  rm -f bin/moon-tla
fi
if [ ! -x bin/moon-tla ]; then
  [ -d moon/registry ] || moon update   # the package index, for moonbitlang/async (as the project's CI does)
  (cd src && moon build --target native --release cmd/main)
  mkdir -p bin
  cp "$(find src/_build/native/release/build/cmd/main -maxdepth 1 -type f -perm -u+x -name 'main*' | head -1)" bin/moon-tla
fi
echo "moon-tla 0.8.0 main@$COMMIT, MoonBit $MOON_VER ($(moonc -v 2>&1 | head -1))" > VERSION
