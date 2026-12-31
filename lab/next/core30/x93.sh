#!/bin/bash
# x93.sh <plan> <K> <out> [VAR=..]: playx93 (what lies in the bank where slots are bought) with dist D, js J
P=$1 K=$2 O=$3; shift 3; cd /tmp/m17; D=${D:-dist_480} J=${J:-js85x}; f=/tmp/m17/cutsQ/$P.json; [ -f $f ] || f=/tmp/m17/cuts/$P.json
env K=$K RES=1 SHED=2 "$@" PLAYX=/tmp/m17/playx93.js PLAYB=$f timeout 170 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-900 > /tmp/hp15/$O.txt
