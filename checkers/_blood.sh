# Shared helper, to be sourced: puts the Blood compiler of version $BLOOD into $CACHE and its path into $BLOOD_BIN.
case "$BLOOD" in
  0.0.26) blood_sha=48d8559540831112ae35d5699db990eec5176566eee8e3ac29505fd34e62c1e6 ;;
  0.0.30) blood_sha=634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab ;;
  *) echo "no checksum for Blood $BLOOD" >&2; exit 1 ;;
esac
blood_dir="$CACHE/blood-$BLOOD"
if [ ! -x "$blood_dir/blood" ]; then
  mkdir -p "$blood_dir"
  curl -fsSL --retry 3 -o "$blood_dir.tar.gz" "https://github.com/anomalyco/blood/releases/download/v$BLOOD/blood-$BLOOD-linux-x86_64.tar.gz"
  echo "$blood_sha  $blood_dir.tar.gz" | sha256sum -c --quiet -
  tar xzf "$blood_dir.tar.gz" -C "$blood_dir"
fi
BLOOD_BIN="$blood_dir/blood"
