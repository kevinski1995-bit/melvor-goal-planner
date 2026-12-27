#!/bin/bash
# rips.sh <js> <dist> <folder> <out folder> <secs> <procs> [names..]: x_ripen.js on every plan of the folder
cd /tmp/m17; J=$1; B=$2; F=$3; O=$4; S=$5; P=$6; shift 6; mkdir -p $O; (if [ $# -gt 0 ]; then printf '%s\n' "$@"; else ls $F | sed 's/.json$//'; fi) | SECS=$S FIXES=3000 XP=/tmp/m17/x_ripen.js xargs -P $P -I{} sh -c "timeout 400 node --max-old-space-size=2500 xp2.js /tmp/m17/$B/ /tmp/m17/$J/ $F/{}.json > $O/{}.txt 2>&1"
