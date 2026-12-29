#!/bin/bash
# bg.sh <core name> <seeds> <secs> <goals..>: chosen single goals of the bench
c=$1; n=$2; s=$3; shift 3; cd /home/user/gpd; for g in "$@"; do JS=/tmp/m17/$c/ node --max-old-space-size=2300 js/lab/bench.js 0/1 sm6 $n $s "^$g$" 2>&1 | cut -c1-300 | grep sm6; done > /tmp/bg_$c.log
