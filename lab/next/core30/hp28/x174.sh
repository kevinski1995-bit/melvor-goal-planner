#!/bin/bash
# x174.sh <dist> <js> <plan> <out> [VAR=..]: what a plan spends its time on
P=$3 O=$4 D=$1 J=$2; shift 4; cd /tmp/m17; env "$@" PLAYB=$P PLAYX=/tmp/m17/playx174.js RES=1 timeout 100 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-300 > $O
