#!/usr/bin/env bash
# AemiFormal (g-cqd/AemiFormal): a Swift 6 toolkit whose `aformal tlc` command checks a .tla file with a .cfg file.
# Installs the Swift toolchain the repository pins (.swift-version 6.4.0) and builds the CLI the way the README says.
set -euo pipefail
: "${TOOLS:?}"
REPO=https://github.com/g-cqd/AemiFormal
TAG=v1.1.20
COMMIT=305edcd80f1b82528af6d5912157eabe9552e1b2
SWIFT_URL='https://download.swift.org/swift-6.4.0-release/ubuntu2604/swift-6.4.0-RELEASE/swift-6.4.0-RELEASE-ubuntu26.04.tar.gz'
# swift.org publishes a PGP signature, not a SHA-256. This hash is of the file whose signature
# checked as "Good signature from Swift 6.x Release Signing Key" on 2026-12-19.
SWIFT_SHA=c966d52a195724238fcc082afefac8f274dff1f30cf2ace5f93ec684c17b0026

fetch() { # url sha256 dest
  if [ ! -f "$3" ]; then
    curl -fsSL --retry 3 -o "$3.part" "$1"
    mv "$3.part" "$3"
  fi
  echo "$2  $3" | sha256sum -c - >/dev/null
}
fetch "$SWIFT_URL" "$SWIFT_SHA" "$TOOLS/swift.tar.gz"
if [ ! -x "$TOOLS/swift/usr/bin/swift" ]; then
  rm -rf "$TOOLS/swift" && mkdir -p "$TOOLS/swift"
  tar -xzf "$TOOLS/swift.tar.gz" -C "$TOOLS/swift" --strip-components=1
fi

if [ "$(git -C "$TOOLS/src" rev-parse HEAD 2>/dev/null)" != "$COMMIT" ]; then
  rm -rf "$TOOLS/src"
  git clone -q "$REPO" "$TOOLS/src"
  git -C "$TOOLS/src" checkout -q "$COMMIT"
fi

BIN="$TOOLS/src/.build/release/aformal"
if [ ! -x "$TOOLS/bin/aformal" ] || [ "$(cat "$TOOLS/bin/.commit" 2>/dev/null)" != "$COMMIT" ]; then
  # SwiftPM keeps caches under $HOME; point it into $TOOLS so the build writes nowhere else.
  mkdir -p "$TOOLS/home"
  (cd "$TOOLS/src" && HOME="$TOOLS/home" "$TOOLS/swift/usr/bin/swift" build -c release --product aformal \
      --cache-path "$TOOLS/home/swiftpm-cache")
  mkdir -p "$TOOLS/bin"
  cp "$BIN" "$TOOLS/bin/aformal"
  echo "$COMMIT" > "$TOOLS/bin/.commit"
fi

# AemiJSON is the one package dependency ("from: 0.2.9"); the repository has no Package.resolved, so record what resolved.
json_dep=$(bun -e '
  const { pins } = await Bun.file(process.argv[1]).json()
  console.log(pins.map(({ identity, state }) =>
    `${identity}@${state.version ?? "?"} (${state.revision.slice(0, 7)})`
  ).join(" "))
' "$TOOLS/src/Package.resolved")
{
  echo "AemiFormal $TAG ($COMMIT)"
  echo "swift: $("$TOOLS/swift/usr/bin/swift" --version 2>&1 | head -1)"
  echo "resolved: $json_dep"
} > "$TOOLS/VERSION"
