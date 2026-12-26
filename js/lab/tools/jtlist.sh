#!/bin/bash
# jtlist.sh <dist name> <js> <letter> <secs> <i/n> [seed]: the cases of jt9 (36 re-plannings that got longer) with a build; logs ev/jl_<letter>_<case>.log
D=$1; J=$2; L=$3; S=$4; P=$5; E=${6:-5}; cd /tmp/m17; i=0; I=${P%/*}; N=${P#*/}
for c in $(python3 -c "import json;print(' '.join(json.load(open('/tmp/m17/jt9.was'))))"); do i=$((i+1)); [ $((i % N)) -eq $I ] || continue; f=${c%_*}; k=${c##*_}; F=/tmp/lab/dd/$f.txt; [ -f $F ] || continue
LOG=$F NR=$k SEEDS=$E OUT=/tmp/m17/ev/jl_${L}_${c}_ node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 trace2.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 $S 2>&1 | grep -v "DUMP\|^FIX" | cut -c1-1500 > ev/jl_${L}_$c.log; done; echo end > ev/jl_${L}_$I.end
