#!/bin/bash
# idl.sh <dist> <js> <plan files ..>: playx183.js (idle steps) for many plans, 4 at once
export D=$1 J=$2; shift 2; cd /tmp/m17
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'f={}; echo "$(basename $f .json) $(env K=0 RES=1 EVEN=1 PLAYX=/tmp/m17/playx183.js PLAYB=$f timeout 200 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic_pb.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 5 5 1 1 2>&1 < /dev/null | grep "IDLE\|does not\|rror" | head -n 1 | cut -c1-900)"'
