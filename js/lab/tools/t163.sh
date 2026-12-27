#!/bin/bash
# t163.sh <dist> <js> <out folder>: short test of a build before it is handed over: long goals from the player's game and from a new one (45 s), goals with fights, 24 kinds of seeds, random games with two later plans; 3 at a time
cd /tmp/m17; export D=$1 J=$2 O=$3; mkdir -p $O; rm -f $O/*
one() { set -- $1; if [ $1 = roam ]; then CHECK=4 node -r /tmp/m17/cpuclock.js --max-old-space-size=2600 logic.js /tmp/m17/$D/ /tmp/m17/$J/ $2/$3 $4 8 4 2 $5 > $O/roam_$2.txt 2>&1
  else SAVE1=$O/$1_$2_$4.json CHECK=4 STAGES=1 CASES=/tmp/m17/ev/$1.json ONLY=$2 node -r /tmp/m17/cpuclock.js --max-old-space-size=2800 logic.js /tmp/m17/$D/ /tmp/m17/$J/ 0/1 2000 $3 15 0 $4 > $O/$1_$2_$4.txt 2>&1; fi; }; export -f one
cat <<'Q' | tr '\n' '\0' | xargs -0 -P 3 -I{} bash -c 'one "{}"'
bcases 5 45 3
bcases 0 45 3
bcases 1 45 3
bcases 4 45 3
bcases 6 40 3
bcases 3 40 3
bcases 2 35 3
wcases 0 45 3
wcases 1 45 3
wcases 5 45 3
wcases 6 45 3
vcases 1 40 3
roam 0 3 7 916
roam 1 3 7 916
roam 2 3 7 916
Q
echo done > $O/done; date -u
