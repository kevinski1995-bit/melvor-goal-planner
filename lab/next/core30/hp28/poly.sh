#!/bin/bash
# poly.sh <js> <list> <out folder> <plans,more> <secs> <processes> [seed]
export J=$1 O=$3 PL=$4 S=$5 SD=${7:-1}; mkdir -p $O; cd /tmp/m17; xargs -P $6 -I{} bash -c 'timeout 300 node -r ./cpuclock.js --max-old-space-size=2600 polish37.js /tmp/m17/$J/ $PL {} $S $SD > $O/{}.txt 2>&1' < $2
