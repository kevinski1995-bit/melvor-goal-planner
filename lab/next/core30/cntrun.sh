#!/bin/bash
# cntrun.sh <dist> <index in ev/onmsg.json> <seconds> <seed> <tag>: as onrun.sh, and where the time of the search goes (preC.js): one line for every 30 s
cd /tmp/m17; f=/tmp/cnt_$5_$2_$4; (ulimit -t $(( $3 + 45 )); PRE=/tmp/m17/preC.js ON=$3 timeout 1500 node -r ./cpuclock.js --max-old-space-size=2400 msgrun.js $1/ ev/onmsg.json $2 - 120 $4 > $f.log 2>&1 < /dev/null)
n=$(python3 -c "import json;print(*json.load(open('/tmp/m17/ev/onmsg.names.json'))[$2])"); grep "^COUNT" $f.log | cut -c1-1100 | sed "s/^/CNT $5 $n $4 /"
z=$(grep "^PLAN\|^AGAIN" $f.log | awk '$1=="PLAN"{print $2":"$5} $1=="AGAIN"{print "A"$2":"$5}' | tr '\n' ' ' | cut -c1-900); echo "ONRUN $5 $n $4 $3 | $z"
