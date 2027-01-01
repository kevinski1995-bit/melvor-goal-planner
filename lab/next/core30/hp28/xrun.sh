#!/bin/bash
# xrun.sh <playx number> <plan file> <K> <out> [VAR=..]: D= J=; any playx tool on a plan
n0=$1 f=$2 K=$3 O=$4; shift 4; cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
env K=$K RES=$r T0=1 EVEN=1 "$@" PLAYX=/tmp/m17/playx$n0.js PLAYB=$f timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1500 > /tmp/hp28/$O.txt
