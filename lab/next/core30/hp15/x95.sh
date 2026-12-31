#!/bin/bash
# x95.sh <playb> <K> <out> [VAR=..]
f=$1 K=$2 O=$3; shift 3; cd /tmp/m17; env K=$K HERB=${HERB:-Poraxx_Herb} WHOLE=1 RES=1 "$@" PLAYX=/tmp/m17/playx95.js PLAYB=$f timeout 60 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/${D:-dist_479}/ /tmp/m17/${J:-js85w}/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-700 > /tmp/hp15/$O.txt
