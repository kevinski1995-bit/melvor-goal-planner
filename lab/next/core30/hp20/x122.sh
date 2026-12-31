#!/bin/bash
# x122.sh <plan file> <out> [VAR=..]; D= J=
f=$1 O=$2; shift 2; cd /tmp/m17; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
env RES=$r "$@" PLAYX=/tmp/m17/playx122.js PLAYB=$f timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1700 > /tmp/hp20/$O.txt
