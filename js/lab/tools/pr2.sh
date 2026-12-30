#!/bin/bash
# pr2.sh <out> <secs> <step> <lines "dist js plan seed" on stdin>: x_prof on many plans, last line of T kept
cd /tmp/m17; export O=$1 SECS=$2 STEP=$3; mkdir -p $O
one() { set -- $1; XP=/tmp/m17/x_prof.js SEED=$4 timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 xp2.js /tmp/m17/$1/ /tmp/m17/$2/ $3 2>&1 | grep -v FIND | cut -c1-240 > $O/$1.$(basename $3).$4.txt; }; export -f one
tr '\n' '\0' | xargs -0 -P ${P:-4} -I{} bash -c 'one "{}"'; echo done > $O/done; date -u
