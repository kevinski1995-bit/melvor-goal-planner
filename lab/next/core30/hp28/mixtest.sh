#!/bin/bash
# mixtest.sh <dist> <out folder> <processes> [secs] [wall]: the first plans of every list (mixtest.lst) with the log of premix.js: which stored mixtures cannot be fitted
cd /tmp/m17; export D=$1 O=$2 S=${4:-1} W=${5:-40}; mkdir -p $O
xargs -P $3 -L 1 bash -c 'f=$O/$0_$1.txt; [ -s $f ] || PRE=/tmp/m17/premix.js timeout $W node -r ./cpuclock.js --max-old-space-size=3600 firstly.js $D/ ev/$0.json $1 - $S 270 > $f 2>&1 < /dev/null' < ${LST:-/tmp/hp28/mixtest.lst}
