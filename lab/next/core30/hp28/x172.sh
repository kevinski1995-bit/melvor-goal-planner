#!/bin/bash
# x172.sh <dist> <js> <plan> <out> <secs> [seed]
cd /tmp/m17; JS=/tmp/m17/$2/ SECS=$5 SEED=${6:-1} PLAYB=$3 PLAYX=/tmp/m17/playx172.js RES=1 timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-500 > $4
