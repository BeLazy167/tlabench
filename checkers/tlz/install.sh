#!/usr/bin/env bash
# tlz: the release binary, checked with the SHA-256 that the project publishes.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
SHA256=9374761ce5162826c49a096480dcd91352fc925aaadd670ce11358cb8149e96c
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
cd "$TOOLS"
if ! echo "$SHA256  tlz-linux-x86_64" | sha256sum -c --status - 2>/dev/null; then
  curl -fsSL --retry 3 -o tlz-linux-x86_64 "https://github.com/nevindra/tlz/releases/download/v0.7.0/tlz-linux-x86_64"
  echo "$SHA256  tlz-linux-x86_64" | sha256sum -c --quiet -
fi
install -m 755 tlz-linux-x86_64 tlz
# Zig 0.17.1, which its guide names, for the compiled mode.
ZIG_SHA256=3581863e3cbcfd0fce0efc682ce7e9e93da96668a977791d356a26d2a7e9b17a
if [ ! -x zig/zig ]; then
  curl -fsSL --retry 3 -o zig.tar.xz https://ziglang.org/download/0.17.1/zig-x86_64-linux-0.17.1.tar.xz
  echo "$ZIG_SHA256  zig.tar.xz" | sha256sum -c --quiet -
  mkdir -p zig && tar xJf zig.tar.xz -C zig --strip-components=1
fi
{
  echo "tlz v0.7.0 (0f34eb8)"
  echo "$lib_ver"
} > VERSION
