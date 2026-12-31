#!/bin/bash
# run1.sh <dist> <js> <out dir> <name> <cases> <only> <secs> <hops> <seed> [env..]: one run of logic.js in the background
D=$1; J=$2; O=$3; N=$4; C=$5; W=$6; S=$7; H=$8; X=$9; shift 9
cd /tmp/m17; mkdir -p $O
env CASES=$C ONLY=$W STAGES=1 CHECK=4 SAVE1=$O/$N.json EACH=1 "$@" setsid nohup node --max-old-space-size=3300 logic.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $S 15 $H $X > $O/$N.txt 2>&1 &
