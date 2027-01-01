#!/bin/bash
# onst.sh <plan file> <out prefix>: the same plan on each of the four rebuilt states: does it play, how long (playx255), step by step (playx232)
cd /tmp/m17; f=$1 o=$2
for s in real29b_fk real29_fk st29_fk full29_fk; do python3 - $f $s ${o}_$s.json <<'P'
import json,sys
d=json.load(open(sys.argv[1])); s=json.load(open(f'/tmp/m17/ev/{sys.argv[2]}.json')); d['state']=s.get('state',s); json.dump(d,open(sys.argv[3],'w'))
P
(RES=${RES:-1} X=playx255.js bash /tmp/hp29/p231z.sh ${o}_$s.json > ${o}_$s.len.txt 2>&1; MIN=0.01 RES=${RES:-1} X=playx232.js W=200 bash /tmp/hp29/p231z.sh ${o}_$s.json > ${o}_$s.steps.txt 2>&1) & done; wait; for s in real29b_fk real29_fk st29_fk full29_fk; do echo "$s $(head -n 2 ${o}_$s.len.txt | cut -c1-200 | tr '\n' '|')"; done
