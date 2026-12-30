#!/bin/bash
# fpipe.sh <js> <plans> <tag>: firsts.json for a folder of plans: which plan of the collection each goal starts from. lab/firsts<tag>.json
J=$1; P=$2; T=$3; cd /tmp/m17/fd; for f in search.js planner.js core.js arms.js convert.js bases.js own.js; do cmp -s $f ../$J/$f || { cp ../$J/$f $f; echo "fd: $f new"; }; done
date -u; node firsts.js /tmp/m17/lab/firsts${T}a.json /tmp/m17/$P > /tmp/m17/ev/firsts_$T.txt 2>&1; date -u; cd /tmp/m17
for k in 0 1 2; do echo $k; done | xargs -P 2 -I{} bash -c "node --max-old-space-size=2200 reach.js /tmp/m17/$J/ /tmp/m17/$P {}/3 /tmp/m17/ev/reach${T}_{}.json > ev/reach${T}_{}.txt 2>&1"; date -u
python3 mkfirsts57.py lab/firsts${T}a.json lab/firsts$T.json ev/reach${T}_0.json ev/reach${T}_1.json ev/reach${T}_2.json; date -u; echo done
