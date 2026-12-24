#!/usr/bin/env bash
# tlc-rs (samuraisatoshi/tlc-rs): the v0.6.0 tag, built with `cargo build --release --locked` as the
# README's "Build from Source" section says (it lists `cargo build --release`; --locked holds the
# repository's Cargo.lock). No flag of our own: the workspace release profile applies.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REPO=https://github.com/samuraisatoshi/tlc-rs
TAG=v0.6.0
COMMIT=425052af885a75bd047ad72bcf8d68bbe141e11b
export CARGO_HOME="$CACHE/cargo-home" CARGO_TARGET_DIR="$TOOLS/target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src" "$TOOLS/bin" && git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 "$REPO" "$COMMIT"
  git -C "$TOOLS/src" checkout -q FETCH_HEAD
fi
if [ ! -x "$TOOLS/bin/tlc-rs" ]; then
  (cd "$TOOLS/src" && cargo build --release --locked -p tla-cli --bin tlc-rs)
  mkdir -p "$TOOLS/bin" && cp "$TOOLS/target/release/tlc-rs" "$TOOLS/bin/tlc-rs"
fi
{
  echo "tlc-rs $TAG ($COMMIT)"
  echo "$("$TOOLS/bin/tlc-rs" -version 2>&1 | head -1 || true)"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
