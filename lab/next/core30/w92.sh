#!/bin/bash
# w92.sh <plan> <K> <out> [VAR=..]: playx92 (where a bank slot is missing) on a cut of cutsP with dist_478/js85v
P=$1 K=$2 O=$3; shift 3; cd /tmp/m17
env WORST=1 WHOLE=1 K=$K RES=1 "$@" PLAYX=/tmp/m17/playx92.js PLAYB=/tmp/m17/cutsP/$P.json timeout 170 node --max-old-space-size=2600 logic_pb.js /tmp/m17/dist_478/ /tmp/m17/js85v/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-2600 > /tmp/hp15/$O.txt
