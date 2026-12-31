#!/bin/bash
# b75.sh <dist> <case> <seed> <secs>: the real worker on a cut state of the cloud
D=$1 c=$2 s=$3 S=${4:-25}; cd /tmp/m17; B=/tmp/hp15/b75/$c
timeout 240 node -r ./cpuclock.js --max-old-space-size=2800 firstly.js $D/ ${B}_case.json 0 ${B}_run.json $S $s > /tmp/hp15/b75/o_${D}_${c}_$s.txt 2>&1 < /dev/null
