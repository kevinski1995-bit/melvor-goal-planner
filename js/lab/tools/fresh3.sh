#!/bin/bash
# fresh3.sh <dist a> <dist b> <js> <cases> <n> <seed> <secs on>: a plan from scratch (120 s, dist a), cut at a third of its time; then as in the game: the running plan with the search going on in the background until <secs on>, with both workers -> lines ONRUN
cd /tmp/m17; A=$1 B=$2 J=$3 C=$4 n=$5 s=$6 S=$7; f=/tmp/fresh3_${C}_${n}_$s.json; rm -f $f; mkdir -p /tmp/hp29; [ -f /tmp/hp29/pools.json ] || echo '[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]' > /tmp/hp29/pools.json
SAVE=$f timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 firstly.js $A/ ev/$C.json $n - 120 $s 2>&1 < /dev/null | grep "^PLAN" | tail -n 1 | cut -c1-80 | sed "s/^/ON0 ${C}_${n}_$s /"
[ -f $f ] || exit; r=$(python3 -I -c "
import json,sys
print(1 if len(json.load(open(sys.argv[1]))['plan']['genes'])>300 else 1.4)" $f); o=/tmp/fresh3_${C}_${n}_${s}_m; rm -f ${o}_0.json
FR=${FR:-0.33} OUT=$o RES=$r PLAYB=$f PLAYX=/tmp/m17/playx197.js timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$A/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^PLANIS\|^CUT" | cut -c1-200 | sed "s/^/${C}_${n}_$s /"
[ -f ${o}_0.json ] || exit
for D in $A $B; do ON=$S timeout 1800 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 msgrun.js $D/ ${o}_0.json 0 - 120 21 > $f.$D.txt 2>&1 < /dev/null
python3 -I - $f.$D.txt "${C}_${n}_$s $D" <<'P'
import sys,re
l=[(float(m.group(1)),m.group(2),float(m.group(3))) for m in (re.match(r'PLAN ([\d.]+) s (\w+) ([\d.]+) h',x) for x in open(sys.argv[1],errors='replace')) if m]; a=[x.strip() for x in open(sys.argv[1],errors='replace') if x.startswith('AGAIN')]
at=lambda t: min([h for s,_,h in l if s<=t] or [0])
print('ONRUN',sys.argv[2],'first',l[0][2] if l else None,' '.join(f'{t}s {at(t):.2f}' for t in (125,200,300,420,600,900) if l and t<=l[-1][0]+200),'end',l[-1][2] if l else None,'|',' ; '.join(a)[:300])
P
done
