#!/bin/bash
# onrun.sh <dist> <index in ev/onmsg.json> <seconds> <seed> <tag>: the worker as in the game (the search goes on in the background, ON=) for <seconds> of CPU: one line with the length of the plan over time
cd /tmp/m17; f=/tmp/on_$5_$2_$4; (ulimit -t $(( $3 + 45 )); ON=$3 timeout 1500 node -r ./cpuclock.js --max-old-space-size=2400 msgrun.js $1/ ev/onmsg.json $2 - 120 $4 > $f.log 2>&1 < /dev/null)
z=$(grep "^PLAN\|^AGAIN" $f.log | awk '$1=="PLAN"{print $2":"$5} $1=="AGAIN"{print "A"$2":"$5}' | tr '\n' ' ' | cut -c1-900); n=$(python3 -c "import json;print(*json.load(open('/tmp/m17/ev/onmsg.names.json'))[$2])"); echo "ONRUN $5 $n $4 $3 | $z"; grep -a "rror\|FAIL" $f.log | cut -c1-200 | head -n 2
