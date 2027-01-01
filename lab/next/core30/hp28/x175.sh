#!/bin/bash
# x175.sh <dist> <js> <plan> <out> [VAR=..]: what the search remembers of fights, checked
P=$3 O=$4 D=$1 J=$2; shift 4; cd /tmp/m17; env "$@" JS=/tmp/m17/$J/ PLAYB=$P PLAYX=/tmp/m17/playx175.js RES=1 timeout 200 node -r /tmp/m17/cpuclock.js --max-old-space-size=3200 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-260 > $O
