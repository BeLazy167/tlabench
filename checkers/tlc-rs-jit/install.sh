#!/usr/bin/env bash
# tlc-rs-jit (samuraisatoshi/tlc-rs): the second binary of the v0.6.0 tag, with the Cranelift engine. It is
# built with the command of the project's release workflow: `cargo build --manifest-path jit/Cargo.toml
# --release --locked -p tlc-rs-jit`. No flag of our own: the release profile of the jit workspace applies.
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
if [ ! -x "$TOOLS/bin/tlc-rs-jit" ]; then
  (cd "$TOOLS/src" && cargo build --manifest-path jit/Cargo.toml --release --locked -p tlc-rs-jit)
  mkdir -p "$TOOLS/bin" && cp "$TOOLS/target/release/tlc-rs-jit" "$TOOLS/bin/tlc-rs-jit"
fi
{
  echo "tlc-rs-jit $TAG ($COMMIT)"
  echo "$("$TOOLS/bin/tlc-rs-jit" -version 2>&1 | head -1 || true)"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
