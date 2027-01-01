#!/bin/bash
# mv.sh <plan> <dist> <js>: a move (MOVE=, SECS=) on a plan with any build (playx256 or X=)
cd /tmp/m17; RES=${RES:-1.4} PLAYX=/tmp/m17/${X:-playx256.js} PLAYB=$1 timeout ${TO:-100} node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/$2/ /tmp/m17/$3/ 0/1 2000 5 5 1 1 2>&1 | grep -v FIND | sed 's/melvor[DF]://g' | cut -c1-${W:-260}
