#!/bin/bash
# x97.sh <dist> <js> <out dir> <plan files ..>: playx97 for each, PAR= at once
cd /tmp/m17; D=$1 J=$2 O=$3; shift 3; mkdir -p $O; export D J O
printf '%s\n' "$@" | xargs -P ${PAR:-4} -I{} bash -c 'f={}; b=$(basename $f .json); n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))[\"plan\"][\"genes\"]))" $f); r=1.4; [ $n -gt 300 ] && r=1; RES=$r PLAYX=/tmp/m17/playx97.js PLAYB=$f timeout 120 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | tail -n 1 | cut -c1-330 | sed "s/^/$b $n /" > $O/$b.txt'
