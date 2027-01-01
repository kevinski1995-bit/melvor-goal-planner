#!/bin/bash
# pj238.sh <out> <dist number> <js> i:A+B ...: playx238 for pairs, one after the other
cd /tmp/m17; O=$1; D=$2; J=$3; shift 3; for z in "$@"; do i=${z%%:*}; s=${z##*:}; NAME=$i FILES=/tmp/m17/sj/${s%%+*}.json+/tmp/m17/sj/${s##*+}.json RES=1.4 PLAYX=/tmp/m17/playx238.js PLAYB=/tmp/m17/pj/p$i.json timeout 200 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 | grep -v FIND | cut -c1-400 >> $O; done
