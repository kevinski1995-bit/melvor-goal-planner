#!/bin/bash
# g16.sh <procs> <dists> <seeds> <indexes>: the recorded messages of the case with 16 goals to the worker of several builds: /tmp/hp18/g16/r_<dist>_<index>_<seed>.txt
cd /tmp/m17; one() { set -- $1; timeout 300 node -r ./cpuclock.js --max-old-space-size=3600 msgrun.js dist_$1/ /tmp/hp18/g16/goals16.json $2 2 ${SECS:-30} $3 2>&1 < /dev/null | cut -c1-200 > /tmp/hp18/g16/r_$1_$2_$3.txt; }; export -f one
for s in $3; do for i in $4; do for d in $2; do echo "$d $i $s"; done; done; done | xargs -P $1 -I{} bash -c 'one "{}"'; echo done > /tmp/hp18/g16/done_$(date +%s)
