#!/bin/bash
# q235.sh <out> <secs> <files..>: playx235 (what a last fray brings against strive) one after the other
cd /tmp/m17; O=$1; S=$2; shift 2; for f in "$@"; do MOVES=${MOVES:-fray,strive} SECS=$S NAME=$(basename $f .json) RES=1.4 PLAYX=/tmp/m17/playx235.js PLAYB=$f timeout 100 node -r ./cpuclock.js --max-old-space-size=1500 logic_pb.js /tmp/m17/dist_663/ /tmp/m17/js90t/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "^Q\|rash" | cut -c1-200 >> $O; done
