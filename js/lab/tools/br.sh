#!/bin/bash
# br.sh <n> <seed> <secs> <core names..>: n random goals (one to three parts) of the bench
n=$1; s=$2; t=$3; shift 3; cd /home/user/gpd; for c in "$@"; do JS=/tmp/m17/$c/ node --max-old-space-size=2300 js/lab/bench.js 0/1 sm6 $s $t rand$n 2>&1 | grep sm6 | cut -c1-330 > /tmp/br_$c.log; done
