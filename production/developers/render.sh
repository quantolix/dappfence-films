#!/bin/bash
set -e
node_modules/.bin/remotion render index.tsx Art "$1.mp4" --frames="$2" --muted --codec=h264 --crf=13 --x264-preset=veryfast --concurrency=3 --jpeg-quality=97 --browser-executable="${BROWSER:-/usr/bin/chromium}" > "$1.log" 2>&1
