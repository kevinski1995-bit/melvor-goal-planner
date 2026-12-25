#!/bin/bash
# rftq.sh <A> <B> <tag>: refit of stored plans in the rebuilt game with two cores, side by side, several goals and seeds; logs rq_<tag>_<core>_<goal>_<seed>.log
cd /tmp/m17; A=$1; B=$2; T=$3; for z in ${L:-all99:40:5 all99:40:6 all80:25:5 all80:25:6 all60:15:5 all60:15:6 all70:20:5 all90:30:5}; do IFS=: read g s d <<< "$z"; for c in $A $B; do node --max-old-space-size=2400 rft.js /tmp/m17/$c/ /tmp/m17/pl15 ev/st_k10.json $g $s $d > rq_${T}_${c}_${g}_$d.log 2>&1 & done; wait; done; echo end > rq_$T.done
