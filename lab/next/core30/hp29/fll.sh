#!/bin/bash
# fll.sh <dist> <out folder> <case> <i> <seed> [secs]: one list with preL.js (premix12 + looser)
cd /tmp/m17; mkdir -p $2; f=$2/${3}_$4_$5.txt; [ -s $f ] || { PRE=/tmp/hp29/preL.js SAVE=$2/${3}_$4_$5.json timeout 900 node -r ./cpuclock.js --max-old-space-size=3000 firstly.js $1/ ev/$3.json $4 - ${6:-40} $5 > $f.part 2>&1 < /dev/null; mv $f.part $f; }
