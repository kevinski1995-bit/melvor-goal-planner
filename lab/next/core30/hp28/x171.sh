#!/bin/bash
# x171.sh <dist> <js> <state plan> <out> <files,..>
cd /tmp/m17; JS=/tmp/m17/$2/ FILES=$5 PLAYB=$3 PLAYX=/tmp/m17/playx171.js RES=1 timeout 200 node -r /tmp/m17/cpuclock.js --max-old-space-size=3000 logic_pb.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 1 1 1 0 1 2>&1 < /dev/null | grep -v FIND | cut -c1-900 > $4
