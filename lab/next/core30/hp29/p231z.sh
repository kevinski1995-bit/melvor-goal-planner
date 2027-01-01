#!/bin/bash
cd /tmp/m17; RES=${RES:-1.4} PLAYX=/tmp/m17/${X:-playx231.js} PLAYB=$1 timeout 200 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_684/ /tmp/m17/js90z/ 0/1 2000 5 5 1 1 2>&1 | grep -v FIND | sed 's/melvor[DF]://g' | cut -c1-${W:-260}
