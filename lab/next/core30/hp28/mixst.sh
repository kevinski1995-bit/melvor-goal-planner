#!/bin/bash
# mixst.sh <dist> <out folder> <processes>: premx.js for every line of mixst.lst (index in ev/mixst.json, name, candidate plans)
cd /tmp/m17; export D=$1 O=$2; mkdir -p $O
xargs -P $3 -L 1 bash -c 'f=$O/$1.txt; [ -s $f ] || { MIXFILES=$2 PRE=/tmp/m17/premx.js timeout 120 node -r ./cpuclock.js --max-old-space-size=2600 firstly.js $D/ ev/mixst.json $0 - 1 270 > $f.part 2>&1 < /dev/null; mv $f.part $f; }' < ${LST:-/tmp/hp28/mixst.lst}
