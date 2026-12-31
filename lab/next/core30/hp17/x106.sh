#!/bin/bash
# x106.sh <plan file> <out> [VAR=..]; D= J= PX=playx106.js: goals of the steps, jumps, and the plan sorted by goals
f=$1 O=$2; shift 2; cd /tmp/m17; r=$(python3 -I -c "
import json,sys
print(1 if len(json.load(open(sys.argv[1]))['plan']['genes'])>300 else 1.4)" $f)
env RES=$r "$@" PLAYX=/tmp/m17/${PX:-playx106.js} PLAYB=$f timeout ${LIM:-120} node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/${D:-dist_491}/ /tmp/m17/${J:-js86i}/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1000 > /tmp/hp17/$O.txt
