#!/usr/bin/env bash
# TLA++ (zoratu/tlaplusplus), built from the v1.2.34 release tag with the repository's lock file.
set -euo pipefail
: "${TOOLS:?}"
TAG=v1.2.34
REV=ff7ce8f247a6a660fe746108c84b45b673fad3fd
SRC="$TOOLS/src"
if [ ! -d "$SRC/.git" ]; then
  git clone -q https://github.com/zoratu/tlaplusplus "$SRC"
fi
if [ "$(git -C "$SRC" rev-parse HEAD)" != "$REV" ]; then
  git -C "$SRC" fetch -q origin "refs/tags/$TAG:refs/tags/$TAG"
  git -C "$SRC" checkout -q "$REV"
fi
[ "$(git -C "$SRC" rev-parse HEAD)" = "$REV" ]
# The README's build command. --locked makes cargo use Cargo.lock as committed.
(cd "$SRC" && CARGO_TARGET_DIR="$TOOLS/target" cargo build --release --locked)
mkdir -p "$TOOLS/bin"
install -m 755 "$TOOLS/target/release/tlaplusplus" "$TOOLS/bin/tlaplusplus"
echo "tlaplusplus $TAG ($REV)" > "$TOOLS/VERSION"
echo "cargo: $(cargo --version)" >> "$TOOLS/VERSION"
