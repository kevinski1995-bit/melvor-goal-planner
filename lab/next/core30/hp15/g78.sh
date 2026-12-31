#!/bin/bash
# g78.sh <dist> <js> <cases> <only> <seed> <hops> [secs]: one game of logic.js, out to /tmp/hp15/g78_<dist>_<cases>_<only>_<seed>.txt
cd /tmp/m17; SAVE1=/tmp/hp15/g78c_$1_$3_$4_$5.json SAVEALL=/tmp/hp15/g78_$1_$3_$4_$5 CHECK=1 STAGES=1 CASES=/tmp/m17/ev/$3.json ONLY=$4 timeout 500 node -r /tmp/m17/cpuclock.js --max-old-space-size=3600 logic.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 2000 ${7:-30} 12 $6 $5 2>&1 < /dev/null | grep -v "^LONE\|FIND\|KEPT\|NOTE" | cut -c1-700 > /tmp/hp15/g78_$1_$3_$4_$5.txt
