#!/bin/bash
# x131.sh <plan file> <out> [T0= HOURS= ALL= FIX=]: playx131 with the dist $D and js $J
cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $1); r=1.4; [ $n -gt 300 ] && r=1
PLAYB=$1 PLAYX=/tmp/m17/${X:-playx131.js} RES=${RES:-$r} timeout ${TO:-100} node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v "FIND\|now row" | cut -c1-${W:-420} > /tmp/hp21/$2.txt
