#!/bin/bash
# fit30.sh <dist> <js> <plan file> <out> [VAR=..]: playx190 (a mixture fitted from scratch)
cd /tmp/m17; D=$1 J=$2 F=$3 O=$4; shift 4; env "$@" PLAYX=/tmp/m17/playx190.js PLAYB=$F timeout 170 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-600 > /tmp/hp28/$O.txt
