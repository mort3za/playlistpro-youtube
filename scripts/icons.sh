#!/usr/bin/env bash
# Makes the toolbar and store PNGs from public/icons/icon.svg and the blue dev icon
# public/icons/dev/icon.svg. Chrome draws the SVG (the ImageMagick renderer drops the gradient),
# ImageMagick makes the small sizes.
# Run: CHROME=/path/to/chrome bash scripts/icons.sh
set -euo pipefail
cd "$(dirname "$0")/.."
chrome="${CHROME:?Set CHROME to a Chrome or Chromium binary}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for dir in public/icons public/icons/dev; do
  "$chrome" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 \
    --window-size=512,512 --screenshot="$tmp/icon.png" "file://$PWD/$dir/icon.svg" 2>/dev/null
  for s in 16 32 48 128; do
    magick "$tmp/icon.png" -resize "${s}x${s}" "$dir/icon-$s.png"
  done
done
