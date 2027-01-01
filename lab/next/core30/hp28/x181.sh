#!/bin/bash
# x181.sh <dist> <js> <name of mxp28/>: playx181.js
cd /tmp/m17; f=/tmp/m17/mxp28/$3.json; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
NAME=$3 RES=$r PLAYB=$f PLAYX=/tmp/m17/playx181.js timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^X181\|rror" | cut -c1-700
