#!/bin/bash
# lo.sh <case> <i>: the first joined list of that list of goals made to fit under three bounds of the loot rule, with and without the purchases of slots of the stored plans (playx271 JOIN=1)
cd /tmp/m17; o=/tmp/hp29/lo/$1_$2; [ -s ${o}_0.json ] || SAVE=${o}_ timeout 100 node --max-old-space-size=2400 t_mix6.js dist_713/ ev/$1.json $2,$2 > $o.mix 2>&1 < /dev/null
f=$(ls /tmp/hp29/lo/$1_$2_*_0.json 2>/dev/null | head -n 1); [ -n "$f" ] || { echo "$1 $2 no list"; exit; }
for n in "" 1; do NOSLOTS=$n RES=1 JOIN=1 F=${F:-1,2,4} X=playx271.js W=260 TO=170 bash /tmp/hp29/mv.sh $f dist_713 js91e > $o.n$n.txt 2>&1; done
echo "$1 $2 done"
