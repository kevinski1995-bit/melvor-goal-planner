#!/bin/bash
# mkplan.sh <dist> <js> <seed> <secs> <case:only>...: only the plans of cutg2.sh (no cuts), into /tmp/hp24/cg
D=$1 J=$2 S=$3 T=$4; shift 4; mkdir -p /tmp/hp24/cg; cd /tmp/m17; for x in "$@"; do c=${x%%:*} o=${x##*:}; b=/tmp/hp24/cg/${c}_${o}_$S; [ -f $b.json ] && continue
SAVEALL=$b CHECK=1 STAGES=1 CASES=/tmp/m17/ev/$c.json ONLY=$o timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $T 5 0 $S 2>&1 < /dev/null | grep "^STAGES\|^BAD\|rror\|crash" | cut -c1-400 > $b.txt
python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1])); json.dump({'state':d['state'],'goals':d['goals'],'plan':{k:d.get(k) for k in ('genes','seconds','loot','begun')}},open(sys.argv[2],'w')); print(len(d['genes']))" ${b}_g${o}_0.json $b.json >> $b.txt; done
