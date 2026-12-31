#!/bin/bash
# inv3.sh "<plans>" <PAR> <label dist js> ..: x_inv3.js on plans for several cores -> ev/inv3/<label>_<plan>.txt
PL=$1; PAR=$2; shift 2; mkdir -p /tmp/m17/ev/inv3; cd /tmp/m17; while [ $# -gt 0 ]; do for f in $PL; do echo "$1 $2 $3 $f"; done; shift 3; done | sort -k4,4 | xargs -P $PAR -L 1 bash -c 'XP=/tmp/m17/x_inv3.js timeout 300 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 xp2.js /tmp/m17/$1/ /tmp/m17/$2/ $3 2>&1 | grep -v FIND | cut -c1-200 > /tmp/m17/ev/inv3/$0_$(basename $3).txt'
