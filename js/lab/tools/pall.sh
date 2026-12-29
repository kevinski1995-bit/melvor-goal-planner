#!/bin/bash
# pall.sh <js name> <folder> <processes> <tag>: playall.js in parts; logs /tmp/m17/pa_<tag>_<n>.log, done file pa_<tag>.done
J=$1; D=$2; N=$3; T=$4; cd /tmp/m17; rm -f pa_$T.done; for ((n = 0; n < N; n++)); do node --max-old-space-size=2400 playall.js /tmp/m17/$J/ /tmp/m17/$D $n/$N > pa_${T}_$n.log 2>&1 & done; wait; echo end > pa_$T.done
