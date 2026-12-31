#!/bin/bash
# tn.sh <js> <dist> <tag> <secs> <plan ...>: the potion move on each plan (parallel), output ev/ap/<tag>_<plan name>.txt
cd /tmp/m17; J=$1; D=$2; TAG=$3; S=$4; shift 4; for p in "$@"; do n=$(basename $p .json); (XP=/tmp/m17/x_tonics.js DEEP=${DEEP:-2} SECS=$S OUT=/tmp/${TAG}_$n timeout 170 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 ${XT:-xp3.js} /tmp/m17/$D/ /tmp/m17/$J/ $p 2>&1 | grep -v FIND | cut -c1-700 > ev/ap/${TAG}_$n.txt) & done; wait
