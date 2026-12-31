#!/bin/bash
# rwp.sh <dist> <js> <plan file> <K> <seconds> <seed> <out>: the rest of a plan after K steps in the real worker (as rw.sh, with any plan file): /tmp/hp18/<out>.txt
D=$1 J=$2 f=$3 k=$4 S=$5 E=$6 O=$7; cd /tmp/m17; B=/tmp/hp18/cu_$(basename $f .json)_$k; n=$(python3 -I -c "
import json,sys
print(len(json.load(open(sys.argv[1]))['plan']['genes']))" $f); r=1.4; [ $n -gt 300 ] && r=1
[ -f ${B}_case.json ] || PLAYB=$f PLAYX=/tmp/m17/playx66.js K=$k OUT=$B RES=$r timeout 100 node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v "FIND\|now row" | cut -c1-230 > ${B}_mk.txt
SAVE=/tmp/hp18/$O.json timeout 300 node -r ./cpuclock.js --max-old-space-size=2800 firstly.js $D/ ${B}_case.json 0 ${B}_run.json $S $E 2>&1 < /dev/null | cut -c1-300 > /tmp/hp18/$O.txt
