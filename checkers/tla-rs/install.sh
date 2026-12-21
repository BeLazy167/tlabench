#!/usr/bin/env bash
# tla-rs (fabracht/tla-rs): the crates.io package tla-checker 0.24.12, the latest release, built with
# `cargo install --locked` (the README's first install path). The v0.24.12 git tag has no Cargo.lock;
# the published crate has one, so --locked pins every dependency. The crate's .cargo_vcs_info.json
# names commit 4bc7c52, which is the v0.24.12 tag. cargo checks the crate's SHA-256 against the
# crates.io index. No flag of our own: the release profile in the crate's Cargo.toml applies.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
VERSION=0.24.12
COMMIT=4bc7c52f9dd5fd5910e2e899f4e505f808f78f0a
export CARGO_HOME="$CACHE/cargo-home" CARGO_TARGET_DIR="$TOOLS/target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS

if [ "$("$TOOLS/bin/tla" --version 2>/dev/null)" != "tla $VERSION" ]; then
  cargo install --locked --root "$TOOLS" --version "$VERSION" tla-checker
fi
{
  echo "$("$TOOLS/bin/tla" --version) (crate tla-checker $VERSION, commit $COMMIT)"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
