#!/bin/bash
# o91.sh <out prefix> <dir of the plans> <WHOLE or empty> <list>: lines "plan K,K,.." of playx91 with dist_476/js85t
O=$1 DIR=$2 W=$3 L=$4; cd /tmp/m17
while read -r p k; do [ -n "$p" ] || continue; WHOLE=$W PLAYB=$DIR/$p.json PLAYX=/tmp/m17/playx91.js KS=$k RES=1 ALL=1 timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/dist_476/ /tmp/m17/js85t/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep "^K\| K " | cut -c1-160 | sed "s/^/$p /" > $O$p.txt; done < $L
