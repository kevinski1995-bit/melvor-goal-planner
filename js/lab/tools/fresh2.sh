#!/bin/bash
# fresh2.sh <dist> <js> <cases> <n> <seed> <secs>: a plan from scratch (<secs>), then fresh1.sh with it: is the running plan searched on shorter, or a new start?
cd /tmp/m17; D=$1 J=$2 C=$3 n=$4 s=$5 S=$6; f=/tmp/fresh_${C}_${n}_$s.json; rm -f $f; mkdir -p /tmp/hp29; [ -f /tmp/hp29/pools.json ] || echo '[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]' > /tmp/hp29/pools.json
SAVE=$f timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 firstly.js $D/ ev/$C.json $n - $S $s 2>&1 < /dev/null | grep "^PLAN" | tail -n 1 | cut -c1-80 | sed "s/^/FRESH0 ${C}_${n}_$s /"
[ -f $f ] && bash fresh1.sh $D $J $f ${C}_${n}_$s $S
