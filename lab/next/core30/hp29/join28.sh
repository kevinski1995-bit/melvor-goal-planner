#!/bin/bash
# join28.sh <i> <skill> <dist number> <js> <T1> <T2> <T3> <tag> [goals plan]: 28 goals + one skill at 99 from the plans of the parts
cd /tmp/m17; i=$1; G=${9:-/tmp/m17/sj/goals28.json}
NAME=j$i T1=$5 T2=$6 T3=$7 SEED=1 SAVE=/tmp/hp29/jn/$8_$i.json FILES=$G+/tmp/m17/sj/$2.json RES=1 PLAYX=/tmp/m17/playx221.js PLAYB=/tmp/m17/pj/p$i.json timeout 3600 node -r ./cpuclock.js --max-old-space-size=3200 logic_pb.js /tmp/m17/dist_$3/ /tmp/m17/$4/ 0/1 2000 5 5 1 1 2>&1 | grep -v FIND | cut -c1-700 > /tmp/hp29/jn/$8_$i.txt
