#!/usr/bin/env bash
# Rebuild the 8 group fact-sheet PDFs from sheet.html with headless Chrome.
# Run from anywhere:  bash cyber/cvss/tools/build-pdfs.sh
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
win_root="$(cd "$here" && pwd -W 2>/dev/null || pwd)"
mkdir -p "$here/pdf"
names=$(grep -o 'n: [0-9], name: "[^"]*"' "$here/assets/data.js")
while IFS= read -r line; do
  n=$(sed -E 's/n: ([0-9]).*/\1/' <<<"$line")
  name=$(sed -E 's/.*name: "([^"]*)"/\1/' <<<"$line")
  slug="group-$n-$(tr 'A-Z' 'a-z' <<<"$name" | sed -E 's/&/and/g; s/[^a-z0-9]+/-/g; s/-$//')"
  out="$win_root/pdf/$slug.pdf"
  "$chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 \
    --print-to-pdf="$out" "file:///$win_root/sheet.html?g=$n" 2>/dev/null
  echo "built pdf/$slug.pdf"
done <<<"$names"
