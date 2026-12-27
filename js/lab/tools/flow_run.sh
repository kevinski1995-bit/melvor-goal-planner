#!/bin/bash
# flow_run.sh <out dir> <K> <plan ..>: x_flow.js for each plan, one after the other
O=$1; K=$2; shift 2; mkdir -p $O; cd /tmp/m17
for f in "$@"; do b=$(basename $f .json); [ -s $O/$b.txt ] && continue; K=$K N=${N:-14} XP=/tmp/m17/x_flow.js timeout 400 node --max-old-space-size=3000 xp1.js ${DIST:-/tmp/m17/dist_96/} ${JSD:-/tmp/m17/js55q/} $f > $O/$b.txt 2>&1; rm -f /tmp/xflow*.bin; done; echo end >> $O/.end
