#!/bin/bash
# ords.sh <list of "dist case only seed"> <seconds> <tag> <procs>: ordrun.sh for every line, output /tmp/hp18/ord_<tag>.txt
cd /tmp/m17
export SECS=$2 TAG=$3
one() { set -- $1; bash ordrun.sh dist_$1 $2 $3 $SECS $4 $TAG$1 2>&1 | grep -a "^ORDER\|rror" | cut -c1-1500 | sed "s/^/$1 $2 $3 $4 /" >> /tmp/hp18/ord_$TAG.txt; }
export -f one
xargs -a $1 -P $4 -I{} bash -c 'one "{}"'
echo done > /tmp/hp18/ord_$TAG.done
