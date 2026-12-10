#!/usr/bin/env bash
# Contact sheet of episode moments (stills only, never a render):
#   bash scripts/sheet.sh <episode> <outDir> <scale> scene@at [scene@at ...]
# Renders each moment with stills.mjs and tiles them 3 across into <outDir>/sheet.png.
set -e
ep=$1; out=$2; scale=$3; shift 3
F=$(node scripts/frames.mjs "$ep" "$@" 2>/dev/null | tail -1)
comp=$(node -e "const r=require('fs').readFileSync('src/Root.tsx','utf8');const m=r.match(new RegExp('id=\"([^\"]+)\"[\\\\s\\\\S]{0,400}?episodeId: \"$ep\"'));console.log(m?m[1]:'')")
rm -rf "$out"; mkdir -p "$out"
node scripts/stills.mjs "$comp" "$out" $F --scale=$scale >/dev/null 2>&1
n=$(echo $F | wc -w); inputs=""; i=0; rows=""; r=0
for f in $F; do inputs="$inputs -i $out/f$f.png"; done
filter=""; row=""
idx=0
while [ $idx -lt $n ]; do
  a=$idx; b=$((idx+1)); c=$((idx+2))
  if [ $c -lt $n ]; then filter="$filter[$a][$b][$c]hstack=3[r$r];"
  elif [ $b -lt $n ]; then filter="$filter[$a][$b]hstack=2,pad=iw*3/2:ih[r$r];"
  else filter="$filter[$a]pad=iw*3:ih[r$r];"; fi
  row="$row[r$r]"; r=$((r+1)); idx=$((idx+3))
done
if [ $r -gt 1 ]; then filter="$filter${row}vstack=$r[o]"; else filter="${filter%;}"; filter="${filter%\[r0\]}[o]"; fi
ffmpeg -loglevel error -y $inputs -filter_complex "$filter" -map "[o]" "$out/sheet.png"
echo "$out/sheet.png ($F)"
