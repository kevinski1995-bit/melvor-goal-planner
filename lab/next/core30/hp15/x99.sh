#!/bin/bash
# x99.sh <plan file> <out>
cd /tmp/m17; D=${D:-dist_486} J=${J:-js86d}
PLAYX=/tmp/m17/playx99.js PLAYB=$1 timeout 120 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep -v FIND | cut -c1-420 > /tmp/hp15/$2.txt
