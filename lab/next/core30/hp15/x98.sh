#!/bin/bash
# x98.sh <plan file> <K> <out> [VAR=..]
f=$1 K=$2 O=$3; shift 3; cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1; D=${D:-dist_484} J=${J:-js86b}
env K=$K RES=$r "$@" PLAYX=/tmp/m17/playx98.js PLAYB=$f timeout 120 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-620 > /tmp/hp15/$O.txt
