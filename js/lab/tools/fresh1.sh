#!/bin/bash
# fresh1.sh <dist> <js> <plan file> <name> <secs> [FR]: a plan cut at FR (share of its time), at each place: the running plan searched on for <secs>, and two new starts without it (seeds 11, 12) -> lines FRESH
cd /tmp/m17; D=$1 J=$2 f=$3 n=$4 S=$5 FR=${6:-0.33,0.67}; r=$(python3 -I -c "
import json,sys
print(1 if len(json.load(open(sys.argv[1]))['plan']['genes'])>300 else 1.4)" $f); o=/tmp/fresh_$n; rm -f ${o}_0.json ${o}_1.json
FR=$FR OUT=$o RES=$r PLAYB=$f PLAYX=/tmp/m17/playx197.js timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^PLANIS\|^CUT" | cut -c1-200 | sed "s/^/$n /"
for c in 0 1; do [ -f ${o}_$c.json ] || continue
  a=$(timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 msgrun.js $D/ ${o}_$c.json 0 - $S 11 2>&1 < /dev/null | grep "^PLAN\|^FAIL" | cut -c1-60)
  b=$(NOGENES=1 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 msgrun.js $D/ ${o}_$c.json 0 - $S 11 2>&1 < /dev/null | grep "^PLAN\|^FAIL" | cut -c1-60)
  g=$(NOGENES=1 timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 msgrun.js $D/ ${o}_$c.json 0 - $S 12 2>&1 < /dev/null | grep "^PLAN\|^FAIL" | cut -c1-60)
  for v in "run|$a" "new11|$b" "new12|$g"; do echo "FRESH $n cut $c ${v%%|*} first $(echo "${v#*|}" | head -n 1 | sed 's/^PLAN *//;s/ h .*//' | tr '\n' ' ') last $(echo "${v#*|}" | tail -n 1 | sed 's/^PLAN *//;s/ h .*//')"; done
done
