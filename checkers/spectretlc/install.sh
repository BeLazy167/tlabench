#!/usr/bin/env bash
# SpectreTLC: built from a pinned commit with `cargo build --release`, as its README says.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
COMMIT=4aed46335f9d9b3ea80b8eeb6037552be0b463a9
export CARGO_HOME="$CACHE/cargo-home" CARGO_TARGET_DIR="$TOOLS/target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS
if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null || true)" != "$COMMIT" ]; then
  git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 https://github.com/akkeshavan/SpectreTLC "$COMMIT"
  git -C "$TOOLS/src" checkout -q -f FETCH_HEAD
fi
[ -x "$TOOLS/target/release/spectre-tlc" ] || (cd "$TOOLS/src" && cargo build --release)
{
  echo "SpectreTLC ($COMMIT)"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
