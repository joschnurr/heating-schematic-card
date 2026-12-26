#!/bin/sh
# Renders the README pictures (invented values) to docs/images; run test/preview.sh first.
cd "$(dirname "$0")/.." || exit 1
for job in overview:924,738 full:1024,836 phone:756,412; do
  timeout 100 docker run --rm --network none --user "$(id -u):$(id -g)" -e HOME=/tmp -e NAME="${job%%:*}" -e SIZE="${job#*:}" -v "$PWD:/w" -w /w mcr.microsoft.com/playwright:v1.56.1-noble sh -c '$(ls /ms-playwright/chromium_headless_shell-*/*/*shell* | head -1) --headless --no-sandbox --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --default-background-color=00000000 --enable-logging=stderr --force-device-scale-factor=2 --window-size=$SIZE --screenshot=/w/docs/images/$NAME.png "file:///w/.preview/$NAME.html"' 2>&1 | grep -E 'Uncaught|written'
done
