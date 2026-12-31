#!/bin/bash
# go1.sh <label> <dist> <js> <secs> <seed> <plans ..>: the search goes on from saved plans (x_go.js), 3 at a time -> ev/go/<label>_<plan>_<seed>.txt
L=$1; D=$2; J=$3; SE=$4; SD=$5; shift 5; mkdir -p /tmp/m17/ev/go; cd /tmp/m17; for f in "$@"; do echo $f; done | xargs -P ${PAR:-3} -I{} bash -c 'STAT=1 SECS='$SE' TAG='$L' SEED='$SD' XP=/tmp/m17/x_go.js timeout 900 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 xp2.js /tmp/m17/'$D'/ /tmp/m17/'$J'/ {} 2>&1 | grep -v FIND | cut -c1-900 > ev/go/'$L'_$(basename {})_'$SD'.txt'
