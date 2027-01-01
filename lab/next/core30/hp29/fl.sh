#!/bin/bash
# fl.sh <dist> <out folder> <case> <i> <seed> [secs]: one list with premix11, as in fin3.sh
cd /tmp/m17; f=$2/${3}_$4_$5.txt; [ -s $f ] || { PRE=/tmp/m17/${PX:-premix12}.js SAVE=$2/${3}_$4_$5.json timeout 900 node -r ./cpuclock.js --max-old-space-size=3000 firstly.js $1/ ev/$3.json $4 - ${6:-40} $5 > $f.part 2>&1 < /dev/null; mv $f.part $f; }
