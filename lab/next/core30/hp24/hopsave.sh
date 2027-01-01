#!/bin/bash
# hopsave.sh <dist no> <js no> <case> <only> <seed> <hops> <prefix>: a game of cmp90h.q whose plans are stored (SAVEALL)
cd /tmp/m17; SAVEALL=$7 CHECK=4 STAGES=1 CASES=/tmp/m17/ev/$3.json ONLY=$4 node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/dist_$1/ /tmp/m17/js$2/ 0/1 2000 30 12 $6 $5 2>&1 < /dev/null | grep -v "^DUMP\|^LONE\|KEPT\|NOTE" | cut -c1-900 > $7.txt
