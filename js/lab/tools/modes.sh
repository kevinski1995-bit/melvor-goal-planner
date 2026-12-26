#!/bin/bash
# modes.sh <dist name> <tag> <seed> <N pieces> <goals..>: arrwd.js one goal after the other, env MODE, FIT; logs ev/M_<tag>_<goal>_<seed>.log
D=$1; T=$2; S=$3; N=$4; shift 4; cd /tmp/m17; for g in "$@"; do CNT=1 N=$N timeout 300 nice -n 3 node --max-old-space-size=2400 ${AR:-arrwd.js} /tmp/m17/$D/ $g $S > ev/M_${T}_${g}_$S.log 2>&1; done
