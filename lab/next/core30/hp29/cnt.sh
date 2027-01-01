#!/bin/bash
# cnt.sh <list name in lm/> <dist> <secs> <seed> <out>: where the time of the search goes (preC.js)
cd /tmp/m17; ulimit -t $(( $3 + 40 )); PRE=${PX:-/tmp/hp29/preC.js} ON=$3 timeout 900 node -r ./cpuclock.js --max-old-space-size=2400 msgrun.js $2/ /tmp/hp29/lm/$1.json 0 - 120 $4 > $5 2>&1 < /dev/null
