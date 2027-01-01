#!/bin/bash
# mixrep.sh <dist> <js> <plan file>: playx168: one stored plan for several goals under new rules, played and mended
cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $3); r=1.4; [ $n -gt 300 ] && r=1
NAME=$(basename $3 .json) PLAYB=$3 PLAYX=/tmp/m17/playx168.js RES=$r timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^WISH\|rror\|ERR" | cut -c1-400
