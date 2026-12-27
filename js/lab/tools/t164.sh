#!/bin/bash
# t164.sh <dist> <js> <out folder> <lines: cases no secs seed>: the same as t163.sh with a list of ones choice on stdin
cd /tmp/m17; export D=$1 J=$2 O=$3; mkdir -p $O
one() { set -- $1; if [ $1 = roam ]; then CHECK=4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic.js /tmp/m17/$D/ /tmp/m17/$J/ $2/$3 $4 8 4 2 $5 > $O/roam_$2.txt 2>&1
  else SAVE1=$O/$1_$2_$4.json CHECK=4 STAGES=1 CASES=/tmp/m17/ev/$1.json ONLY=$2 node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $3 15 0 $4 > $O/$1_$2_$4.txt 2>&1; fi; }; export -f one
tr '\n' '\0' | xargs -0 -P ${P:-3} -I{} bash -c 'one "{}"'; echo done > $O/done; date -u
