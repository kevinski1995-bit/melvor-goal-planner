#!/bin/bash
# typ60.sh <dist> <js> <out prefix> <jobs>: the 24 typical goals and the 19 running goals, one process each
cd /tmp/m17; D=/tmp/m17/$1; J=/tmp/m17/$2; O=$3; rm -f ${O}_t*.log ${O}_m*.log ${O}_done; mkdir -p ev/LPC
(for g in $(seq 0 23); do echo "cases $g t"; done; for g in $(seq 0 18); do echo "mcases $g m"; done) | xargs -P $4 -L 1 bash -c 'CHECK=4 SAVEALL=/tmp/m17/ev/LPC/$2 CASES=/tmp/m17/ev/$0.json ONLY=$1 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 logic.js '"$D/ $J/"' 0/1 400 25 15 0 5 > '"$O"'_$2$1.log 2>&1'
date -u > ${O}_done
