#!/bin/bash
# t89.sh <plan> <K> <out name> [VAR=value ..]: playx89 on a cut
P=$1 K=$2 O=$3; shift 3; cd /tmp/m17; D=${D:-dist_475} JS=${JS:-js85s}
env K=$K MIN=${MIN:-1} RES=${RES:-1} "$@" PLAYX=/tmp/m17/playx89.js PLAYB=${DIR:-/tmp/m17/cuts}/$P.json timeout 170 node --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$JS/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-3000 > /tmp/hp15/$O.txt
