#!/usr/bin/env bash
# Stateright-TL's TLA+ frontend (ANRGUSC/stateright-frontends, folder tla/), built from a pinned commit
# with its lock file. The latest release, v0.4.0, does not contain the tla/ folder yet.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REPO=https://github.com/ANRGUSC/stateright-frontends
COMMIT=5476ee6c501169db81ff89ea986123ce3b8fd2a4

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src" "$TOOLS/bin" && git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 "$REPO" "$COMMIT"
  git -C "$TOOLS/src" checkout -q FETCH_HEAD
fi
if [ ! -x "$TOOLS/bin/stateright-tla" ]; then
  cargo build --release --locked --manifest-path "$TOOLS/src/tla/Cargo.toml" --target-dir "$TOOLS/target"
  mkdir -p "$TOOLS/bin" && cp "$TOOLS/target/release/stateright-tla" "$TOOLS/bin/stateright-tla"
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "stateright-tla 0.1.0 ($COMMIT), built with $(rustc --version)"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
