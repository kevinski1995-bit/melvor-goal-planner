#!/bin/bash
# le.sh <plan> <name>: playx249
cd /tmp/m17; NAME=$2 V=$V RES=${RES:-1.4} PLAYX=/tmp/m17/playx249.js PLAYB=$1 timeout 60 node -r ./cpuclock.js --max-old-space-size=1800 logic_pb.js /tmp/m17/dist_673/ /tmp/m17/js90v/ 0/1 2000 5 5 1 1 2>&1 | grep -v FIND | cut -c1-200
