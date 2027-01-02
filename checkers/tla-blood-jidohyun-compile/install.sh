#!/usr/bin/env bash
# tla-blood (jidohyun) in its compile mode: built like checkers/tla-blood-jidohyun, and it keeps the Blood compiler for
# the build of each model. The compiler's cache holds what the build of one
# tiny warm-up model leaves there: the standard library and that model's own objects. No benchmark model is in it.
set -euo pipefail
: "${TOOLS:?}" "${CACHE:?}"
COMMIT=2e8b7401341f1b1aa7748009626a2ac6cdbe1c4f
BLOOD=0.0.26
here="$(cd "$(dirname "$0")" && pwd)"
source "$here/../_blood.sh"
if [ "$(cat "$TOOLS/.built" 2>/dev/null)" != "$COMMIT" ]; then
  git init -q "$TOOLS/src"
  git -C "$TOOLS/src" fetch -q --depth 1 https://github.com/jidohyun/tla-blood "$COMMIT"
  git -C "$TOOLS/src" checkout -q -f FETCH_HEAD
  (cd "$TOOLS/src" && "$BLOOD_BIN" build tla_blood.main -o "$TOOLS/tla-blood" --release)
  echo "$COMMIT" > "$TOOLS/.built"
fi
mkdir -p "$TOOLS/bin"
cat > "$TOOLS/bin/tla-blood-build" <<SH
#!/usr/bin/env bash
set -euo pipefail
export PATH="$blood_dir:\$PATH" BLOOD_CACHE_DIR="\$3/blood-cache"
if [ -d "$TOOLS/warm-cache" ]; then cp -r "$TOOLS/warm-cache" "\$BLOOD_CACHE_DIR"; fi
"$TOOLS/tla-blood" -compile "\$3/model" -config "\$2" "\$1" 2>&1 | tee "\$3/build.txt"
if grep -q 'temporal PROPERTIES are not yet checked' "\$3/build.txt"; then exit 1; fi
SH
chmod +x "$TOOLS/bin/tla-blood-build"
if [ ! -d "$TOOLS/warm-cache" ]; then
  w="$TOOLS/warmup" && mkdir -p "$w"
  printf -- '---- MODULE Warm ----\nEXTENDS Naturals\nVARIABLE x\nInit == x = 0\nNext == x < 3 /\\ x'\'' = x + 1\nTypeOK == x \\in 0..3\n====\n' > "$w/Warm.tla"
  printf 'INIT Init\nNEXT Next\nINVARIANT TypeOK\nCHECK_DEADLOCK FALSE\n' > "$w/Warm.cfg"
  (cd "$w" && "$TOOLS/bin/tla-blood-build" Warm.tla Warm.cfg "$w" && "$w/model" -workers 1 | grep -q '4 distinct states found')
  mv "$w/blood-cache" "$TOOLS/warm-cache"
fi
echo "tla-blood ($COMMIT), Blood $BLOOD, -compile" > "$TOOLS/VERSION"
