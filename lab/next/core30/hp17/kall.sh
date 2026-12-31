#!/bin/bash
# kall.sh <dist> <js> <tag> <folder of plans> [cuts]: playx105 at evenly spread cuts for every plan <case>_<only>_<seed>.json of the folder, three at a time; output /tmp/hp17/k<tag>_<plan>.txt
export D=$1 J=$2 G=$3 P=$4 N=${5:-12}
ls $P | grep -v "_g[0-9]*_0.json" | sed 's/\.json$//' | xargs -P ${PROCS:-3} -L 1 bash -c 'K=$(python3 -I -c "
import json,sys
n=len(json.load(open(sys.argv[1]))[\"plan\"][\"genes\"]); N=int(sys.argv[2]); s=max(1,round(n/(N+1))); print(\",\".join(str(k) for k in range(s,n,s)))" $P/$0.json $N); /tmp/hp17/ks.sh $D $J $P/$0.json $K /tmp/hp17/k${G}_$0.txt'
echo done > /tmp/hp17/k$G.done
