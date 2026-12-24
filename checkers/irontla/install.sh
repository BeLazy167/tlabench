#!/usr/bin/env bash
# IronTLA (miolini/irontla): the v1.2.1 tag, built with the repository's Makefile for the Linux x86-64
# target, the way its Linux CI job builds it (`LLVM_BIN=... LD_LLD=... make TARGET=x86_64-linux`).
# The build needs LLVM tools (llvm-link, opt, llc, llvm-objcopy, ld.lld), and IronTLA calls opt, llc
# and ld.lld again at run time to compile large models to native code. This machine has no LLVM, so
# the script installs the official LLVM 21.1.8 release (SHA-256 from its GitHub release asset digest)
# into $TOOLS/llvm, and checker.toml puts $TOOLS/llvm/bin on PATH for each run. The release's own lld
# needs libxml2.so.2, which this machine lacks (it has libxml2.so.16), so ld.lld is a link to the lld
# that ships with the stable Rust toolchain (rust-lld, statically built, GNU flavour by its name).
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REPO=https://github.com/miolini/irontla
TAG=v1.2.1
COMMIT=132b5851ef5261ed23c5696c568c391759de3ff8
LLVM_VER=21.1.8
LLVM_TAR="LLVM-$LLVM_VER-Linux-X64.tar.xz"
LLVM_URL="https://github.com/llvm/llvm-project/releases/download/llvmorg-$LLVM_VER/$LLVM_TAR"
LLVM_SHA=b3b7f2801d15d50736acea3c73982994d025b01c2f035b91ae3b49d1b575732b
LLVM_TOOLS="opt llc llvm-as llvm-link llvm-nm llvm-objcopy llvm-dis"
RUST_LLD="$(rustc --print sysroot)/lib/rustlib/x86_64-unknown-linux-gnu/bin/rust-lld"

mkdir -p "$CACHE/llvm"
if [ ! -f "$CACHE/llvm/$LLVM_TAR" ]; then
  curl -fsSL --retry 3 -o "$CACHE/llvm/$LLVM_TAR.part.$$" "$LLVM_URL"
  echo "$LLVM_SHA  $CACHE/llvm/$LLVM_TAR.part.$$" | sha256sum -c - >/dev/null
  mv "$CACHE/llvm/$LLVM_TAR.part.$$" "$CACHE/llvm/$LLVM_TAR"
fi
if [ "$("$TOOLS/llvm/bin/llc" --version 2>/dev/null | grep -o "LLVM version $LLVM_VER")" != "LLVM version $LLVM_VER" ]; then
  rm -rf "$TOOLS/llvm" && mkdir -p "$TOOLS/llvm"
  members=()
  for t in $LLVM_TOOLS; do members+=("LLVM-$LLVM_VER-Linux-X64/bin/$t"); done
  tar -xJf "$CACHE/llvm/$LLVM_TAR" -C "$TOOLS/llvm" --strip-components=1 "${members[@]}"
fi
[ "$(readlink "$TOOLS/llvm/bin/ld.lld")" = "$RUST_LLD" ] || ln -sfn "$RUST_LLD" "$TOOLS/llvm/bin/ld.lld"

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src" "$TOOLS/bin" && git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 "$REPO" "$COMMIT"
  git -C "$TOOLS/src" checkout -q FETCH_HEAD
fi
if [ ! -x "$TOOLS/bin/irontla" ]; then
  make -C "$TOOLS/src" TARGET=x86_64-linux LLVM_BIN="$TOOLS/llvm/bin" LD_LLD="$TOOLS/llvm/bin/ld.lld"
  mkdir -p "$TOOLS/bin" && cp "$TOOLS/src/build/irontla-x86_64-linux" "$TOOLS/bin/irontla"
fi
{
  echo "irontla $TAG ($COMMIT)"
  echo "LLVM $LLVM_VER (opt, llc) and $("$TOOLS/llvm/bin/ld.lld" --version | cut -d' ' -f1-2) from $(rustc --version)"
} > "$TOOLS/VERSION"
