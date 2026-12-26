#!/bin/bash
# begs.sh <tag> <drb file or -> <dist name> <secs> "<modes>" "<goals>" "<seeds>": begt.js one after the other on the CPU clock, log ev/bg_<tag>.log
cd /tmp/m17; T=$1; D=$2; X=$3; S=$4; [ "$D" = "-" ] || export DRB=/tmp/m17/$D
for s in $7; do for g in $6; do for m in $5; do timeout 420 node -r /tmp/m17/cpuclock.js --max-old-space-size=2300 begt.js /tmp/m17/$X/ $m $s $S $g >> ev/bg_$T.log 2>&1; done; done; done; echo done >> ev/bg_$T.log
