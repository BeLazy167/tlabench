#!/usr/bin/env bash
# tla-lean: a TLA+ model checker in Lean 4. Builds tag v0.1.0 with `lake build`, as its README says,
# using the Lean toolchain its lean-toolchain file names (v4.36.0), downloaded into $TOOLS.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
TAG=v0.1.0
COMMIT=8500497f764b05c36fa4624c634e671b7adcd7e9
LEAN_VER=4.36.0
LEAN_SHA=92a996be487b48e1c2f2985be6b150490475c94d02f5a5e26665a9dab780902a  # GitHub release asset digest

cd "$TOOLS"
if [ ! -x lean/bin/lake ]; then
  if [ ! -f lean.zip ]; then
    curl -fsSL --retry 3 -o lean.zip.part \
      "https://github.com/leanprover/lean4/releases/download/v$LEAN_VER/lean-$LEAN_VER-linux.zip"
    echo "$LEAN_SHA  lean.zip.part" | sha256sum -c - >/dev/null
    mv lean.zip.part lean.zip
  fi
  rm -rf lean unpack && mkdir unpack && unzip -q lean.zip -d unpack
  mv unpack/lean-$LEAN_VER-linux lean && rm -rf unpack lean.zip
fi
export PATH="$TOOLS/lean/bin:$PATH"

if [ ! -d src/.git ]; then
  rm -rf src && git init -q src && git -C src remote add origin https://github.com/alok/tla-lean.git
fi
if [ "$(git -C src rev-parse HEAD 2>/dev/null || true)" != "$COMMIT" ]; then
  git -C src fetch -q --depth 1 origin "$COMMIT"
  git -C src checkout -q FETCH_HEAD
fi
grep -qx "leanprover/lean4:v$LEAN_VER" src/lean-toolchain
if [ ! -x bin/tla-lean ]; then
  (cd src && lake build)
  mkdir -p bin && cp src/.lake/build/bin/tla-lean bin/tla-lean
fi
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
{
  echo "tla-lean $TAG ($COMMIT), Lean $LEAN_VER"
  echo "$lib_ver"
} > VERSION
