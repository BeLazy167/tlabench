#!/usr/bin/env bash
# tla-mc: built from the v0.4.3 tag with `cargo build --release --locked`. The repository's own
# .cargo/config.toml sets `-C target-cpu=native`, so the binary is tuned to this machine's CPU; this
# script adds no flag of its own. CommunityModules and tlapm library go in tla-library/ for `-lib`.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REPO=https://github.com/ddalton/tla-mc
TAG=v0.4.3
COMMIT=9ae9caf5b9bbe9b37318ced0f54dad42888aee2f
export CARGO_HOME="$CACHE/cargo-home" CARGO_TARGET_DIR="$TOOLS/target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null || true)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src" && git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 "$REPO" "$COMMIT"
  git -C "$TOOLS/src" checkout -q FETCH_HEAD
fi

if [ ! -x "$TOOLS/bin/tla-mc" ]; then
  (cd "$TOOLS/src" && cargo build --release --locked)
  mkdir -p "$TOOLS/bin" && cp "$TOOLS/target/release/tla-mc" "$TOOLS/bin/tla-mc"
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "$("$TOOLS/bin/tla-mc" -version) $TAG ($COMMIT)"
  echo "$lib_ver"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
