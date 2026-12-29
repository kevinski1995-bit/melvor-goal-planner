#!/bin/bash
# pvd.sh <js folder> <plans> <out folder> <secs> <goals..>: vend on each of them, one after the other; log pvd_<goal>.log, a better plan goes to the out folder
J=$1; P=$2; O=$3; S=$4; shift 4; cd /tmp/m17; mkdir -p $O; for g in "$@"; do timeout $((S * 3 + 100)) nice -n 3 node --max-old-space-size=2400 vend1.js $J $P/$g.json $S 1 $O/$g.json > pvd_$g.log 2>&1; done; echo end > pvd_$1.done
