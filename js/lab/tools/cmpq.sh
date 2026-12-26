#!/bin/bash
# cmpq.sh <dist name> <js name> <secs> <seed> "<dump file:nr> ..": the many-skill cases one after the other in the real worker, one line each in ev/cq_<dist>_<seed>.log
cd /tmp/m17; D=$1; J=$2; S=$3; Z=$4; for x in $5; do F=${x%%:*}; N=${x##*:}; L=$(LOG=/tmp/m17/ev/$F NR=$N SEEDS=$Z NEW=1 node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 trace2k.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 1 $S 2>&1 | grep -v "^DUMP" | tail -n 1 | cut -c1-900); echo "$F:$N $L" >> ev/cq_${D}_$Z.log; done; echo end >> ev/cq_${D}_$Z.log
