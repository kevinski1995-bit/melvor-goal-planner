#!/bin/bash
# rr.sh <dist> <js> <case prefix> <secs> <out dir> <seeds ..>: a running plan (mkrun.py) again in the worker, one line per seed: first, better .. (hours)
cd /tmp/m17; D=$1 J=$2 C=$3 S=$4 O=$5; shift 5; mkdir -p $O; b=$(basename $C); for s in "$@"; do CASES=${C}_c.json ONLY=0 STAGES=1 CHECK=4 RUNS=${C}_r.json node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_runs.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $S 15 0 $s > $O/${b}_$s.txt 2>&1; echo "$b $s $(grep -h STAGES $O/${b}_$s.txt | cut -c1-200)"; done
