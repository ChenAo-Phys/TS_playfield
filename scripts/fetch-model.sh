#!/usr/bin/env bash
# Download the pinned DeepStruggle network (MIT) from Hugging Face into public/models/ and verify it.
#
#   network   E9-A53-R219-S45@32000M+(S45,46,47)@32400..32800M  (the wide A53 seed soup, E9 leaderboard #1 weights)
#   repo      mihaild/deepstruggle @ 47f1d1ef1d8b1bb7ad085ed295d559352ccf4686 (pinned commit, not `main`)
#   sha256    181c90ae611134f07702f2e1135983dadd934fbb4942b190b3201b6d00734518 (26,050,941 bytes)
#
# The served file name is URL-safe (no @ + , ( )) and must match MODEL_FILE in src/ai/config.ts.
# Idempotent: an existing file with the right hash is kept. Usage: bash scripts/fetch-model.sh
set -euo pipefail

REPO="mihaild/deepstruggle"
REVISION="47f1d1ef1d8b1bb7ad085ed295d559352ccf4686"
# _models/E9-A53-R219-S45@32000M+(S45,46,47)@32400..32800M.onnx, each path segment URL-encoded
ENCODED_PATH="_models/E9-A53-R219-S45%4032000M%2B(S45%2C46%2C47)%4032400..32800M.onnx"
SHA256="181c90ae611134f07702f2e1135983dadd934fbb4942b190b3201b6d00734518"
OUT_NAME="ds-e9-a53-r219-soup-181c90ae.onnx"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="$ROOT/public/models"
OUT="$OUT_DIR/$OUT_NAME"
URL="https://huggingface.co/$REPO/resolve/$REVISION/$ENCODED_PATH"

sha256_of() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1
  else shasum -a 256 "$1" | cut -d' ' -f1; fi
}

mkdir -p "$OUT_DIR"
if [[ -f "$OUT" && "$(sha256_of "$OUT")" == "$SHA256" ]]; then
  echo "ok: $OUT already present (sha256 $SHA256)"
  exit 0
fi

TMP="$(mktemp "$OUT_DIR/.download.XXXXXX")"
trap 'rm -f "$TMP"' EXIT
echo "downloading $URL"
curl --fail --location --retry 3 --retry-delay 2 --silent --show-error --output "$TMP" "$URL"
GOT="$(sha256_of "$TMP")"
if [[ "$GOT" != "$SHA256" ]]; then
  echo "error: sha256 mismatch: expected $SHA256, got $GOT" >&2
  exit 1
fi
chmod 644 "$TMP"
mv "$TMP" "$OUT"
trap - EXIT
echo "ok: $OUT ($(wc -c <"$OUT") bytes, sha256 $SHA256)"
