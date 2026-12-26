#!/bin/sh
# Builds the card and renders test/preview.mjs to .preview/p.png (needs only Docker).
cd "$(dirname "$0")/.." || exit 1
docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/w" -w /w node:22-alpine sh -c 'npx tsc --noEmit && npm test --silent && node build.mjs && node test/preview.mjs' || exit 1
for page in 1 2; do
timeout 100 docker run --rm --network none --user "$(id -u):$(id -g)" -e HOME=/tmp -e PAGE=$page -v "$PWD:/w" -w /w mcr.microsoft.com/playwright:v1.56.1-noble sh -c '$(ls /ms-playwright/chromium_headless_shell-*/*/*shell* | head -1) --headless --no-sandbox --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --enable-logging=stderr --force-device-scale-factor=1.4 --window-size=1360,2400 --screenshot=/w/.preview/p$PAGE.png "file:///w/.preview/index.html#$PAGE"' 2>&1 | grep -E 'CONSOLE|written'
done
