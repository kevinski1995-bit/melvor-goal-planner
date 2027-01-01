#!/bin/bash
# cf.sh <firsts> <tag> <states>: playx258 in 3 processes
cd /tmp/m17; for i in 0 1 2; do (FIRSTS=$1 STATES=$3 PART=$i/3 RES=1 PLAYX=/tmp/m17/playx258.js PLAYB=/tmp/m17/sj/Cooking.json timeout 1500 node -r ./cpuclock.js --max-old-space-size=2200 logic_pb.js /tmp/m17/dist_690/ /tmp/m17/js90z/ 0/1 2000 5 5 1 1 2>&1 | grep --line-buffered '^CF' > /tmp/hp29/cf/$2_$i.txt) & done; wait; echo finished > /tmp/hp29/cf/$2.ok
