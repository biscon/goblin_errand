#!/usr/bin/env bash
set -u

status=0

if command -v node >/dev/null 2>&1; then
  for file in src/constants.js src/input.js src/game.js src/main.js; do
    if [ -f "$file" ]; then
      node --check "$file" || status=1
    fi
  done
else
  echo "node is unavailable; skipping JavaScript syntax checks."
fi

exit "$status"
