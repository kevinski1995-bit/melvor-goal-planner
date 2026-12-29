#!/bin/bash
# bv.sh <regex> <seeds> <secs> <core names..>: the same goals of the bench with several cores, two processes at a time (one per core), logs /tmp/bv_<core>.log
g=$1; n=$2; s=$3; shift 3; cd /home/user/gpd; for c in "$@"; do (JS=/tmp/m17/$c/ node --max-old-space-size=2300 js/lab/bench.js 0/1 sm6 $n $s "$g" 2>&1 | grep --line-buffered sm6 | cut -c1-330 > /tmp/bv_$c.log) & done; wait; echo done >> /tmp/bv.done
