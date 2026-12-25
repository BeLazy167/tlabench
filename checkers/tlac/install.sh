#!/usr/bin/env bash
# tlac (sedited/tlac): compiles a spec and its config to C, then to a model-checking binary.
# Needs a JDK 21 (the flake's jdk21_headless), tla2tools.jar v1.7.4 (fetch-tlc.sh) and a C compiler.
# The repository has no releases, so this pins a commit.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
REV=7f6087fc3c6b3c27b5b7b5a08a59d46b236b377e
JDK_URL='https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jdk_x64_linux_hotspot_21.0.13.1_2.tar.gz'
JDK_SHA=bb8a93f9ae6e7a693b2b721e85dbeff26ae1a77447985a8d7afcdd9c7cf6222e
SRC="$TOOLS/src"

if [ ! -d "$SRC/.git" ]; then
  git clone -q https://github.com/sedited/tlac "$SRC"
fi
if [ "$(git -C "$SRC" rev-parse HEAD)" != "$REV" ]; then
  git -C "$SRC" fetch -q origin "$REV"
  git -C "$SRC" checkout -q "$REV"
fi

if [ ! -x "$TOOLS/jdk/bin/java" ]; then
  curl -fsSL --retry 3 -o "$TOOLS/jdk.tar.gz.part" "$JDK_URL"
  echo "$JDK_SHA  $TOOLS/jdk.tar.gz.part" | sha256sum -c - >/dev/null
  rm -rf "$TOOLS/jdk" && mkdir -p "$TOOLS/jdk"
  tar -xzf "$TOOLS/jdk.tar.gz.part" -C "$TOOLS/jdk" --strip-components=1
  rm -f "$TOOLS/jdk.tar.gz.part"
fi
# The project's own script: downloads tla2tools.jar v1.7.4 and checks its SHA-256.
"$SRC/fetch-tlc.sh" "$TOOLS/tla2tools.jar" >/dev/null

# Shared CommunityModules + tlapm library modules via TLA_LIBRARY (tlac compiles their .tla definitions).
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"

# tlac-build <spec dir> <Module.tla> <Config.cfg> <out dir>: the per-model ahead-of-time build.
# It runs tlac.sh with TLAC_BUILD_ONLY=1 and links the built binary to <out dir>/model.
# TLAC_NO_CACHE and TLAC_NO_DAEMON turn off tlac's binary cache and its resident Java front end,
# so each build starts cold and leaves no process behind.
mkdir -p "$TOOLS/bin"
cat > "$TOOLS/bin/tlac-build" <<SH
#!/usr/bin/env bash
set -euo pipefail
export PATH="$TOOLS/jdk/bin:\$PATH" TLA2TOOLS="$TOOLS/tla2tools.jar" TLAC_CACHE="$TOOLS/cache"
export TLA_LIBRARY="$TOOLS/tla-library" TLA_OUT="\$4/out" TLAC_BUILD_ONLY=1 TLAC_NO_CACHE=1 TLAC_NO_DAEMON=1
cfg=\$(basename "\${3%.cfg}")
"$SRC/tlac.sh" "\$1" "\${2%.tla}" "\$cfg"
ln -sf "\$(echo "\$4"/out/tlac/*/"\$cfg"/model)" "\$4/model"
SH
chmod +x "$TOOLS/bin/tlac-build"

# One-time setup that tlac.sh otherwise does on first use: compile the Java front end, the C runtime
# and the client into $TOOLS/cache. A tiny spec drives it.
if ! ls -d "$TOOLS"/cache/classes-* >/dev/null 2>&1 || ! ls -d "$TOOLS"/cache/rt-* >/dev/null 2>&1; then
  w="$TOOLS/warmup" && rm -rf "$w" && mkdir -p "$w/spec"
  printf -- '---- MODULE Warm ----\nEXTENDS Naturals\nVARIABLE x\nInit == x = 0\nNext == x < 3 /\\ x'"'"' = x + 1\n====\n' > "$w/spec/Warm.tla"
  printf 'INIT Init\nNEXT Next\nCHECK_DEADLOCK FALSE\n' > "$w/spec/Warm.cfg"
  "$TOOLS/bin/tlac-build" "$w/spec" Warm.tla Warm.cfg "$w"
  TLAC_THREADS=1 "$w/model" | grep -q '4 distinct states found'
  rm -rf "$w"
fi

{
  echo "tlac $REV"
  echo "java: $("$TOOLS/jdk/bin/java" -version 2>&1 | head -1), tla2tools.jar v1.7.4, cc: $(cc --version | head -1)"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
