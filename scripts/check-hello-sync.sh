#!/usr/bin/env bash
set -euo pipefail
EXPECTED="$(cat docs/design/hello.css.sha256)"
ACTUAL="$(awk '/HELLO:BEGIN/,/HELLO:END/' app/globals.css | sha256sum | awk '{print $1}')"
if [[ "$ACTUAL" != "$EXPECTED" ]]; then
  echo "HELLO block drift detected! Expected $EXPECTED, got $ACTUAL" >&2
  exit 1
fi
echo "OK: HELLO:BEGIN..END matches canonical sha256 ($ACTUAL)"
