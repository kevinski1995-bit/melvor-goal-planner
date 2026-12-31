#!/bin/bash
# x111.sh <plan file> <K> <out> [VAR=..]; D= J=
f=$1 K=$2 O=$3; shift 3; cd /tmp/m17; r=$(python3 -I -c "
import json,sys
print(1 if len(json.load(open(sys.argv[1]))['plan']['genes'])>300 else 1.4)" $f)
env K=$K RES=$r "$@" PLAYX=/tmp/m17/playx111.js PLAYB=$f timeout 120 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1500 > /tmp/hp17/$O.txt
