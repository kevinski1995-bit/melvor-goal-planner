#!/bin/bash
# cutonly.sh <dist> <js> <plan.json> <n>: the cuts of cutg2.sh for a plan that is there already
cd /tmp/m17; D=$1 J=$2 b=$3 n=$4; read step r < <(python3 -I -c "
import json,sys
n=len(json.load(open(sys.argv[1]))['plan']['genes']); print(max(1,round(n/(int(sys.argv[2])+1))),1 if n>300 else 1.4)" $b $n)
WHOLE=1 PLAYB=$b PLAYX=/tmp/m17/playx105.js STEP=$step RES=$r SHED=2 MOVES=recover ALL=1 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-240
