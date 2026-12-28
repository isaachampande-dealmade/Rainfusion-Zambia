#!/usr/bin/env bash
set -euo pipefail
rm -rf www
mkdir -p www
cp index.html app.js v3.js v4-radar.js style.css analytics.js analytics-config.js manifest.webmanifest sw.js icon.svg icon-192.png icon-512.png www/
