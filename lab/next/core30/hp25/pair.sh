#!/bin/bash
# pair.sh <plan file> <cuts> <distA jsA> <distB jsB>: the same stored plan cut at the same places without chance (EVEN=1), mended by two cores: /tmp/hp25/pr/<name>_<dist>.txt
f=$1 n=$2; name=$(basename $f .json); cd /tmp/m17
read step r < <(python3 -I -c "
import json,sys
n=len(json.load(open(sys.argv[1]))['plan']['genes']); print(max(1,round(n/(int(sys.argv[2])+1))),1 if n>300 else 1.4)" $f $n)
shift 2; while [ $# -gt 1 ]; do D=$1 J=$2; shift 2; [ -s /tmp/hp25/pr/${name}_$D.txt ] && continue
EVEN=1 WHOLE=1 PLAYB=$f PLAYX=/tmp/m17/playx105.js STEP=$step RES=$r SHED=0 MOVES=recover ALL=1 SECS=0.01 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-240 > /tmp/hp25/pr/${name}_$D.txt; done
