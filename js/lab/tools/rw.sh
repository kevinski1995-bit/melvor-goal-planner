#!/bin/bash
# rw.sh <dist> <js> <seconds>: lines "plan K" from stdin: the rest of plan (cuts/) after K steps in the real worker (playx66 makes the files, firstly.js runs the worker): the output goes to /tmp/hp14/rw_<dist>_<plan>_<K>.txt
D=$1 J=$2 S=${3:-20}; cd /tmp/m17
while read -r p k; do [ -n "$p" ] || continue; B=/tmp/hp14/cu_${p}_$k; [ -f ${B}_case.json ] || PLAYB=/tmp/m17/cuts/$p.json PLAYX=/tmp/m17/playx66.js K=$k OUT=$B RES=1 timeout 100 node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v "FIND\|now row" | cut -c1-230 > ${B}_mk.txt
 timeout 200 node -r ./cpuclock.js --max-old-space-size=2800 firstly.js $D/ ${B}_case.json 0 ${B}_run.json $S 7 2>&1 < /dev/null | cut -c1-300 > /tmp/hp14/rw_${D}_${p}_$k.txt; done
