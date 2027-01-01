#!/bin/bash
# cho.sh <plan> <K> <CHO> <out> <lines>: x110 with CHO, only the first lines (D= J=)
cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $1); r=1.4; [ $n -gt 300 ] && r=1
env T0=1 EVEN=1 CHO=$3 K=$2 RES=$r PLAYX=/tmp/m17/playx110.js PLAYB=$1 timeout 60 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1500 | head -n $5 > /tmp/hp28/$4.txt
