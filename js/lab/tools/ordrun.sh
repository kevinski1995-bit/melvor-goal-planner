#!/bin/bash
# ordrun.sh <dist> <case> <only> <seconds> <seed> <tag>: the worker from scratch (or RUN=<run.json>), then how often its last plan jumps between the goals (measured with EVD/EVJ). One line: ORDER tag case only seed seconds | ...
D=$1 C=$2 O=$3 S=$4 E=$5 T=$6; cd /tmp/m17; f=/tmp/ord_${T}_${C}_${O}_$E; SAVE=$f.json timeout 900 node -r ./cpuclock.js --max-old-space-size=3600 firstly.js $D/ ev/$C.json $O ${RUN:--} $S $E > $f.log 2>&1 < /dev/null
l=$(grep "^PLAN" $f.log | grep " done " | tail -n 1 | cut -c1-60); z=$(grep "^PLAN" $f.log | awk '{print $2":"$5}' | tr '\n' ' ' | cut -c1-600); r=1.4; [ "$(echo $l | awk '{print $7}')" -gt 300 ] 2>/dev/null && r=1
o=$(RES=$r PLAYX=/tmp/m17/playx109.js PLAYB=$f.json timeout 200 node -r ./cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/${EVD:-dist_494}/ /tmp/m17/${EVJ:-js86k}/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^ORD\|rash" | cut -c1-200)
echo "ORDER $T $C $O $E $S | $l | $o | $z"; grep -a "warn\|rror" $f.log | cut -c1-200 | head -n 3
