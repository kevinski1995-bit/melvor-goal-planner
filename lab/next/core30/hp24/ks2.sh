#!/bin/bash
# ks2.sh <dist> <js> <plan> <K list, commas> <out>: as ks.sh, with playx142 (why a mended plan does not play alone)
cd /tmp/m17; r=$(python3 -I -c "
import json,sys
print(1 if len(json.load(open(sys.argv[1]))['plan']['genes'])>300 else 1.4)" $3)
WHOLE=1 PLAYB=$3 PLAYX=/tmp/m17/${X:-playx142.js} KS=$4 RES=$r SHED=0 MOVES=recover ALL=1 SECS=0.01 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-240 > $5
