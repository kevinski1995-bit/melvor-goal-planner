#!/bin/bash
# o92.sh <out folder> <dir of the plans> <list> [dist js]: playx91 with recover and shed, as the worker does it
O=$1 DIR=$2 L=$3 D=${4:-dist_479} J=${5:-js85w}; cd /tmp/m17; mkdir -p $O
while read -r p k; do [ -n "$p" ] || continue; f=$DIR/$p.json; [ -f $f ] || f=/tmp/m17/cuts/$p.json; WHOLE=1 SHED=2 MOVES=recover PLAYB=$f PLAYX=/tmp/m17/playx91.js KS=$k RES=1 ALL=1 timeout 400 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^K\| K " | cut -c1-200 | sed "s/^/$p /" > $O/$p.txt; done < $L
