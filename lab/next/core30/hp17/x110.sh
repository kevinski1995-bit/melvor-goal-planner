#!/bin/bash
# x110.sh <plan file> <K> <out> [VAR=..]; D= J=: as x98.sh, with playx110.js (T0=1: the plan began before the cut)
f=$1 K=$2 O=$3; shift 3; cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
env K=$K RES=$r "$@" PLAYX=/tmp/m17/playx110.js PLAYB=$f timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1500 > /tmp/hp17/$O.txt
