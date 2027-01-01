#!/bin/bash
# at.sh <name> <plan> <steps>: playx254 -> /tmp/hp29/at/<name>.json
[ -s /tmp/hp29/at/$1.json ] && exit; cd /tmp/m17; r=1; [ $3 -lt 300 ] && r=1.4; OUT=/tmp/hp29/at/$1.json RES=$r PLAYX=/tmp/m17/playx254.js PLAYB=$2 timeout 100 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_684/ /tmp/m17/js90z/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^A " | cut -c1-160 >> /tmp/hp29/at.log
