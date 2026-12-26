#!/bin/bash
# grindcmp.sh <file:nr:name> ..: the first plan of the worker for each case, then grind with both cores from that same plan
cd /tmp/m17; for x in "$@"; do IFS=: read F N A <<< "$x"; LOG=/tmp/m17/ev/$F NR=$N SEEDS=1 NEW=1 OUT=/tmp/m17/ev/F${A}_ node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 trace2k.js /tmp/m17/dist_55y/ /tmp/m17/js53p/ 0/1 1 3 > ev/F$A.log 2>&1
for j in js53p js54a; do node -r /tmp/m17/cpuclock.js --max-old-space-size=2400 cmpgrind.js /tmp/m17/$j/ /tmp/m17/ev/F${A}_1.json 60 >> ev/grindcmp.log 2>&1; done; done; echo end >> ev/grindcmp.log
