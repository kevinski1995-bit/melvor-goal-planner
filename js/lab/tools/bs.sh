#!/bin/bash
# bs.sh <goal> <seeds> <secs> <core names..>: one goal of the bench with several seeds
g=$1; n=$2; s=$3; shift 3; cd /home/user/gpd; for c in "$@"; do JS=/tmp/m17/$c/ node --max-old-space-size=2300 js/lab/bench.js 0/1 sm6 $n $s "^$g$" 2>&1 | grep sm6 | cut -c1-330 | sed "s/^/$c /"; done > /tmp/bs_$g.log
