#!/usr/bin/env bash
set -eu
for site in swap bybit; do
  crf=11
  if [[ $site == swap ]]; then crf=12; fi
  ffmpeg -i "$site-raw.mp4" -vf 'crop=1584:880:8:112,fps=30' -an -c:v libx264 -threads 3 -crf "$crf" -preset veryfast "public/$site.mp4"
done
ffmpeg -i warn-raw.mp4 -filter_complex '[0:v]fps=30,split=2[t][w];[t]crop=1584:48:8:2[top];[w]crop=1584:880:8:112[web];[top][web]vstack=inputs=2' -an -c:v libx264 -threads 3 -preset veryfast -crf 11 public/warn.mp4
