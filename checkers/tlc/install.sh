#!/usr/bin/env bash
# Java TLC, the reference checker. Installs a pinned JDK, tla2tools.jar, CommunityModules-deps.jar,
# and the non-standard tlapm/library modules used by tlaplus/Examples CI.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
JDK_URL='https://github.com/adoptium/temurin25-binaries/releases/download/jdk-25.0.5.1%2B2/OpenJDK25U-jdk_x64_linux_hotspot_25.0.5.1_2.tar.gz'
JDK_SHA=760f91b22c3efc9bd1b64ff950598231be82928cc807e30691a0e7a2995a62c0
TLC_URL='https://github.com/tlaplus/tlaplus/releases/download/v1.8.0/tla2tools.jar'
TLC_SHA=b6cd3c359d6b9f5ee8af6699fb8e0e87606cbbff644954fbe79fd8f4b68da6f7
CM_URL='https://github.com/tlaplus/CommunityModules/releases/download/202612160103/CommunityModules-deps.jar'
CM_SHA=60d010f11a2711cd9848d52add7cee0493e235e6b67f00b078c594626cf48eb8
TLAPM_COMMIT=342a744003437958b7c80e11933a8eb55b8f83e3

fetch() { # url sha256 dest
  [ -f "$3" ] && return 0
  curl -fsSL --retry 3 -o "$3.part" "$1"
  echo "$2  $3.part" | sha256sum -c - >/dev/null
  mv "$3.part" "$3"
}
fetch "$JDK_URL" "$JDK_SHA" "$TOOLS/jdk.tar.gz"
if [ ! -x "$TOOLS/jdk/bin/java" ]; then
  mkdir -p "$TOOLS/jdk" && tar -xzf "$TOOLS/jdk.tar.gz" -C "$TOOLS/jdk" --strip-components=1
fi
fetch "$TLC_URL" "$TLC_SHA" "$TOOLS/tla2tools.jar"
fetch "$CM_URL" "$CM_SHA" "$TOOLS/CommunityModules-deps.jar"

# Reuse shared pinned tlapm clone via _tla-lib.sh, then keep only non-standard tlapm/library files
# so TLC's built-in Bags.tla, FiniteSets.tla, and RealTime.tla are never shadowed.
lib_ver="$(bash "$(dirname "$0")/../_tla-lib.sh")"
mkdir -p "$TOOLS/tlapm-library"
for f in "$CACHE/tla-library/tlapm/library"/*.tla; do
  base="$(basename "$f")"
  case "$base" in
    Bags.tla|FiniteSets.tla|RealTime.tla) continue ;;
  esac
  cp "$f" "$TOOLS/tlapm-library/$base"
done

{
  "$TOOLS/jdk/bin/java" -cp "$TOOLS/tla2tools.jar" tlc2.TLC -h 2>&1 | grep -m1 -E 'TLC2? Version' || echo "TLC 1.8.0"
  echo "java: $("$TOOLS/jdk/bin/java" -version 2>&1 | head -1)"
  echo "$lib_ver"
} > "$TOOLS/VERSION"
