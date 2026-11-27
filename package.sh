#!/usr/bin/env bash
# Build dist/web-interaction-v2.skill: a zip of the skill folder for upload in the Claude app
# (Settings → Capabilities → Skills). Needs zip.
set -euo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$REPO/dist"
out="$REPO/dist/web-interaction-v2.skill"
rm -f "$out"
(cd "$REPO/skills" && zip -qr "$out" web-interaction-v2 -x '*/.DS_Store' '*/__pycache__/*' '*/node_modules/*')
echo "built $out ($(du -h "$out" | cut -f1))"
