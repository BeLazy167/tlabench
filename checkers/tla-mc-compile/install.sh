#!/usr/bin/env bash
# tla-mc (compiled): builds tla-mc v0.4.3 from source (keeping $TOOLS/src intact because -codegen
# emits a Cargo.toml pointing at CARGO_MANIFEST_DIR), writes tla-mc-build to compile each model in
# `prepare`, and pre-warms the tla-mc runtime crate once in $TOOLS/compile-target.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REPO=https://github.com/ddalton/tla-mc
TAG=v0.4.3
COMMIT=9ae9caf5b9bbe9b37318ced0f54dad42888aee2f
export CARGO_HOME="$CACHE/cargo-home" CARGO_TARGET_DIR="$TOOLS/target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null || true)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src" "$TOOLS/bin/tla-mc" "$TOOLS/compile-target"
  git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 "$REPO" "$COMMIT"
  git -C "$TOOLS/src" checkout -q FETCH_HEAD
fi

mkdir -p "$TOOLS/bin"
if [ ! -x "$TOOLS/bin/tla-mc" ]; then
  (cd "$TOOLS/src" && cargo build --release --locked)
  cp "$TOOLS/target/release/tla-mc" "$TOOLS/bin/tla-mc"
fi

lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"

cat > "$TOOLS/bin/tla-mc-build" <<SH
#!/usr/bin/env bash
set -euo pipefail
spec_dir="\$1"
module="\$2"
config="\$3"
tmp_dir="\$4"
export CARGO_HOME="$CACHE/cargo-home"
export CARGO_TARGET_DIR="$TOOLS/compile-target"
unset RUSTFLAGS CARGO_BUILD_RUSTFLAGS CARGO_ENCODED_RUSTFLAGS
mkdir -p "\$tmp_dir/gen"
(cd "\$spec_dir" && "$TOOLS/bin/tla-mc" -lib "$TOOLS/tla-library" -codegen "\$tmp_dir/gen" -config "\$config" "\$module")
pkg=\$(sed -n 's/^name = "\(.*\)"/\1/p' "\$tmp_dir/gen/Cargo.toml" | head -1)
[ -n "\$pkg" ]
(cd "\$tmp_dir/gen" && cargo build --release --quiet)
cp "$TOOLS/compile-target/release/\$pkg" "\$tmp_dir/model"
SH
chmod +x "$TOOLS/bin/tla-mc-build"

# One-time warmup build so the shared tla-mc library dependency is compiled outside timed prepare steps.
if [ ! -f "$TOOLS/compile-target/.warmed" ]; then
  w="$TOOLS/warmup" && rm -rf "$w" && mkdir -p "$w/spec"
  printf -- '---- MODULE Warm ----\nEXTENDS Naturals\nVARIABLE x\nInit == x = 0\nNext == x < 3 /\\ x'\'' = x + 1\n====\n' > "$w/spec/Warm.tla"
  printf 'INIT Init\nNEXT Next\nCHECK_DEADLOCK FALSE\n' > "$w/spec/Warm.cfg"
  "$TOOLS/bin/tla-mc-build" "$w/spec" Warm.tla Warm.cfg "$w"
  "$w/model" -workers 1 -config "$w/spec/Warm.cfg" "$w/spec/Warm.tla" | grep -q '4 distinct states found'
  rm -rf "$w"
  touch "$TOOLS/compile-target/.warmed"
fi

{
  echo "$("$TOOLS/bin/tla-mc" -version) $TAG ($COMMIT), -codegen AOT"
  echo "$lib_ver"
  echo "$(cargo --version), $(rustc --version)"
} > "$TOOLS/VERSION"
