#!/bin/bash
# w15.sh <dist> <js> <cases file> <case no> <seconds> <seed> <label>: one search in the worker of a dist, then its plan played once more with the core js57t (old plans count finds in stacks too short): line  <label> g<no> s<seed> <hours as shown> -> <hours played again>
cd /tmp/m17; F=/tmp/w15_$$; L=$7
SAVE1=$F.json CHECK=4 STAGES=1 CASES=$3 ONLY=$4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/$1/ /tmp/m17/$2/ 0/1 2000 $5 15 0 $6 2>&1 | grep -v "^LONE" | cut -c1-420 | sed "s/^/$L s$6 | /"
node sv1.js $F.json ${F}p.json w > /dev/null 2>&1; echo "$L s$6 | AGAIN g$4 $5 s $(XP=/tmp/m17/x_T.js timeout 200 node -r /tmp/m17/cpuclock.js --max-old-space-size=2500 xp2.js /tmp/m17/dist_147/ /tmp/m17/js57t/ ${F}p.json 2>&1 | cut -c1-200 | tail -2 | tr '\n' ' ')"; rm -f ${F}*.json
