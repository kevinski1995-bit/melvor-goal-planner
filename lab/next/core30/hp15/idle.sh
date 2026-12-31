#!/bin/bash
# idle.sh <plan> <out> [VAR=..]: idle.js on a stored mixture with dist_480/js85x (D=, J=)
P=$1 O=$2; shift 2; cd /tmp/m17; D=${D:-dist_480} J=${J:-js85x}
env SHED=2 RES=1 "$@" PLAYX=/tmp/hp15/idle.js PLAYB=${DIR:-/tmp/m17/cuts}/$P.json timeout 170 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-1500 > /tmp/hp15/$O.txt
