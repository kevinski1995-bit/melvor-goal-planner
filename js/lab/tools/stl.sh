#!/bin/bash
# stl.sh <js> <in folder> <out folder> <secs> <goals...>: settle.js one after the other
cd /tmp/m17; J=$1; I=$2; O=$3; S=$4; shift 4; for g in "$@"; do nice -n 5 node --max-old-space-size=2500 settle.js /tmp/m17/$J/ $I/$g.json $O/$g.json $S 1 > $O/$g.txt 2>&1; done; echo end > $O/done_$1
