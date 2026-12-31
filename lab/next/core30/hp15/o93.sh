#!/bin/bash
# o93.sh <plan file> <KS> <out> [dist js]: playx91 as the worker does it (whole_, recover with shed) at the cuts KS
f=$1 K=$2 O=$3 D=${4:-dist_484} J=${5:-js86b}; cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
WHOLE=1 PLAYB=$f PLAYX=/tmp/m17/playx91.js KS=$K RES=$r SHED=2 MOVES=recover ALL=1 timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-240 > /tmp/hp15/$O.txt
