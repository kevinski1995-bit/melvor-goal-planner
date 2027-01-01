#!/bin/bash
# lm.sh <list name in /tmp/hp29/lm> <dist> <seconds> <seed>: the message of the mod with new goals, the search going on in the background (ON=) for <seconds>
cd /tmp/m17; f=/tmp/hp29/lm/$1_$2_$3_$4.txt; [ -s $f ] || { ulimit -t $(( $3 + 40 )); ON=$3 SAVE=/tmp/hp29/lm/$1_$2_$3_$4.plan.json timeout 1500 node -r ./cpuclock.js --max-old-space-size=2400 msgrun.js $2/ /tmp/hp29/lm/$1.json 0 - 120 $4 > $f.part 2>&1 < /dev/null; mv $f.part $f; }
