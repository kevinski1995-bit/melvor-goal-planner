#!/bin/bash
# meth.sh <js/> <plans> <goals file (comma list)> <secs> <tag> <method..>: each method of the core alone on the same stored plans, one after the other; results mt_<tag>_<method>.log
J=$1; F=$2; G=$(cat $3); S=$4; T=$5; shift 5; cd /tmp/m17; for m in "$@"; do node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 job1.js $J $F $m $S $G > mt_${T}_$m.log 2>&1; done; echo done > mt_${T}_$1.done
